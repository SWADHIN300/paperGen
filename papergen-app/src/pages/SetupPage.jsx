import { useState } from 'react';
import './SetupPage.css';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuPage,
  DropdownMenuPageTrigger,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@/components/ui/material-ui-dropdown-menu';
import {
  Settings,
  GraduationCap,
  LayoutGrid,
  BrainCircuit,
  BarChart3,
  Lock,
  FileText,
  Zap,
} from 'lucide-react';

const bloomLevels = ['Remember', 'Understand', 'Apply', 'Analyze', 'Evaluate', 'Create'];

const sectionAQuestions = [
  {
    num: 1,
    text: 'Explain why an array is considered a static data structure and discuss the overhead involved in resizing it dynamically during runtime.',
    marks: 2,
    bloom: 'REMEMBER',
    bloomStyle: { bg: '#d5e5f0', text: '#3a4952' },
    difficulty: 'EASY',
    diffClass: 'difficulty-tag--easy',
  },
  {
    num: 2,
    text: 'Differentiate between internal and external fragmentation in memory management. How does paging mitigate these issues?',
    marks: 2,
    bloom: 'UNDERSTAND',
    bloomStyle: { bg: '#d7bafe', text: '#5f4782' },
    difficulty: 'MEDIUM',
    diffClass: 'difficulty-tag--medium',
  },
  {
    num: 3,
    text: 'Define the term "amortized time complexity" and provide an example where it is useful for analyzing data structure operations.',
    marks: 1,
    bloom: 'REMEMBER',
    bloomStyle: { bg: '#d5e5f0', text: '#3a4952' },
    difficulty: 'EASY',
    diffClass: 'difficulty-tag--easy',
  },
  {
    num: 4,
    text: 'Given a binary tree, write the conditions that classify it as a Binary Search Tree (BST). What is the time complexity of search in a balanced BST?',
    marks: 2,
    bloom: 'APPLY',
    bloomStyle: { bg: '#ffd7f5', text: '#5f3a5a' },
    difficulty: 'MEDIUM',
    diffClass: 'difficulty-tag--medium',
  },
  {
    num: 5,
    text: 'What are the primary differences between a stack and a queue? Provide one real-world application for each.',
    marks: 1,
    bloom: 'UNDERSTAND',
    bloomStyle: { bg: '#d7bafe', text: '#5f4782' },
    difficulty: 'EASY',
    diffClass: 'difficulty-tag--easy',
  },
  {
    num: 6,
    text: 'State the time complexity of inserting an element at the beginning of a singly linked list versus an array.',
    marks: 1,
    bloom: 'REMEMBER',
    bloomStyle: { bg: '#d5e5f0', text: '#3a4952' },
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
    bloomStyle: { bg: '#ffd7f5', text: '#5f3a5a' },
    difficulty: 'HARD',
    diffClass: 'difficulty-tag--hard',
  },
  {
    num: 8,
    text: "Compare and contrast Kruskal's and Prim's algorithms for finding the Minimum Spanning Tree. Under what graph density conditions would Kruskal's be preferred?",
    marks: 5,
    bloom: 'ANALYZE',
    bloomStyle: { bg: '#d7bafe', text: '#5f4782' },
    difficulty: 'MEDIUM',
    diffClass: 'difficulty-tag--medium',
  },
  {
    num: 9,
    text: 'Implement a hash table with separate chaining for collision resolution. Discuss the average and worst-case time complexities for insert, search, and delete operations.',
    marks: 5,
    bloom: 'EVALUATE',
    bloomStyle: { bg: '#ffd7f5', text: '#5f3a5a' },
    difficulty: 'HARD',
    diffClass: 'difficulty-tag--hard',
  },
  {
    num: 10,
    text: 'Trace the execution of Dijkstra\'s algorithm on a weighted directed graph with 6 vertices. Explain why the algorithm fails with negative edge weights and suggest an alternative.',
    marks: 5,
    bloom: 'ANALYZE',
    bloomStyle: { bg: '#d7bafe', text: '#5f4782' },
    difficulty: 'HARD',
    diffClass: 'difficulty-tag--hard',
  },
];

export default function SetupPage() {
  const [university, setUniversity] = useState('Global Institute of Technology');
  const [subject, setSubject] = useState('CSE');
  const [examType, setExamType] = useState('End Sem');
  const [sectionACount, setSectionACount] = useState(10);
  const [sectionBCount, setSectionBCount] = useState(4);
  const [activeBloom, setActiveBloom] = useState(['Remember', 'Apply', 'Evaluate']);
  const [easy, setEasy] = useState(40);
  const [medium, setMedium] = useState(35);
  const [hard, setHard] = useState(25);

  const toggleBloom = (level) => {
    setActiveBloom((prev) =>
      prev.includes(level) ? prev.filter((l) => l !== level) : [...prev, level]
    );
  };

  return (
    <div className="setup-page">
      {/* Left: Configuration Panel */}
      <div className="setup-config custom-scrollbar">
        <div className="setup-config__inner">
          {/* Quick Config Dropdown — upper-left corner */}
          <div className="setup-quick-config">
            <DropdownMenu>
              <DropdownMenuTrigger className="setup-dropdown-trigger">
                <Settings className="setup-dropdown-icon" size={16} />
                <span>Quick Config</span>
              </DropdownMenuTrigger>

              <DropdownMenuContent className="min-w-[16rem] w-auto" side="bottom" align="start">
                {/* Main Page */}
                <DropdownMenuPage id="main">
                  <DropdownMenuLabel>Paper Setup</DropdownMenuLabel>

                  <DropdownMenuPageTrigger targetId="exam-config">
                    <GraduationCap className="w-4 h-4 text-[var(--muted-foreground)]" />
                    <span>Exam Configuration</span>
                  </DropdownMenuPageTrigger>

                  <DropdownMenuPageTrigger targetId="sections">
                    <LayoutGrid className="w-4 h-4 text-[var(--muted-foreground)]" />
                    <span>Section Structure</span>
                  </DropdownMenuPageTrigger>

                  <DropdownMenuPageTrigger targetId="bloom">
                    <BrainCircuit className="w-4 h-4 text-[var(--muted-foreground)]" />
                    <span>Bloom's Levels</span>
                  </DropdownMenuPageTrigger>

                  <DropdownMenuPageTrigger targetId="difficulty">
                    <BarChart3 className="w-4 h-4 text-[var(--muted-foreground)]" />
                    <span>Difficulty Mix</span>
                  </DropdownMenuPageTrigger>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem>
                    <Lock className="w-4 h-4 text-[var(--muted-foreground)]" />
                    <span>Access Security</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem>
                    <FileText className="w-4 h-4 text-[var(--muted-foreground)]" />
                    <span>Export Template</span>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem>
                    <Zap className="w-4 h-4 text-[var(--muted-foreground)]" />
                    <span>Generate Paper</span>
                  </DropdownMenuItem>
                </DropdownMenuPage>

                {/* Exam Config Sub-page */}
                <DropdownMenuPage id="exam-config">
                  <DropdownMenuLabel>Exam Type</DropdownMenuLabel>
                  <DropdownMenuRadioGroup value={examType} onValueChange={setExamType}>
                    <DropdownMenuRadioItem value="End Sem" onSelect={(e) => e.preventDefault()}>End Semester</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="Mid Sem" onSelect={(e) => e.preventDefault()}>Mid Semester</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="Quiz" onSelect={(e) => e.preventDefault()}>Quiz</DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>Subject</DropdownMenuLabel>
                  <DropdownMenuRadioGroup value={subject} onValueChange={setSubject}>
                    <DropdownMenuRadioItem value="CSE" onSelect={(e) => e.preventDefault()}>Computer Science</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="MECH" onSelect={(e) => e.preventDefault()}>Mechanical</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="EE" onSelect={(e) => e.preventDefault()}>Electrical</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="ECE" onSelect={(e) => e.preventDefault()}>Electronics</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="CIVIL" onSelect={(e) => e.preventDefault()}>Civil</DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                </DropdownMenuPage>

                {/* Sections Sub-page */}
                <DropdownMenuPage id="sections">
                  <DropdownMenuLabel>Section Counts</DropdownMenuLabel>
                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                    <span className="text-[var(--muted-foreground)] text-xs font-mono">A (1M)</span>
                    <span className="ml-auto font-bold">{sectionACount}</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                    <span className="text-[var(--muted-foreground)] text-xs font-mono">B (5M)</span>
                    <span className="ml-auto font-bold">{sectionBCount}</span>
                  </DropdownMenuItem>
                </DropdownMenuPage>

                {/* Bloom's Sub-page */}
                <DropdownMenuPage id="bloom">
                  <DropdownMenuLabel>Active Levels</DropdownMenuLabel>
                  {bloomLevels.map((level) => (
                    <DropdownMenuCheckboxItem
                      key={level}
                      checked={activeBloom.includes(level)}
                      onCheckedChange={() => toggleBloom(level)}
                      onSelect={(e) => e.preventDefault()}
                    >
                      {level}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuPage>

                {/* Difficulty Sub-page */}
                <DropdownMenuPage id="difficulty">
                  <DropdownMenuLabel>Complexity Preset</DropdownMenuLabel>
                  <DropdownMenuRadioGroup value={`${easy}-${medium}-${hard}`} onValueChange={(v) => {
                    const [e, m, h] = v.split('-').map(Number);
                    setEasy(e); setMedium(m); setHard(h);
                  }}>
                    <DropdownMenuRadioItem value="40-35-25" onSelect={(e) => e.preventDefault()}>Balanced (40/35/25)</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="50-30-20" onSelect={(e) => e.preventDefault()}>Easy-Heavy (50/30/20)</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="20-40-40" onSelect={(e) => e.preventDefault()}>Hard-Focus (20/40/40)</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="33-34-33" onSelect={(e) => e.preventDefault()}>Equal Split (33/34/33)</DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                </DropdownMenuPage>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          {/* Security */}
          <div className="setup-field">
            <label className="setup-label">Access Security</label>
            <div className="setup-input-wrapper">
              <span className="material-symbols-outlined setup-input-icon">lock</span>
              <input className="input-field setup-input--with-icon" type="password" placeholder="••••••••" />
            </div>
          </div>

          {/* Institution */}
          <div className="setup-field">
            <label className="setup-label">University Name</label>
            <input
              className="input-field"
              type="text"
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              placeholder="Global Institute of Technology"
            />
          </div>

          {/* Exam Metadata */}
          <div className="setup-grid-2">
            <div className="setup-field">
              <label className="setup-label">Subject</label>
              <select className="setup-select" value={subject} onChange={(e) => setSubject(e.target.value)}>
                <option>CSE</option>
                <option>MECH</option>
                <option>EE</option>
                <option>ECE</option>
                <option>CIVIL</option>
              </select>
            </div>
            <div className="setup-field">
              <label className="setup-label">Exam Type</label>
              <select className="setup-select" value={examType} onChange={(e) => setExamType(e.target.value)}>
                <option>End Sem</option>
                <option>Mid Sem</option>
                <option>Quiz</option>
              </select>
            </div>
          </div>

          {/* Section Structure */}
          <div className="setup-divider" />
          <div className="setup-field">
            <div className="setup-field__header">
              <label className="setup-label" style={{ color: 'white' }}>Section Structure</label>
              <span className="setup-marks-badge">Total Marks Match</span>
            </div>
            <div className="setup-grid-2">
              <div className="setup-marks-box">
                <span className="setup-marks-label">SECTION A (1M)</span>
                <input
                  className="setup-marks-input"
                  type="number"
                  value={sectionACount}
                  onChange={(e) => setSectionACount(e.target.value)}
                />
              </div>
              <div className="setup-marks-box">
                <span className="setup-marks-label">SECTION B (5M)</span>
                <input
                  className="setup-marks-input"
                  type="number"
                  value={sectionBCount}
                  onChange={(e) => setSectionBCount(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Bloom's Taxonomy Toggles */}
          <div className="setup-field" style={{ paddingTop: 16 }}>
            <label className="setup-label" style={{ color: 'white' }}>Bloom's Level</label>
            <div className="setup-bloom-toggles">
              {bloomLevels.map((level) => (
                <button
                  key={level}
                  className={`setup-bloom-btn ${activeBloom.includes(level) ? 'setup-bloom-btn--active' : ''}`}
                  onClick={() => toggleBloom(level)}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty Mix */}
          <div className="setup-divider" />
          <div className="setup-field">
            <label className="setup-label" style={{ color: 'white' }}>Complexity Ratio</label>
            <div className="setup-difficulty-bars">
              <div className="setup-diff-row">
                <div className="setup-diff-meta">
                  <span>EASY</span>
                  <span>{easy}%</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill animate-fill" style={{ width: `${easy}%`, background: '#22c55e' }} />
                </div>
              </div>
              <div className="setup-diff-row">
                <div className="setup-diff-meta">
                  <span>MEDIUM</span>
                  <span>{medium}%</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill animate-fill" style={{ width: `${medium}%`, background: '#f59e0b' }} />
                </div>
              </div>
              <div className="setup-diff-row">
                <div className="setup-diff-meta">
                  <span>HARD</span>
                  <span>{hard}%</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill animate-fill" style={{ width: `${hard}%`, background: '#ef4444' }} />
                </div>
              </div>
            </div>
          </div>

          {/* Generate Button */}
          <button className="setup-generate-btn">
            Generate Paper
          </button>
        </div>
      </div>

      {/* Right: Paper Preview */}
      <div className="setup-preview custom-scrollbar">
        {/* Toolbar */}
        <div className="setup-toolbar no-print">
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="setup-toolbar__btn">
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>history</span>
              Drafts
            </button>
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            <button className="setup-toolbar__btn setup-toolbar__btn--outline">
              Edit Manual
            </button>
            <button className="setup-toolbar__btn setup-toolbar__btn--primary" onClick={() => window.print()}>
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>print</span>
              Final Print
            </button>
          </div>
        </div>

        {/* Paper Surface */}
        <article className="paper setup-paper">
          {/* Header */}
          <div className="setup-paper__header">
            <h1 className="setup-paper__uni">{university}</h1>
            <p className="setup-paper__dept">Department of Computer Science &amp; Engineering</p>
            <span className="setup-paper__exam-tag">
              {examType === 'End Sem' ? 'End Semester' : examType === 'Mid Sem' ? 'Mid Semester' : 'Quiz'} Examination — Autumn 2024
            </span>
          </div>

          {/* Metadata Grid */}
          <div className="setup-paper__meta">
            <div className="setup-paper__meta-item">
              <span className="setup-paper__meta-label">Subject:</span>
              <span className="setup-paper__meta-value">Data Structures &amp; Algorithms</span>
            </div>
            <div className="setup-paper__meta-item">
              <span className="setup-paper__meta-label">Max Marks:</span>
              <span className="setup-paper__meta-value">100 Marks</span>
            </div>
            <div className="setup-paper__meta-item">
              <span className="setup-paper__meta-label">Sub Code:</span>
              <span className="setup-paper__meta-value">CSE-DSA-402</span>
            </div>
            <div className="setup-paper__meta-item">
              <span className="setup-paper__meta-label">Duration:</span>
              <span className="setup-paper__meta-value">03 Hours 00 Mins</span>
            </div>
          </div>

          {/* Instructions */}
          <div className="setup-paper__instructions">
            <p>
              <strong>Instructions:</strong>{' '}
              <em>
                Answer all questions from Section A and B. Choose any three from Section C.
                Diagrams must be drawn with pencils where necessary. Marks are indicated in the right margin.
              </em>
            </p>
          </div>

          {/* Section A */}
          <div className="setup-paper__section">
            <div className="section-header">
              <h3 className="section-header__title">Section A</h3>
              <span className="section-header__meta">(Objective Type — {sectionACount} × 1 = {sectionACount} Marks)</span>
            </div>
            <div className="setup-paper__questions">
              {sectionAQuestions.map((q) => (
                <div key={q.num} className="question-item">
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
                      style={{ background: q.bloomStyle.bg, color: q.bloomStyle.text, border: '1px solid rgba(209,195,203,0.3)' }}
                    >
                      {q.bloom}
                    </span>
                    <span className={`difficulty-tag ${q.diffClass}`}>{q.difficulty}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section B */}
          <div className="setup-paper__section" style={{ marginTop: 48 }}>
            <div className="section-header">
              <h3 className="section-header__title">Section B</h3>
              <span className="section-header__meta">(Short Answer Type — {sectionBCount} × 5 = {sectionBCount * 5} Marks)</span>
            </div>
            <div className="setup-paper__questions setup-paper__questions--spaced">
              {sectionBQuestions.map((q) => (
                <div key={q.num} className="question-item">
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
                      style={{ background: q.bloomStyle.bg, color: q.bloomStyle.text, border: '1px solid rgba(209,195,203,0.3)' }}
                    >
                      {q.bloom}
                    </span>
                    <span className={`difficulty-tag ${q.diffClass}`}>{q.difficulty}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* End of Paper */}
          <div className="setup-paper__footer">
            <p>*** End of Question Paper — (Page 1 of 1) ***</p>
          </div>
        </article>

        {/* Decorative Images */}
        <div className="setup-deco no-print">
          <div className="setup-deco__grid">
            <div className="setup-deco__img">
              <img alt="Paper texture" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAo_zR6qYMOxO0o5PZ3Ll_It1ss1YNlCMdvYmG-MnJ7h48IjnKBZVmf2ww3Z5d1uvnzUWiL2dkdPBLBFwkh-3aH0eISE_gmQtUcWziugVSOXFjqT8N8QlbKJ5UeH97D5RJ2IytEDfXT05efHadM8c_fcGmHS0PvF6cNLBTXfqqNfPMp84hHx63wuyRGWqo-aQpqXyc8PU5BE1LzQq26NRrf_YfZL1lgdL-7311vVOpRMxZgWb5iCEPd-8dX-2_tAqPOZqDtwgO3Y0w" />
            </div>
            <div className="setup-deco__img">
              <img alt="Neural network" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAAOzpEKfTv_b2jiQgK6P3zucnP5j_adnl8FhQcQm27QggoTf_IKZgQ6k58B6Gium2-cVqz3-MuLG4I8q2L1AUXfpcc8-nR3m5aLqBBdGyijhtpgu-BKSdxX7I1RIR59PKASVGe_aUR8See76eyjMuenNPQ-UJUBe-MIE-ohqQt8_Df8wYypMnydKuJ-ylMiNCiuqBMcjrhaEiqrimfgpCDgOL6XgwgCEjNg7q92f5_tiywXbksjg9LcXT-0SXYr10Pvlcw3cTtxOg" />
            </div>
            <div className="setup-deco__img">
              <img alt="University hallway" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBjFXIJP7UMDMV8W45wrKSs8oz4sX4SQCxMSq3b1c0KeTnscZlNE4ArucBN2ifQYrawSk1StjENUJr18Lm1Xo6FsbfzLGcmg5nZ3UBpeYN5NGL9GOpsGcLwnWKWY_2itmLaLJoMMdRk3-zhE32nB27WpuVWUgRHRFc_49A3AP-O6Xj35FeTeesv20HYTP-o1NrLqC11o7Hz4zpsVDgSiQVtvpSNJK2rLYRZ-n-QBOt7ZOV0McxkZWQZt0xvPLTCigp7i6XO14ZLUZA" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
