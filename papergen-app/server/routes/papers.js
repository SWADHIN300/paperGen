import { Router } from 'express';
import db from '../db.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

const BLOOM_STYLES = {
  'REMEMBER':   { bg: '#d5e5f0', text: '#3a4952' },
  'UNDERSTAND': { bg: '#d7bafe', text: '#5f4782' },
  'APPLY':      { bg: '#ffd7f5', text: '#5f3a5a' },
  'ANALYZE':    { bg: '#fef3c7', text: '#92400e' },
  'EVALUATE':   { bg: '#fee2e2', text: '#991b1b' },
  'CREATE':     { bg: '#fce7f3', text: '#9d174d' },
};

const DIFF_CLASSES = {
  'EASY':   'difficulty-tag--easy',
  'MEDIUM': 'difficulty-tag--medium',
  'HARD':   'difficulty-tag--hard',
};

// ──────────────────────────────────────────────
// POST /api/papers/generate — Generate a question paper
// ──────────────────────────────────────────────
router.post('/generate', async (req, res) => {
  try {
    const {
      course_id,
      university = 'NIST University',
      department = 'Computer Science & Engineering',
      subject_name = 'Data Structures & Algorithms',
      subject_code = 'CSE-DSA-402',
      exam_type = 'End Sem',
      semester = 'Autumn 2024',
      duration = '03 Hours 00 Mins',
      max_marks = 100,
      instructions = 'Answer all questions from Section A and B. Choose any three from Section C. Diagrams must be drawn with pencils where necessary. Marks are indicated in the right margin.',
      sections = [
        { name: 'Section A', questionCount: 6, marksEach: 2, type: 'Objective Type' },
        { name: 'Section B', questionCount: 4, marksEach: 5, type: 'Short Answer Type' }
      ],
      bloom_filters = ['Remember', 'Understand', 'Apply', 'Analyze', 'Evaluate', 'Create'],
      difficulty_mix = { easy: 40, medium: 35, hard: 25 },
    } = req.body;

    // Get syllabus topics for context
    let syllabusContext = '';
    if (course_id) {
      const topics = db.prepare(
        'SELECT t.title, t.description, t.bloom_level FROM syllabus_topics t WHERE t.course_id = ?'
      ).all(course_id);
      if (topics.length > 0) {
        syllabusContext = topics.map(t => `- ${t.title}: ${t.description} (Bloom: ${t.bloom_level})`).join('\n');
      }
    }

    let allQuestions = [];

    // Try Gemini AI generation
    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      try {
        const { GoogleGenerativeAI } = await import('@google/generative-ai');
        const genAI = new GoogleGenerativeAI(geminiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

        const prompt = buildGeminiPrompt({
          subject_name, sections, bloom_filters, difficulty_mix, syllabusContext
        });

        const result = await model.generateContent(prompt);
        const text = result.response.text();
        allQuestions = parseGeminiResponse(text, sections);
      } catch (aiErr) {
        console.error('[AI] Gemini generation failed, using template fallback:', aiErr.message);
        allQuestions = generateTemplateQuestions(sections, bloom_filters, difficulty_mix, syllabusContext);
      }
    } else {
      // Template-based fallback
      allQuestions = generateTemplateQuestions(sections, bloom_filters, difficulty_mix, syllabusContext);
    }

    // Save to database
    const paperId = uuidv4().slice(0, 12);
    db.prepare(`
      INSERT INTO papers (id, course_id, university, department, subject_name, subject_code, exam_type, semester, duration, max_marks, instructions, sections_json, bloom_filters, difficulty_mix)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      paperId, course_id || null, university, department, subject_name, subject_code,
      exam_type, semester, duration, max_marks, instructions,
      JSON.stringify(sections), JSON.stringify(bloom_filters), JSON.stringify(difficulty_mix)
    );

    const insertQ = db.prepare(`
      INSERT INTO paper_questions (id, paper_id, section_name, question_num, question_text, marks, bloom_level, difficulty, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const q of allQuestions) {
      insertQ.run(uuidv4().slice(0, 10), paperId, q.section, q.num, q.text, q.marks, q.bloom, q.difficulty, q.num);
    }

    // Build response
    const paper = buildPaperResponse(paperId, {
      university, department, subject_name, subject_code, exam_type,
      semester, duration, max_marks, instructions, sections
    }, allQuestions);

    res.status(201).json(paper);
  } catch (err) {
    console.error('[Papers] Generate error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ──────────────────────────────────────────────
// GET /api/papers — List saved papers
// ──────────────────────────────────────────────
router.get('/', (req, res) => {
  try {
    const papers = db.prepare(`
      SELECT p.*, c.name as course_name, c.code as course_code,
        (SELECT COUNT(*) FROM paper_questions WHERE paper_id = p.id) as question_count
      FROM papers p
      LEFT JOIN courses c ON p.course_id = c.id
      ORDER BY p.created_at DESC
    `).all();

    res.json(papers.map(p => ({
      ...p,
      sections_json: JSON.parse(p.sections_json || '[]'),
      bloom_filters: JSON.parse(p.bloom_filters || '[]'),
      difficulty_mix: JSON.parse(p.difficulty_mix || '{}'),
    })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ──────────────────────────────────────────────
// GET /api/papers/:id — Get a specific paper with questions
// ──────────────────────────────────────────────
router.get('/:id', (req, res) => {
  try {
    const paper = db.prepare('SELECT * FROM papers WHERE id = ?').get(req.params.id);
    if (!paper) return res.status(404).json({ error: 'Paper not found' });

    const questions = db.prepare(
      'SELECT * FROM paper_questions WHERE paper_id = ? ORDER BY sort_order'
    ).all(req.params.id);

    const sections = JSON.parse(paper.sections_json || '[]');
    const enrichedQuestions = questions.map(q => ({
      ...q,
      bloomStyle: BLOOM_STYLES[q.bloom_level] || BLOOM_STYLES['REMEMBER'],
      diffClass: DIFF_CLASSES[q.difficulty] || DIFF_CLASSES['EASY'],
    }));

    res.json({
      ...paper,
      sections_json: sections,
      bloom_filters: JSON.parse(paper.bloom_filters || '[]'),
      difficulty_mix: JSON.parse(paper.difficulty_mix || '{}'),
      questions: enrichedQuestions,
      questionsBySection: groupBySection(enrichedQuestions),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ──────────────────────────────────────────────
// PUT /api/papers/:id — Update a paper (e.g., edit questions)
// ──────────────────────────────────────────────
router.put('/:id', (req, res) => {
  try {
    const { university, department, subject_name, subject_code, exam_type, semester, duration, max_marks, instructions, status } = req.body;
    
    db.prepare(`
      UPDATE papers SET 
        university = COALESCE(?, university), department = COALESCE(?, department),
        subject_name = COALESCE(?, subject_name), subject_code = COALESCE(?, subject_code),
        exam_type = COALESCE(?, exam_type), semester = COALESCE(?, semester),
        duration = COALESCE(?, duration), max_marks = COALESCE(?, max_marks),
        instructions = COALESCE(?, instructions), status = COALESCE(?, status),
        updated_at = datetime('now')
      WHERE id = ?
    `).run(university, department, subject_name, subject_code, exam_type, semester, duration, max_marks, instructions, status, req.params.id);

    const paper = db.prepare('SELECT * FROM papers WHERE id = ?').get(req.params.id);
    if (!paper) return res.status(404).json({ error: 'Paper not found' });
    res.json(paper);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ──────────────────────────────────────────────
// DELETE /api/papers/:id — Delete a paper
// ──────────────────────────────────────────────
router.delete('/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM paper_questions WHERE paper_id = ?').run(req.params.id);
    const result = db.prepare('DELETE FROM papers WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Paper not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────

function buildGeminiPrompt({ subject_name, sections, bloom_filters, difficulty_mix, syllabusContext }) {
  return `You are an expert academic question paper generator. Generate an examination paper for the subject "${subject_name}".

SYLLABUS TOPICS:
${syllabusContext || 'General topics in ' + subject_name}

REQUIREMENTS:
${sections.map(s => `- ${s.name}: ${s.questionCount} questions, ${s.marksEach} marks each, type: ${s.type}`).join('\n')}

BLOOM'S TAXONOMY LEVELS TO USE: ${bloom_filters.join(', ')}
DIFFICULTY MIX: Easy ${difficulty_mix.easy}%, Medium ${difficulty_mix.medium}%, Hard ${difficulty_mix.hard}%

INSTRUCTIONS:
- Generate diverse, challenging, and academically rigorous questions
- Each question must cover different topics from the syllabus
- Tag each question with its Bloom's level (REMEMBER/UNDERSTAND/APPLY/ANALYZE/EVALUATE/CREATE) and difficulty (EASY/MEDIUM/HARD)
- Questions should be suitable for a university examination

OUTPUT FORMAT (strict JSON array):
[
  {"section": "Section A", "num": 1, "text": "question text here", "marks": 2, "bloom": "REMEMBER", "difficulty": "EASY"},
  ...
]

Return ONLY the JSON array, no other text.`;
}

function parseGeminiResponse(text, sections) {
  try {
    // Extract JSON from response (handle markdown code blocks)
    let jsonStr = text;
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (jsonMatch) jsonStr = jsonMatch[0];
    
    const parsed = JSON.parse(jsonStr);
    return parsed.map(q => ({
      section: q.section || 'Section A',
      num: q.num || 1,
      text: q.text || '',
      marks: q.marks || 1,
      bloom: (q.bloom || 'REMEMBER').toUpperCase(),
      difficulty: (q.difficulty || 'EASY').toUpperCase(),
    }));
  } catch (e) {
    console.error('[AI] Failed to parse Gemini response:', e.message);
    return generateTemplateQuestions(sections, ['Remember', 'Apply', 'Analyze'], { easy: 40, medium: 35, hard: 25 }, '');
  }
}

function generateTemplateQuestions(sections, bloomFilters, diffMix, syllabusContext) {
  // ── Large question bank organized by bloom level + difficulty ──
  const BANK = [
    // ═══ REMEMBER ═══
    { text: 'Define the term "amortized time complexity" and provide an example where it is useful for analyzing data structure operations.', bloom: 'REMEMBER', difficulty: 'EASY', topic: 'complexity' },
    { text: 'State the time complexity of inserting an element at the beginning of a singly linked list versus an array.', bloom: 'REMEMBER', difficulty: 'EASY', topic: 'linked-list' },
    { text: 'What is a hash collision? Name two methods to resolve hash collisions.', bloom: 'REMEMBER', difficulty: 'EASY', topic: 'hashing' },
    { text: 'Define a priority queue. How does it differ from a regular queue in terms of element ordering?', bloom: 'REMEMBER', difficulty: 'EASY', topic: 'queue' },
    { text: 'List the properties that a valid Red-Black Tree must satisfy.', bloom: 'REMEMBER', difficulty: 'EASY', topic: 'trees' },
    { text: 'What is the worst-case time complexity of searching for a key in a balanced Binary Search Tree?', bloom: 'REMEMBER', difficulty: 'EASY', topic: 'trees' },
    { text: 'State the difference between a directed graph and an undirected graph. Give one example of each.', bloom: 'REMEMBER', difficulty: 'EASY', topic: 'graphs' },
    { text: 'Define Big-O, Big-Omega, and Big-Theta notations. How do they differ in describing algorithmic performance?', bloom: 'REMEMBER', difficulty: 'EASY', topic: 'complexity' },
    { text: 'What is the principle behind the LIFO (Last In First Out) strategy? Name the data structure that implements it.', bloom: 'REMEMBER', difficulty: 'EASY', topic: 'stack' },
    { text: 'Enumerate the basic operations of an Abstract Data Type (ADT) for a list.', bloom: 'REMEMBER', difficulty: 'EASY', topic: 'adt' },
    { text: 'What is a complete binary tree? How does it differ from a full binary tree?', bloom: 'REMEMBER', difficulty: 'EASY', topic: 'trees' },
    { text: 'State the Master Theorem for solving recurrence relations of the form T(n) = aT(n/b) + f(n).', bloom: 'REMEMBER', difficulty: 'MEDIUM', topic: 'complexity' },
    { text: 'Define a topological sort. Under what conditions is it possible to perform a topological sort on a graph?', bloom: 'REMEMBER', difficulty: 'MEDIUM', topic: 'graphs' },

    // ═══ UNDERSTAND ═══
    { text: 'Explain why an array is considered a static data structure and discuss the overhead involved in resizing it dynamically during runtime.', bloom: 'UNDERSTAND', difficulty: 'EASY', topic: 'arrays' },
    { text: 'What are the primary differences between a stack and a queue? Provide one real-world application for each.', bloom: 'UNDERSTAND', difficulty: 'EASY', topic: 'stack-queue' },
    { text: 'Describe the difference between BFS and DFS graph traversal algorithms. When would you prefer one over the other?', bloom: 'UNDERSTAND', difficulty: 'EASY', topic: 'graphs' },
    { text: 'Explain the concept of a balanced binary tree. Why is balance important for search operations?', bloom: 'UNDERSTAND', difficulty: 'MEDIUM', topic: 'trees' },
    { text: 'Differentiate between internal and external fragmentation in memory management. How does paging mitigate these issues?', bloom: 'UNDERSTAND', difficulty: 'MEDIUM', topic: 'memory' },
    { text: 'Explain how a circular queue overcomes the limitation of a linear queue. Illustrate with an example.', bloom: 'UNDERSTAND', difficulty: 'EASY', topic: 'queue' },
    { text: 'Describe how separate chaining handles collisions in a hash table. What is the impact on search performance as the load factor increases?', bloom: 'UNDERSTAND', difficulty: 'MEDIUM', topic: 'hashing' },
    { text: 'Explain the difference between stable and unstable sorting algorithms. Why might stability matter in certain applications?', bloom: 'UNDERSTAND', difficulty: 'EASY', topic: 'sorting' },
    { text: 'Describe the adjacency matrix and adjacency list representations of a graph. Compare their space complexities.', bloom: 'UNDERSTAND', difficulty: 'MEDIUM', topic: 'graphs' },
    { text: 'Explain the concept of dynamic programming. How does memoization improve the time complexity of recursive algorithms?', bloom: 'UNDERSTAND', difficulty: 'MEDIUM', topic: 'dp' },
    { text: 'Discuss why AVL trees maintain O(log n) height. What role do rotations play in maintaining balance?', bloom: 'UNDERSTAND', difficulty: 'MEDIUM', topic: 'trees' },
    { text: 'Explain the difference between in-place and out-of-place sorting algorithms with examples of each.', bloom: 'UNDERSTAND', difficulty: 'EASY', topic: 'sorting' },

    // ═══ APPLY ═══
    { text: 'Given a binary tree, write the conditions that classify it as a Binary Search Tree (BST). What is the time complexity of search in a balanced BST?', bloom: 'APPLY', difficulty: 'MEDIUM', topic: 'trees' },
    { text: 'Using the Master Theorem, solve the recurrence T(n) = 4T(n/2) + n². Show all steps clearly.', bloom: 'APPLY', difficulty: 'MEDIUM', topic: 'complexity' },
    { text: 'Write pseudocode for inserting an element into a max-heap. Trace the insertion of elements [15, 10, 20, 17, 25] into an initially empty heap.', bloom: 'APPLY', difficulty: 'MEDIUM', topic: 'heap' },
    { text: 'Demonstrate the process of deleting a node with two children from a Binary Search Tree. Use a concrete example with at least 7 nodes.', bloom: 'APPLY', difficulty: 'MEDIUM', topic: 'trees' },
    { text: 'Apply Dijkstra\'s algorithm to find the shortest path from vertex A to all other vertices in a given weighted graph with 5 nodes. Show each iteration.', bloom: 'APPLY', difficulty: 'HARD', topic: 'graphs' },
    { text: 'Implement an infix-to-postfix conversion algorithm using a stack. Convert the expression: (A + B) * (C - D) / E.', bloom: 'APPLY', difficulty: 'MEDIUM', topic: 'stack' },
    { text: 'Real-world Application: In a modern social media notification system handling 100k events/sec, justify the use of a Priority Queue over a standard FIFO Queue. Sketch the underlying Heap structure.', bloom: 'APPLY', difficulty: 'HARD', topic: 'queue' },
    { text: 'Write the pseudocode for merge sort. Trace the execution on the array [38, 27, 43, 3, 9, 82, 10].', bloom: 'APPLY', difficulty: 'MEDIUM', topic: 'sorting' },
    { text: 'Using the Union-Find data structure with path compression, process the following union operations and show the resulting tree: Union(1,2), Union(3,4), Union(1,3), Union(5,6), Union(3,5).', bloom: 'APPLY', difficulty: 'HARD', topic: 'graphs' },
    { text: 'Construct an AVL tree by inserting the following keys in order: 10, 20, 30, 15, 25, 5, 3. Show each rotation performed.', bloom: 'APPLY', difficulty: 'HARD', topic: 'trees' },

    // ═══ ANALYZE ═══
    { text: "Compare and contrast Kruskal's and Prim's algorithms for finding the Minimum Spanning Tree. Under what graph density conditions would Kruskal's be preferred?", bloom: 'ANALYZE', difficulty: 'MEDIUM', topic: 'graphs' },
    { text: "Trace the execution of Dijkstra's algorithm on a weighted directed graph with 6 vertices. Explain why the algorithm fails with negative edge weights and suggest an alternative.", bloom: 'ANALYZE', difficulty: 'HARD', topic: 'graphs' },
    { text: 'Analyze the time complexity of quicksort in best, average, and worst cases. How does randomized pivot selection improve performance? Provide a mathematical justification.', bloom: 'ANALYZE', difficulty: 'MEDIUM', topic: 'sorting' },
    { text: 'Compare the performance trade-offs between open addressing and separate chaining for hash table collision resolution. Under what load factors does each strategy excel?', bloom: 'ANALYZE', difficulty: 'MEDIUM', topic: 'hashing' },
    { text: 'Analyze the space and time complexity trade-offs between adjacency matrix and adjacency list representations for sparse vs. dense graphs.', bloom: 'ANALYZE', difficulty: 'MEDIUM', topic: 'graphs' },
    { text: 'Given a sequence of operations on a dynamic array that doubles its capacity when full, prove that the amortized cost per insertion is O(1) using the aggregate method.', bloom: 'ANALYZE', difficulty: 'HARD', topic: 'complexity' },
    { text: 'Compare merge sort, quicksort, and heapsort across the dimensions of time complexity, space complexity, stability, and cache performance. When would each be the optimal choice?', bloom: 'ANALYZE', difficulty: 'HARD', topic: 'sorting' },
    { text: 'Analyze the worst-case scenario for a hash table using linear probing when the load factor approaches 1. What is the expected number of probes for a successful search?', bloom: 'ANALYZE', difficulty: 'HARD', topic: 'hashing' },
    { text: 'Examine the relationship between the number of edges and vertices in a tree. Prove that a tree with n vertices always has exactly n-1 edges.', bloom: 'ANALYZE', difficulty: 'MEDIUM', topic: 'trees' },

    // ═══ EVALUATE ═══
    { text: 'Implement a hash table with separate chaining for collision resolution. Discuss the average and worst-case time complexities for insert, search, and delete operations.', bloom: 'EVALUATE', difficulty: 'HARD', topic: 'hashing' },
    { text: 'Critically evaluate the claim: "Merge sort is always superior to quicksort for large datasets." Support your argument with complexity analysis and practical considerations.', bloom: 'EVALUATE', difficulty: 'HARD', topic: 'sorting' },
    { text: 'Evaluate the effectiveness of different balancing strategies (AVL vs Red-Black vs B-Trees) for database indexing. Which would you recommend for a read-heavy workload and why?', bloom: 'EVALUATE', difficulty: 'HARD', topic: 'trees' },
    { text: 'A software team proposes using a linked list instead of an array for their application\'s primary data storage. Evaluate this decision considering insertion, deletion, random access, and cache locality.', bloom: 'EVALUATE', difficulty: 'MEDIUM', topic: 'linked-list' },
    { text: 'Evaluate the trade-offs between using Bellman-Ford and Dijkstra\'s algorithm for shortest path computation in a network routing application that may contain negative weight edges.', bloom: 'EVALUATE', difficulty: 'HARD', topic: 'graphs' },
    { text: 'Assess the suitability of different data structures (array, linked list, BST, hash table) for implementing a dictionary ADT. Rank them by average-case performance for search, insert, and delete.', bloom: 'EVALUATE', difficulty: 'MEDIUM', topic: 'adt' },

    // ═══ CREATE ═══
    { text: 'Design a cache eviction system using an LRU (Least Recently Used) policy. Explain the data structures needed and analyze the time complexity of each operation.', bloom: 'CREATE', difficulty: 'HARD', topic: 'design' },
    { text: 'Design a data structure that supports the following operations in O(1) average time: insert, delete, search, and getRandom (returns a random element uniformly).', bloom: 'CREATE', difficulty: 'HARD', topic: 'design' },
    { text: 'Propose an algorithm to detect a cycle in a directed graph and identify all vertices participating in the cycle. Analyze its time and space complexity.', bloom: 'CREATE', difficulty: 'HARD', topic: 'graphs' },
    { text: 'Design a text auto-complete system using a Trie data structure. Explain how you would support prefix-based search and rank suggestions by frequency.', bloom: 'CREATE', difficulty: 'HARD', topic: 'design' },
    { text: 'Construct a self-organizing list that adapts to access patterns. Compare your design against a standard linked list for skewed access distributions.', bloom: 'CREATE', difficulty: 'HARD', topic: 'linked-list' },
  ];

  // ── Normalize bloom filters to uppercase ──
  const bloomSet = new Set(
    (bloomFilters || []).map(b => b.toUpperCase())
  );
  const hasBloomFilter = bloomSet.size > 0;

  // ── Calculate difficulty distribution targets ──
  const totalEasy = (diffMix?.easy ?? 40) / 100;
  const totalMedium = (diffMix?.medium ?? 35) / 100;
  const totalHard = (diffMix?.hard ?? 25) / 100;

  // ── Fisher-Yates shuffle ──
  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ── Select questions per section respecting bloom + difficulty ──
  const questions = [];
  let globalNum = 1;

  for (const section of sections) {
    const count = section.questionCount || 6;
    const isShortSection = (section.marksEach || 2) <= 2;

    // Filter bank by bloom levels
    let eligible = BANK.filter(q => {
      if (hasBloomFilter && !bloomSet.has(q.bloom)) return false;
      // Short-answer sections prefer easier questions; long sections prefer harder
      if (isShortSection && q.difficulty === 'HARD' && Math.random() > 0.3) return false;
      if (!isShortSection && q.difficulty === 'EASY' && Math.random() > 0.3) return false;
      return true;
    });

    // Shuffle for randomness
    eligible = shuffle(eligible);

    // Calculate how many of each difficulty to pick
    const easyCount = Math.max(1, Math.round(count * totalEasy));
    const medCount = Math.max(1, Math.round(count * totalMedium));
    const hardCount = Math.max(0, count - easyCount - medCount);

    const picks = [];
    const used = new Set();

    function pickByDifficulty(diff, n) {
      const pool = eligible.filter(q => q.difficulty === diff && !used.has(q.text));
      for (let i = 0; i < Math.min(n, pool.length); i++) {
        picks.push(pool[i]);
        used.add(pool[i].text);
      }
    }

    pickByDifficulty('EASY', easyCount);
    pickByDifficulty('MEDIUM', medCount);
    pickByDifficulty('HARD', hardCount);

    // Fill remaining slots from any difficulty
    while (picks.length < count) {
      const remaining = eligible.filter(q => !used.has(q.text));
      if (remaining.length === 0) break;
      picks.push(remaining[0]);
      used.add(remaining[0].text);
    }

    // Shuffle final picks for variety
    const finalPicks = shuffle(picks);

    for (const q of finalPicks) {
      questions.push({
        section: section.name,
        num: globalNum++,
        text: q.text,
        marks: section.marksEach || q.marks || 2,
        bloom: q.bloom,
        difficulty: q.difficulty,
      });
    }
  }

  return questions;
}

function buildPaperResponse(paperId, meta, questions) {
  const enriched = questions.map(q => ({
    ...q,
    bloomStyle: BLOOM_STYLES[q.bloom] || BLOOM_STYLES['REMEMBER'],
    diffClass: DIFF_CLASSES[q.difficulty] || DIFF_CLASSES['EASY'],
  }));

  return {
    id: paperId,
    ...meta,
    questions: enriched,
    questionsBySection: groupBySection(enriched),
  };
}

function groupBySection(questions) {
  const groups = {};
  for (const q of questions) {
    const key = q.section || q.section_name || 'Section A';
    if (!groups[key]) groups[key] = [];
    groups[key].push(q);
  }
  return groups;
}

export default router;
