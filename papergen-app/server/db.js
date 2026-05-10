import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, 'papergen.db'));

// Enable WAL mode for better concurrent access
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ──────────────────────────────────────────────
// Schema
// ──────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS courses (
    id          TEXT PRIMARY KEY,
    code        TEXT NOT NULL,
    name        TEXT NOT NULL,
    department  TEXT DEFAULT '',
    created_at  TEXT DEFAULT (datetime('now')),
    updated_at  TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS syllabus_sections (
    id            TEXT PRIMARY KEY,
    course_id     TEXT NOT NULL,
    title         TEXT NOT NULL,
    sort_order    INTEGER DEFAULT 0,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS syllabus_topics (
    id              TEXT PRIMARY KEY,
    section_id      TEXT NOT NULL,
    course_id       TEXT NOT NULL,
    title           TEXT NOT NULL,
    description     TEXT DEFAULT '',
    bloom_level     TEXT DEFAULT 'Remember',
    difficulty      INTEGER DEFAULT 50,
    diff_label      TEXT DEFAULT 'Intermediate',
    sort_order      INTEGER DEFAULT 0,
    FOREIGN KEY (section_id) REFERENCES syllabus_sections(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS taxonomy_config (
    id              INTEGER PRIMARY KEY CHECK (id = 1),
    easy_weight     INTEGER DEFAULT 30,
    medium_weight   INTEGER DEFAULT 50,
    hard_weight     INTEGER DEFAULT 20,
    bloom_levels    TEXT DEFAULT '[]',
    updated_at      TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS papers (
    id            TEXT PRIMARY KEY,
    course_id     TEXT,
    university    TEXT DEFAULT '',
    department    TEXT DEFAULT '',
    subject_name  TEXT DEFAULT '',
    subject_code  TEXT DEFAULT '',
    exam_type     TEXT DEFAULT 'End Sem',
    semester      TEXT DEFAULT 'Autumn 2024',
    duration      TEXT DEFAULT '03 Hours 00 Mins',
    max_marks     INTEGER DEFAULT 100,
    instructions  TEXT DEFAULT '',
    sections_json TEXT DEFAULT '[]',
    bloom_filters TEXT DEFAULT '[]',
    difficulty_mix TEXT DEFAULT '{}',
    status        TEXT DEFAULT 'draft',
    created_at    TEXT DEFAULT (datetime('now')),
    updated_at    TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS paper_questions (
    id              TEXT PRIMARY KEY,
    paper_id        TEXT NOT NULL,
    section_name    TEXT NOT NULL,
    question_num    INTEGER NOT NULL,
    question_text   TEXT NOT NULL,
    marks           INTEGER DEFAULT 1,
    bloom_level     TEXT DEFAULT 'Remember',
    difficulty      TEXT DEFAULT 'EASY',
    sort_order      INTEGER DEFAULT 0,
    FOREIGN KEY (paper_id) REFERENCES papers(id) ON DELETE CASCADE
  );
`);

// ──────────────────────────────────────────────
// Seed data (only if tables are empty)
// ──────────────────────────────────────────────
function seedIfEmpty() {
  const courseCount = db.prepare('SELECT COUNT(*) as c FROM courses').get().c;
  if (courseCount > 0) return;

  console.log('[DB] Seeding initial data...');

  // Courses
  const insertCourse = db.prepare(
    'INSERT INTO courses (id, code, name, department) VALUES (?, ?, ?, ?)'
  );
  insertCourse.run('cs102', 'CS102', 'Advanced Algorithms & Complexity', 'Computer Science & Engineering');
  insertCourse.run('bio401', 'BIO401', 'Molecular Genetics', 'Biological Sciences');
  insertCourse.run('lit205', 'LIT205', 'Modernist Literature', 'English & Literature');

  // Syllabus Sections & Topics for CS102
  const insertSection = db.prepare(
    'INSERT INTO syllabus_sections (id, course_id, title, sort_order) VALUES (?, ?, ?, ?)'
  );
  const insertTopic = db.prepare(
    'INSERT INTO syllabus_topics (id, section_id, course_id, title, description, bloom_level, difficulty, diff_label, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );

  insertSection.run('s1', 'cs102', '1.0 Asymptotic Analysis', 0);
  insertTopic.run('t1', 's1', 'cs102', '1.1 Growth of Functions',
    'Big-O, Big-Omega, and Big-Theta notations. Formal definitions and properties of asymptotic bounds.',
    'Understand', 85, 'Basic', 0);
  insertTopic.run('t2', 's1', 'cs102', '1.2 Recurrence Relations',
    'Master Theorem and the substitution method. Solving recursive time complexities for divide-and-conquer algorithms.',
    'Analyze', 60, 'Intermediate', 1);

  insertSection.run('s2', 'cs102', '2.0 Advanced Data Structures', 1);
  insertTopic.run('t3', 's2', 'cs102', '2.1 Red-Black & Splay Trees',
    'Self-balancing search trees. Performance analysis of rotations and amortized complexity in splay operations.',
    'Evaluate', 92, 'Advanced', 0);

  insertSection.run('s3', 'cs102', '3.0 Graph Algorithms', 2);
  insertTopic.run('t4', 's3', 'cs102', '3.1 Shortest Path Algorithms',
    'Dijkstra\'s, Bellman-Ford, and Floyd-Warshall algorithms. Single-source and all-pairs shortest paths.',
    'Apply', 75, 'Intermediate', 0);
  insertTopic.run('t5', 's3', 'cs102', '3.2 Minimum Spanning Trees',
    'Kruskal\'s and Prim\'s algorithms. Greedy approach and Union-Find data structure.',
    'Analyze', 70, 'Intermediate', 1);

  insertSection.run('s4', 'cs102', '4.0 Hashing & Hash Tables', 3);
  insertTopic.run('t6', 's4', 'cs102', '4.1 Hash Functions & Collision Resolution',
    'Open addressing, separate chaining, and perfect hashing. Load factor analysis and rehashing strategies.',
    'Apply', 65, 'Intermediate', 0);

  insertSection.run('s5', 'cs102', '5.0 Sorting & Searching', 4);
  insertTopic.run('t7', 's5', 'cs102', '5.1 Comparison-Based Sorting',
    'Merge sort, quicksort, heapsort. Lower bounds on comparison sorting. Stability and in-place properties.',
    'Understand', 55, 'Basic', 0);
  insertTopic.run('t8', 's5', 'cs102', '5.2 Linear-Time Sorting',
    'Counting sort, radix sort, bucket sort. When and why they beat O(n log n) bounds.',
    'Apply', 60, 'Intermediate', 1);

  // Taxonomy config
  db.prepare(`
    INSERT OR IGNORE INTO taxonomy_config (id, easy_weight, medium_weight, hard_weight, bloom_levels)
    VALUES (1, 30, 50, 20, ?)
  `).run(JSON.stringify([
    {
      id: 'remember', level: '01', name: 'Remember',
      desc: 'Recall facts and basic concepts: define, duplicate, list, memorize, repeat, state.',
      color: '#3b82f6', colorName: 'Primary Blue', hex: '#3B82F6',
      badgeBg: 'rgba(239, 246, 255, 1)', badgeText: '#1d4ed8', badgeBorder: '#bfdbfe'
    },
    {
      id: 'understand', level: '02', name: 'Understand',
      desc: 'Explain ideas or concepts: classify, describe, discuss, explain, identify, locate, report.',
      color: '#06b6d4', colorName: 'Calm Cyan', hex: '#06B6D4',
      badgeBg: 'rgba(236, 254, 255, 1)', badgeText: '#0e7490', badgeBorder: '#a5f3fc'
    },
    {
      id: 'apply', level: '03', name: 'Apply',
      desc: 'Use information in new situations: execute, implement, solve, use, demonstrate, interpret.',
      color: '#10b981', colorName: 'Growth Emerald', hex: '#10B981',
      badgeBg: 'rgba(236, 253, 245, 1)', badgeText: '#047857', badgeBorder: '#a7f3d0'
    },
    {
      id: 'analyze', level: '04', name: 'Analyze',
      desc: 'Draw connections among ideas: differentiate, organize, relate, compare, contrast, examine.',
      color: '#f59e0b', colorName: 'Logic Amber', hex: '#F59E0B',
      badgeBg: 'rgba(255, 251, 235, 1)', badgeText: '#b45309', badgeBorder: '#fde68a'
    },
    {
      id: 'evaluate', level: '05', name: 'Evaluate',
      desc: 'Justify a stand or decision: appraise, argue, defend, judge, select, support, value, critique.',
      color: '#f97316', colorName: 'Judgement Orange', hex: '#F97316',
      badgeBg: 'rgba(255, 247, 237, 1)', badgeText: '#c2410c', badgeBorder: '#fed7aa'
    },
    {
      id: 'create', level: '06', name: 'Create',
      desc: 'Produce new or original work: design, assemble, construct, conjecture, develop, formulate.',
      color: '#f43f5e', colorName: 'Genesis Rose', hex: '#F43F5E',
      badgeBg: 'rgba(255, 241, 242, 1)', badgeText: '#be123c', badgeBorder: '#fecdd3'
    }
  ]));

  console.log('[DB] Seed data inserted.');
}

seedIfEmpty();

export default db;
