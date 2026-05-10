import { useState, useEffect } from 'react';
import './SetupPage.css';
import { generatePaper, fetchPapers, fetchPaper } from '@/lib/api';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuPage,
  DropdownMenuPageTrigger, DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup, DropdownMenuRadioItem,
} from '@/components/ui/material-ui-dropdown-menu';
import { Settings, GraduationCap, BrainCircuit, BarChart3, FileText, Zap } from 'lucide-react';

const bloomLevels = ['Remember', 'Understand', 'Apply', 'Analyze', 'Evaluate', 'Create'];

export default function SetupPage() {
  const [university, setUniversity] = useState('NIST University');
  const [department, setDepartment] = useState('Computer Science & Engineering');
  const [subjectName, setSubjectName] = useState('Data Structures & Algorithms');
  const [subjectCode, setSubjectCode] = useState('CSE-DSA-402');
  const [examType, setExamType] = useState('End Sem');
  const [duration, setDuration] = useState('03 Hours 00 Mins');
  const [semester, setSemester] = useState('Autumn 2024');
  const [maxMarks, setMaxMarks] = useState(100);
  const [sectionACount, setSectionACount] = useState(10);
  const [sectionBCount, setSectionBCount] = useState(8);
  const [sectionAMarks, setSectionAMarks] = useState(2);
  const [sectionBMarks, setSectionBMarks] = useState(10);
  const [activeBloom, setActiveBloom] = useState(['Remember', 'Apply', 'Evaluate']);
  const [easy, setEasy] = useState(40);
  const [medium, setMedium] = useState(35);
  const [hard, setHard] = useState(25);

  // Auto-distribute questions when max marks or per-question marks change
  const handleMaxMarksChange = (val) => {
    const marks = Number(val) || 0;
    setMaxMarks(marks);
    if (marks > 0 && sectionAMarks > 0 && sectionBMarks > 0) {
      // Give ~40% to Section A (short), ~60% to Section B (long)
      const sectionATotal = Math.round(marks * 0.2);
      const sectionBTotal = marks - sectionATotal;
      setSectionACount(Math.max(1, Math.floor(sectionATotal / sectionAMarks)));
      setSectionBCount(Math.max(1, Math.floor(sectionBTotal / sectionBMarks)));
    }
  };

  // Live data state
  const [questions, setQuestions] = useState({ 'Section A': [], 'Section B': [] });
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentPaperId, setCurrentPaperId] = useState(null);
  const [drafts, setDrafts] = useState([]);
  const [showDrafts, setShowDrafts] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);

  const toggleBloom = (level) => {
    setActiveBloom((prev) => prev.includes(level) ? prev.filter((l) => l !== level) : [...prev, level]);
  };

  // Load most recent paper on mount
  useEffect(() => {
    fetchPapers().then(papers => {
      setDrafts(papers);
      if (papers.length > 0) {
        loadPaper(papers[0].id);
      }
    }).catch(() => {});
  }, []);

  const loadPaper = async (id) => {
    try {
      const paper = await fetchPaper(id);
      setCurrentPaperId(paper.id);
      setUniversity(paper.university || 'NIST University');
      setQuestions(paper.questionsBySection || {});
      setHasGenerated(true);
    } catch (e) { console.error(e); }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const paper = await generatePaper({
        university,
        department,
        max_marks: maxMarks,
        exam_type: examType,
        subject_name: subjectName,
        subject_code: subjectCode,
        semester,
        duration,
        sections: [
          { name: 'Section A', questionCount: Number(sectionACount), marksEach: Number(sectionAMarks), type: 'Objective Type' },
          { name: 'Section B', questionCount: Number(sectionBCount), marksEach: Number(sectionBMarks), type: 'Short Answer Type' },
        ],
        bloom_filters: activeBloom,
        difficulty_mix: { easy, medium, hard },
      });
      setQuestions(paper.questionsBySection || {});
      setCurrentPaperId(paper.id);
      setHasGenerated(true);
      // Refresh drafts
      const papers = await fetchPapers();
      setDrafts(papers);
    } catch (err) {
      console.error('Generation failed:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const sectionAQuestions = questions['Section A'] || [];
  const sectionBQuestions = questions['Section B'] || [];
  const configuredTotal = (Number(sectionACount) * Number(sectionAMarks)) + (Number(sectionBCount) * Number(sectionBMarks));
  const actualTotal = sectionAQuestions.reduce((s, q) => s + q.marks, 0) + sectionBQuestions.reduce((s, q) => s + q.marks, 0);
  const totalMarks = actualTotal > 0 ? actualTotal : configuredTotal;

  return (
    <div className="setup-page">
      {/* Left: Configuration Panel */}
      <div className="setup-config custom-scrollbar">
        <div className="setup-config__inner">
          {/* Quick Config Dropdown */}
          <div className="setup-quick-config">
            <DropdownMenu>
              <DropdownMenuTrigger className="setup-dropdown-trigger">
                <Settings className="setup-dropdown-icon" size={16} /><span>Quick Config</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="min-w-[16rem] w-auto" side="bottom" align="start">
                <DropdownMenuPage id="main">
                  <DropdownMenuLabel>Paper Setup</DropdownMenuLabel>
                  <DropdownMenuPageTrigger targetId="presets"><Zap className="w-4 h-4 text-[var(--muted-foreground)]" /><span>Quick Presets</span></DropdownMenuPageTrigger>
                  <DropdownMenuPageTrigger targetId="exam-config"><GraduationCap className="w-4 h-4 text-[var(--muted-foreground)]" /><span>Exam Configuration</span></DropdownMenuPageTrigger>
                  <DropdownMenuPageTrigger targetId="bloom"><BrainCircuit className="w-4 h-4 text-[var(--muted-foreground)]" /><span>Bloom's Levels</span></DropdownMenuPageTrigger>
                  <DropdownMenuPageTrigger targetId="difficulty"><BarChart3 className="w-4 h-4 text-[var(--muted-foreground)]" /><span>Difficulty Mix</span></DropdownMenuPageTrigger>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => handleGenerate()}><Zap className="w-4 h-4 text-[var(--muted-foreground)]" /><span>Generate Paper</span></DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => window.print()}><FileText className="w-4 h-4 text-[var(--muted-foreground)]" /><span>Print / Export</span></DropdownMenuItem>
                </DropdownMenuPage>
                <DropdownMenuPage id="presets">
                  <DropdownMenuLabel>Quick Presets</DropdownMenuLabel>
                  <DropdownMenuItem onSelect={() => { handleMaxMarksChange(100); setExamType('End Sem'); setDuration('03 Hours 00 Mins'); setSectionAMarks(2); setSectionBMarks(10); setActiveBloom(['Remember','Understand','Apply','Analyze','Evaluate','Create']); }}>End Sem — 100 Marks (Standard)</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => { handleMaxMarksChange(50); setExamType('Mid Sem'); setDuration('01 Hours 30 Mins'); setSectionAMarks(2); setSectionBMarks(5); setActiveBloom(['Remember','Understand','Apply']); }}>Mid Sem — 50 Marks</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => { handleMaxMarksChange(20); setExamType('Quiz'); setDuration('00 Hours 30 Mins'); setSectionAMarks(1); setSectionBMarks(2); setActiveBloom(['Remember','Understand']); }}>Quiz — 20 Marks</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => { handleMaxMarksChange(70); setExamType('End Sem'); setDuration('03 Hours 00 Mins'); setSectionAMarks(2); setSectionBMarks(10); setEasy(20); setMedium(40); setHard(40); setActiveBloom(['Apply','Analyze','Evaluate','Create']); }}>Competitive — Hard Focus</DropdownMenuItem>
                </DropdownMenuPage>
                <DropdownMenuPage id="exam-config">
                  <DropdownMenuLabel>Exam Type</DropdownMenuLabel>
                  <DropdownMenuRadioGroup value={examType} onValueChange={setExamType}>
                    <DropdownMenuRadioItem value="End Sem" onSelect={(e) => e.preventDefault()}>End Semester</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="Mid Sem" onSelect={(e) => e.preventDefault()}>Mid Semester</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="Quiz" onSelect={(e) => e.preventDefault()}>Quiz</DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>Semester</DropdownMenuLabel>
                  <DropdownMenuRadioGroup value={semester} onValueChange={setSemester}>
                    <DropdownMenuRadioItem value="Autumn 2024" onSelect={(e) => e.preventDefault()}>Autumn 2024</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="Spring 2025" onSelect={(e) => e.preventDefault()}>Spring 2025</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="Autumn 2025" onSelect={(e) => e.preventDefault()}>Autumn 2025</DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                </DropdownMenuPage>
                <DropdownMenuPage id="bloom">
                  <DropdownMenuLabel>Active Levels</DropdownMenuLabel>
                  {bloomLevels.map((level) => (
                    <DropdownMenuCheckboxItem key={level} checked={activeBloom.includes(level)} onCheckedChange={() => toggleBloom(level)} onSelect={(e) => e.preventDefault()}>{level}</DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuPage>
                <DropdownMenuPage id="difficulty">
                  <DropdownMenuLabel>Complexity Preset</DropdownMenuLabel>
                  <DropdownMenuRadioGroup value={`${easy}-${medium}-${hard}`} onValueChange={(v) => { const [e, m, h] = v.split('-').map(Number); setEasy(e); setMedium(m); setHard(h); }}>
                    <DropdownMenuRadioItem value="40-35-25" onSelect={(e) => e.preventDefault()}>Balanced (40/35/25)</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="50-30-20" onSelect={(e) => e.preventDefault()}>Easy-Heavy (50/30/20)</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="20-40-40" onSelect={(e) => e.preventDefault()}>Hard-Focus (20/40/40)</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="33-34-33" onSelect={(e) => e.preventDefault()}>Equal Split (33/34/33)</DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                </DropdownMenuPage>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="setup-field">
            <label className="setup-label">University Name</label>
            <input className="input-field" type="text" value={university} onChange={(e) => setUniversity(e.target.value)} placeholder="NIST University" />
          </div>
          <div className="setup-field">
            <label className="setup-label">Department</label>
            <input className="input-field" type="text" value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="Computer Science & Engineering" />
          </div>
          <div className="setup-grid-2">
            <div className="setup-field">
              <label className="setup-label">Subject Name</label>
              <input className="input-field" type="text" value={subjectName} onChange={(e) => setSubjectName(e.target.value)} placeholder="Data Structures & Algorithms" />
            </div>
            <div className="setup-field">
              <label className="setup-label">Subject Code</label>
              <input className="input-field" type="text" value={subjectCode} onChange={(e) => setSubjectCode(e.target.value)} placeholder="CSE-DSA-402" />
            </div>
          </div>
          <div className="setup-grid-2">
            <div className="setup-field">
              <label className="setup-label">Exam Type</label>
              <select className="setup-select" value={examType} onChange={(e) => setExamType(e.target.value)}>
                <option>End Sem</option><option>Mid Sem</option><option>Quiz</option>
              </select>
            </div>
            <div className="setup-field">
              <label className="setup-label">Semester</label>
              <input className="input-field" type="text" value={semester} onChange={(e) => setSemester(e.target.value)} placeholder="Autumn 2024" />
            </div>
          </div>
          <div className="setup-field">
            <label className="setup-label">Duration</label>
            <input className="input-field" type="text" value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="03 Hours 00 Mins" />
          </div>
          <div className="setup-divider" />
          <div className="setup-field">
            <label className="setup-label" style={{ color: 'white' }}>Full Marks</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <input className="setup-marks-input" type="number" value={maxMarks} onChange={(e) => handleMaxMarksChange(e.target.value)} style={{ fontSize: 28, width: 100, textAlign: 'center' }} />
              <span className="setup-marks-badge" style={{ fontSize: 11 }}>{configuredTotal === maxMarks ? '✓ Matched' : `${configuredTotal} / ${maxMarks}`}</span>
            </div>
          </div>
          <div className="setup-field">
            <div className="setup-field__header">
              <label className="setup-label" style={{ color: 'white' }}>Section Structure</label>
              <span className="setup-marks-badge">{configuredTotal} Marks</span>
            </div>
            <div className="setup-grid-2">
              <div className="setup-marks-box">
                <span className="setup-marks-label">SECTION A ({sectionAMarks}M each)</span>
                <input className="setup-marks-input" type="number" value={sectionACount} onChange={(e) => setSectionACount(e.target.value)} />
                <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 10, color: 'var(--on-surface-variant)', fontFamily: "'DM Mono', monospace" }}>Marks/Q:</span>
                  <input className="setup-marks-input" type="number" value={sectionAMarks} onChange={(e) => setSectionAMarks(Number(e.target.value) || 1)} style={{ fontSize: 14, width: 48 }} />
                </div>
              </div>
              <div className="setup-marks-box">
                <span className="setup-marks-label">SECTION B ({sectionBMarks}M each)</span>
                <input className="setup-marks-input" type="number" value={sectionBCount} onChange={(e) => setSectionBCount(e.target.value)} />
                <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 10, color: 'var(--on-surface-variant)', fontFamily: "'DM Mono', monospace" }}>Marks/Q:</span>
                  <input className="setup-marks-input" type="number" value={sectionBMarks} onChange={(e) => setSectionBMarks(Number(e.target.value) || 1)} style={{ fontSize: 14, width: 48 }} />
                </div>
              </div>
            </div>
          </div>
          <div className="setup-field" style={{ paddingTop: 16 }}>
            <label className="setup-label" style={{ color: 'white' }}>Bloom's Level</label>
            <div className="setup-bloom-toggles">
              {bloomLevels.map((level) => (
                <button key={level} className={`setup-bloom-btn ${activeBloom.includes(level) ? 'setup-bloom-btn--active' : ''}`} onClick={() => toggleBloom(level)}>{level}</button>
              ))}
            </div>
          </div>
          <div className="setup-divider" />
          <div className="setup-field">
            <label className="setup-label" style={{ color: 'white' }}>Complexity Ratio</label>
            <div className="setup-difficulty-bars">
              {[{ label: 'EASY', val: easy, color: '#22c55e' }, { label: 'MEDIUM', val: medium, color: '#f59e0b' }, { label: 'HARD', val: hard, color: '#ef4444' }].map(d => (
                <div key={d.label} className="setup-diff-row">
                  <div className="setup-diff-meta"><span>{d.label}</span><span>{d.val}%</span></div>
                  <div className="progress-track"><div className="progress-fill animate-fill" style={{ width: `${d.val}%`, background: d.color }} /></div>
                </div>
              ))}
            </div>
          </div>
          <button className="setup-generate-btn" onClick={handleGenerate} disabled={isGenerating}>
            {isGenerating ? 'Generating...' : 'Generate Paper'}
          </button>
        </div>
      </div>

      {/* Right: Paper Preview */}
      <div className="setup-preview custom-scrollbar">
        <div className="setup-toolbar no-print">
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="setup-toolbar__btn" onClick={() => setShowDrafts(!showDrafts)}>
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>history</span>
              Drafts ({drafts.length})
            </button>
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            <button className="setup-toolbar__btn setup-toolbar__btn--outline">Edit Manual</button>
            <button className="setup-toolbar__btn setup-toolbar__btn--primary" onClick={() => window.print()}>
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>print</span> Final Print
            </button>
          </div>
        </div>

        {/* Drafts Panel */}
        {showDrafts && drafts.length > 0 && (
          <div style={{ padding: '0 24px 16px', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {drafts.slice(0, 5).map(d => (
              <button key={d.id} onClick={() => { loadPaper(d.id); setShowDrafts(false); }}
                style={{ padding: '6px 12px', fontSize: 12, fontFamily: "'DM Mono', monospace", background: d.id === currentPaperId ? 'var(--sidebar-bg)' : 'var(--surface-container)', color: d.id === currentPaperId ? 'white' : 'var(--on-surface)', border: 'none', borderRadius: 4, cursor: 'pointer' }}>
                {d.exam_type} • {d.question_count}Q
              </button>
            ))}
          </div>
        )}

        {/* Shimmer Loading */}
        {isGenerating && (
          <div style={{ padding: '48px 24px' }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className="shimmer" style={{ height: i % 2 === 0 ? 60 : 40, marginBottom: 16, borderRadius: 4 }} />
            ))}
          </div>
        )}

        {/* Paper Surface */}
        {!isGenerating && (
          <article className="paper setup-paper">
            <div className="setup-paper__header">
              <h1 className="setup-paper__uni">{university}</h1>
              <p className="setup-paper__dept">Department of {department}</p>
              <span className="setup-paper__exam-tag">
                {examType === 'End Sem' ? 'End Semester' : examType === 'Mid Sem' ? 'Mid Semester' : 'Quiz'} Examination — {semester}
              </span>
            </div>
            <div className="setup-paper__meta">
              <div className="setup-paper__meta-item"><span className="setup-paper__meta-label">Subject:</span><span className="setup-paper__meta-value">{subjectName}</span></div>
              <div className="setup-paper__meta-item"><span className="setup-paper__meta-label">Max Marks:</span><span className="setup-paper__meta-value">{maxMarks} Marks</span></div>
              <div className="setup-paper__meta-item"><span className="setup-paper__meta-label">Sub Code:</span><span className="setup-paper__meta-value">{subjectCode}</span></div>
              <div className="setup-paper__meta-item"><span className="setup-paper__meta-label">Duration:</span><span className="setup-paper__meta-value">{duration}</span></div>
            </div>
            <div className="setup-paper__instructions">
              <p><strong>Instructions:</strong> <em>Answer all questions from Section A and B. Diagrams must be drawn with pencils where necessary. Marks are indicated in the right margin.</em></p>
            </div>

            {!hasGenerated && sectionAQuestions.length === 0 && (
              <div style={{ textAlign: 'center', padding: '64px 24px', color: 'var(--on-surface-variant)' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 64, opacity: 0.3 }}>auto_awesome</span>
                <p style={{ marginTop: 16, fontFamily: "'DM Sans', sans-serif", fontSize: 16 }}>Click <strong>Generate Paper</strong> to create your exam</p>
              </div>
            )}

            {sectionAQuestions.length > 0 && (
              <div className="setup-paper__section">
                <div className="section-header">
                  <h3 className="section-header__title">Section A</h3>
                  <span className="section-header__meta">(Objective Type — {sectionAQuestions.length} × {sectionAQuestions[0]?.marks || 2} = {sectionAQuestions.reduce((s, q) => s + q.marks, 0)} Marks)</span>
                </div>
                <div className="setup-paper__questions">
                  {sectionAQuestions.map((q) => (
                    <div key={q.num || q.question_num} className="question-item">
                      <div className="question-item__row">
                        <p className="question-item__text"><span className="question-item__num">{q.num || q.question_num}.</span>{q.text || q.question_text}</p>
                        <span className="text-mono-marks question-item__marks">[{q.marks}]</span>
                      </div>
                      <div className="question-item__tags no-print">
                        <span className="bloom-badge" style={{ background: q.bloomStyle?.bg || '#d5e5f0', color: q.bloomStyle?.text || '#3a4952', border: '1px solid rgba(209,195,203,0.3)' }}>{q.bloom || q.bloom_level}</span>
                        <span className={`difficulty-tag ${q.diffClass || 'difficulty-tag--easy'}`}>{q.difficulty}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {sectionBQuestions.length > 0 && (
              <div className="setup-paper__section" style={{ marginTop: 48 }}>
                <div className="section-header">
                  <h3 className="section-header__title">Section B</h3>
                  <span className="section-header__meta">(Short Answer Type — {sectionBQuestions.length} × {sectionBQuestions[0]?.marks || 5} = {sectionBQuestions.reduce((s, q) => s + q.marks, 0)} Marks)</span>
                </div>
                <div className="setup-paper__questions setup-paper__questions--spaced">
                  {sectionBQuestions.map((q) => (
                    <div key={q.num || q.question_num} className="question-item">
                      <div className="question-item__row">
                        <p className="question-item__text"><span className="question-item__num">{q.num || q.question_num}.</span>{q.text || q.question_text}</p>
                        <span className="text-mono-marks question-item__marks">[{q.marks}]</span>
                      </div>
                      <div className="question-item__tags no-print">
                        <span className="bloom-badge" style={{ background: q.bloomStyle?.bg || '#d7bafe', color: q.bloomStyle?.text || '#5f4782', border: '1px solid rgba(209,195,203,0.3)' }}>{q.bloom || q.bloom_level}</span>
                        <span className={`difficulty-tag ${q.diffClass || 'difficulty-tag--medium'}`}>{q.difficulty}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(sectionAQuestions.length > 0 || sectionBQuestions.length > 0) && (
              <div className="setup-paper__footer"><p>*** End of Question Paper — (Page 1 of 1) ***</p></div>
            )}
          </article>
        )}
      </div>
    </div>
  );
}
