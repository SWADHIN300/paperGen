import { useEffect, useState } from 'react';
import './SectionsPage.css';

const sectionAQuestions = [
  {
    num: 1,
    text: 'Explain why an array is considered a static data structure and discuss the overhead involved in resizing it dynamically during runtime.',
    marks: 2,
    bloom: 'REMEMBER',
    bloomColor: { bg: '#d5e5f0', text: '#3a4952', border: 'rgba(209,195,203,0.3)' },
    difficulty: 'EASY',
    diffClass: 'difficulty-tag--easy',
  },
  {
    num: 2,
    text: 'Differentiate between internal and external fragmentation in memory management. How does paging mitigate these issues?',
    marks: 2,
    bloom: 'UNDERSTAND',
    bloomColor: { bg: '#d7bafe', text: '#5f4782', border: 'rgba(209,195,203,0.3)' },
    difficulty: 'MEDIUM',
    diffClass: 'difficulty-tag--medium',
  },
  {
    num: 3,
    text: 'Define the term "amortized time complexity" and provide an example where it is useful for analyzing data structure operations.',
    marks: 1,
    bloom: 'REMEMBER',
    bloomColor: { bg: '#d5e5f0', text: '#3a4952', border: 'rgba(209,195,203,0.3)' },
    difficulty: 'EASY',
    diffClass: 'difficulty-tag--easy',
  },
  {
    num: 4,
    text: 'Given a binary tree, write the conditions that classify it as a Binary Search Tree (BST). What is the time complexity of search in a balanced BST?',
    marks: 2,
    bloom: 'APPLY',
    bloomColor: { bg: '#ffd7f5', text: '#5f3a5a', border: 'rgba(209,195,203,0.3)' },
    difficulty: 'MEDIUM',
    diffClass: 'difficulty-tag--medium',
  },
  {
    num: 5,
    text: 'What are the primary differences between a stack and a queue? Provide one real-world application for each.',
    marks: 1,
    bloom: 'UNDERSTAND',
    bloomColor: { bg: '#d7bafe', text: '#5f4782', border: 'rgba(209,195,203,0.3)' },
    difficulty: 'EASY',
    diffClass: 'difficulty-tag--easy',
  },
  {
    num: 6,
    text: 'State the time complexity of inserting an element at the beginning of a singly linked list versus an array.',
    marks: 1,
    bloom: 'REMEMBER',
    bloomColor: { bg: '#d5e5f0', text: '#3a4952', border: 'rgba(209,195,203,0.3)' },
    difficulty: 'EASY',
    diffClass: 'difficulty-tag--easy',
  },
];

const sectionBQuestions = [
  {
    num: 7,
    text: 'Real-world Application: In a modern social media notification system handling 100k events/sec, justify the use of a Priority Queue over a standard FIFO Queue. Sketch the underlying Heap structure.',
    marks: 5,
    bloom: 'APPLY',
    bloomColor: { bg: '#ffd7f5', text: '#5f3a5a', border: 'rgba(209,195,203,0.3)' },
    difficulty: 'HARD',
    diffClass: 'difficulty-tag--hard',
  },
  {
    num: 8,
    text: "Compare and contrast Kruskal's and Prim's algorithms for finding the Minimum Spanning Tree. Under what graph density conditions would Kruskal's be preferred?",
    marks: 5,
    bloom: 'ANALYZE',
    bloomColor: { bg: '#d7bafe', text: '#5f4782', border: 'rgba(209,195,203,0.3)' },
    difficulty: 'MEDIUM',
    diffClass: 'difficulty-tag--medium',
  },
  {
    num: 9,
    text: 'Implement a hash table with separate chaining for collision resolution. Discuss the average and worst-case time complexities for insert, search, and delete operations.',
    marks: 5,
    bloom: 'EVALUATE',
    bloomColor: { bg: '#ffd7f5', text: '#5f3a5a', border: 'rgba(209,195,203,0.3)' },
    difficulty: 'HARD',
    diffClass: 'difficulty-tag--hard',
  },
  {
    num: 10,
    text: 'Trace the execution of Dijkstra\'s algorithm on a weighted directed graph with 6 vertices. Explain why the algorithm fails with negative edge weights and suggest an alternative.',
    marks: 5,
    bloom: 'ANALYZE',
    bloomColor: { bg: '#d7bafe', text: '#5f4782', border: 'rgba(209,195,203,0.3)' },
    difficulty: 'HARD',
    diffClass: 'difficulty-tag--hard',
  },
];

function QuestionItem({ q }) {
  return (
    <div className="question-item">
      <div className="question-item__row">
        <p className="question-item__text">
          <span className="question-item__num">{q.num}.</span>
          {q.text}
        </p>
        <span className="text-mono-marks question-item__marks">[{q.marks}]</span>
      </div>
      <div className="question-item__tags no-print">
        <span
          className="bloom-badge"
          style={{
            background: q.bloomColor.bg,
            color: q.bloomColor.text,
            border: `1px solid ${q.bloomColor.border}`,
          }}
        >
          {q.bloom}
        </span>
        <span className={`difficulty-tag ${q.diffClass}`}>{q.difficulty}</span>
      </div>
    </div>
  );
}

export default function SectionsPage() {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { setLoaded(true); }, []);

  return (
    <div className="sections-page">
      {/* Toolbar */}
      <div className="sections-toolbar no-print">
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="sections-toolbar__btn">
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>history</span>
            Drafts
          </button>
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          <button className="sections-toolbar__btn sections-toolbar__btn--outline">
            Edit Manual
          </button>
          <button className="sections-toolbar__btn sections-toolbar__btn--primary" onClick={() => window.print()}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>print</span>
            Final Print
          </button>
        </div>
      </div>

      {/* Paper */}
      <article className="paper sections-paper">
        {/* Header */}
        <div className="sections-paper__header">
          <h1 className="sections-paper__uni">Global Institute of Technology</h1>
          <p className="sections-paper__dept">Department of Computer Science &amp; Engineering</p>
          <span className="sections-paper__exam-tag">End Semester Examination — Autumn 2024</span>
        </div>

        {/* Metadata Grid */}
        <div className="sections-paper__meta">
          <div className="sections-paper__meta-item">
            <span className="sections-paper__meta-label">Subject:</span>
            <span className="sections-paper__meta-value">Data Structures &amp; Algorithms</span>
          </div>
          <div className="sections-paper__meta-item">
            <span className="sections-paper__meta-label">Max Marks:</span>
            <span className="sections-paper__meta-value">100 Marks</span>
          </div>
          <div className="sections-paper__meta-item">
            <span className="sections-paper__meta-label">Sub Code:</span>
            <span className="sections-paper__meta-value">CSE-DSA-402</span>
          </div>
          <div className="sections-paper__meta-item">
            <span className="sections-paper__meta-label">Duration:</span>
            <span className="sections-paper__meta-value">03 Hours 00 Mins</span>
          </div>
        </div>

        {/* Instructions */}
        <div className="sections-paper__instructions">
          <p>
            <strong>Instructions:</strong>{' '}
            <em>
              Answer all questions from Section A and B. Choose any three from Section C.
              Diagrams must be drawn with pencils where necessary. Marks are indicated in the right margin.
            </em>
          </p>
        </div>

        {/* Section A */}
        <div className="sections-paper__section">
          <div className="section-header">
            <h3 className="section-header__title">Section A</h3>
            <span className="section-header__meta">(Objective Type — 10 × 1 = 10 Marks)</span>
          </div>
          <div className="sections-paper__questions">
            {sectionAQuestions.map((q) => (
              <QuestionItem key={q.num} q={q} />
            ))}
          </div>
        </div>

        {/* Section B */}
        <div className="sections-paper__section" style={{ marginTop: 48 }}>
          <div className="section-header">
            <h3 className="section-header__title">Section B</h3>
            <span className="section-header__meta">(Short Answer Type — 4 × 5 = 20 Marks)</span>
          </div>
          <div className="sections-paper__questions sections-paper__questions--spaced">
            {sectionBQuestions.map((q) => (
              <QuestionItem key={q.num} q={q} />
            ))}
          </div>
        </div>

        {/* End of Paper */}
        <div className="sections-paper__footer">
          <p>*** End of Question Paper — (Page 1 of 1) ***</p>
        </div>
      </article>

      {/* Decorative Images */}
      <div className="sections-deco no-print">
        <div className="sections-deco__grid">
          <div className="sections-deco__img">
            <img
              alt="Paper texture"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAo_zR6qYMOxO0o5PZ3Ll_It1ss1YNlCMdvYmG-MnJ7h48IjnKBZVmf2ww3Z5d1uvnzUWiL2dkdPBLBFwkh-3aH0eISE_gmQtUcWziugVSOXFjqT8N8QlbKJ5UeH97D5RJ2IytEDfXT05efHadM8c_fcGmHS0PvF6cNLBTXfqqNfPMp84hHx63wuyRGWqo-aQpqXyc8PU5BE1LzQq26NRrf_YfZL1lgdL-7311vVOpRMxZgWb5iCEPd-8dX-2_tAqPOZqDtwgO3Y0w"
            />
          </div>
          <div className="sections-deco__img">
            <img
              alt="Neural network"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAAOzpEKfTv_b2jiQgK6P3zucnP5j_adnl8FhQcQm27QggoTf_IKZgQ6k58B6Gium2-cVqz3-MuLG4I8q2L1AUXfpcc8-nR3m5aLqBBdGyijhtpgu-BKSdxX7I1RIR59PKASVGe_aUR8See76eyjMuenNPQ-UJUBe-MIE-ohqQt8_Df8wYypMnydKuJ-ylMiNCiuqBMcjrhaEiqrimfgpCDgOL6XgwgCEjNg7q92f5_tiywXbksjg9LcXT-0SXYr10Pvlcw3cTtxOg"
            />
          </div>
          <div className="sections-deco__img">
            <img
              alt="University hallway"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBjFXIJP7UMDMV8W45wrKSs8oz4sX4SQCxMSq3b1c0KeTnscZlNE4ArucBN2ifQYrawSk1StjENUJr18Lm1Xo6FsbfzLGcmg5nZ3UBpeYN5NGL9GOpsGcLwnWKWY_2itmLaLJoMMdRk3-zhE32nB27WpuVWUgRHRFc_49A3AP-O6Xj35FeTeesv20HYTP-o1NrLqC11o7Hz4zpsVDgSiQVtvpSNJK2rLYRZ-n-QBOt7ZOV0McxkZWQZt0xvPLTCigp7i6XO14ZLUZA"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
