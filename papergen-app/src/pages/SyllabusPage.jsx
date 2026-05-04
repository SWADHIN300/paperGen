import { useState } from 'react';
import './SyllabusPage.css';

const courses = [
  { id: 'cs102', code: 'CS102', name: 'Advanced Algorithms & Complexity', updated: 'Updated 2 days ago', active: true },
  { id: 'bio401', code: 'BIO401', name: 'Molecular Genetics', updated: 'Updated 5 days ago', active: false },
  { id: 'lit205', code: 'LIT205', name: 'Modernist Literature', updated: 'Last edited Oct 12', active: false },
];

const syllabusTopics = [
  {
    id: 's1',
    title: '1.0 Asymptotic Analysis',
    topics: [
      {
        id: 't1',
        title: '1.1 Growth of Functions',
        bloom: 'Understand',
        bloomColor: { bg: '#dcfce7', text: '#166534' },
        desc: 'Big-O, Big-Omega, and Big-Theta notations. Formal definitions and properties of asymptotic bounds.',
        difficulty: 85,
        diffLabel: 'Basic',
        diffColor: '#22c55e',
      },
      {
        id: 't2',
        title: '1.2 Recurrence Relations',
        bloom: 'Analyze',
        bloomColor: { bg: '#fef3c7', text: '#92400e' },
        desc: 'Master Theorem and the substitution method. Solving recursive time complexities for divide-and-conquer algorithms.',
        difficulty: 60,
        diffLabel: 'Intermediate',
        diffColor: '#f59e0b',
      },
    ],
  },
  {
    id: 's2',
    title: '2.0 Advanced Data Structures',
    topics: [
      {
        id: 't3',
        title: '2.1 Red-Black & Splay Trees',
        bloom: 'Evaluate',
        bloomColor: { bg: '#fee2e2', text: '#991b1b' },
        desc: 'Self-balancing search trees. Performance analysis of rotations and amortized complexity in splay operations.',
        difficulty: 92,
        diffLabel: 'Advanced',
        diffColor: '#ef4444',
      },
    ],
  },
];

export default function SyllabusPage() {
  const [activeCourse, setActiveCourse] = useState('cs102');

  return (
    <div className="syllabus-page">
      {/* Left Panel: Course List */}
      <div className="syllabus-courses">
        <div className="syllabus-courses__header">
          <h3 className="text-h3" style={{ color: 'var(--sidebar-bg)' }}>Active Courses</h3>
          <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)' }}>Manage your curriculum</p>
        </div>

        <div className="syllabus-courses__list custom-scrollbar">
          {courses.map((c) => (
            <div
              key={c.id}
              className={`course-card ${activeCourse === c.id ? 'course-card--active' : ''}`}
              onClick={() => setActiveCourse(c.id)}
            >
              <div className="course-card__top">
                <span
                  className="course-card__code text-mono-label"
                  style={{
                    background: activeCourse === c.id ? 'var(--primary-fixed)' : 'var(--surface-variant)',
                    color: activeCourse === c.id ? 'var(--on-primary-container)' : 'var(--on-surface-variant)',
                  }}
                >
                  {c.code}
                </span>
                {activeCourse === c.id && (
                  <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--terracotta)' }}>
                    more_vert
                  </span>
                )}
              </div>
              <h4 className="course-card__name text-h3" style={{ fontSize: 16 }}>{c.name}</h4>
              <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', fontSize: 12 }}>{c.updated}</p>
            </div>
          ))}
        </div>

        <div className="syllabus-courses__add">
          <button className="syllabus-courses__add-btn">
            <span className="material-symbols-outlined">add</span>
            New Course
          </button>
        </div>
      </div>

      {/* Right Panel: Syllabus Editor */}
      <div className="syllabus-editor custom-scrollbar">
        {/* Import Tool */}
        <div className="syllabus-import">
          <div className="syllabus-import__main">
            <h2 className="text-h2" style={{ color: 'var(--sidebar-bg)', marginBottom: 16 }}>Import Syllabus</h2>
            <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', marginBottom: 24 }}>
              Upload your existing document (PDF, DOCX) and our AI will automatically structure the topics, Bloom's levels, and metadata.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <button className="btn-primary">Upload File</button>
              <span className="text-body-sm" style={{ color: 'var(--outline)' }}>or drag and drop here</span>
            </div>
            <div className="syllabus-import__icon-bg">
              <span className="material-symbols-outlined" style={{ fontSize: 120 }}>upload_file</span>
            </div>
          </div>
          <div className="syllabus-import__ai">
            <span className="material-symbols-outlined" style={{ fontSize: 28, color: 'var(--primary-fixed)', fontVariationSettings: "'FILL' 1" }}>
              auto_awesome
            </span>
            <div style={{ marginTop: 'auto' }}>
              <h4 className="text-h3" style={{ color: 'var(--on-primary-container)', marginBottom: 8 }}>AI Mapper</h4>
              <p style={{ fontSize: 12, color: 'rgba(161,118,154,0.8)', lineHeight: 1.6 }}>
                Our engine identifies cognitive domains and maps them to your university taxonomy.
              </p>
            </div>
          </div>
        </div>

        {/* Syllabus Paper */}
        <div className="paper syllabus-paper">
          {/* Header */}
          <div className="syllabus-paper__header">
            <div>
              <h1 className="text-h1" style={{ fontSize: 36, color: 'var(--sidebar-bg)', marginBottom: 8 }}>Course Syllabus</h1>
              <p className="text-mono-label" style={{ color: 'var(--on-surface-variant)', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
                CS102: Advanced Algorithms &amp; Complexity • Fall 2024
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p className="text-mono-marks" style={{ color: 'var(--primary)', marginBottom: 4 }}>Syllabus ID: 9921-X</p>
              <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', fontSize: 12 }}>Approved by Dept. Oct 2024</p>
            </div>
          </div>

          {/* Topics */}
          <div className="syllabus-paper__topics">
            {syllabusTopics.map((section) => (
              <div key={section.id} className="syllabus-section">
                <div className="section-header" style={{ justifyContent: 'space-between' }}>
                  <h3 className="section-header__title">{section.title}</h3>
                  <button className="syllabus-section__edit-btn">
                    <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--terracotta)' }}>edit</span>
                  </button>
                </div>

                <div className="syllabus-section__topics">
                  {section.topics.map((topic, i) => (
                    <div
                      key={topic.id}
                      className="syllabus-topic group"
                      style={{ borderTop: i > 0 ? '1px solid rgba(223,182,178,0.2)' : 'none', paddingTop: i > 0 ? 24 : 0 }}
                    >
                      <div className="syllabus-topic__header">
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
                            <h4 className="text-h3" style={{ fontSize: 18 }}>{topic.title}</h4>
                            <span
                              className="text-mono-label"
                              style={{
                                background: topic.bloomColor.bg,
                                color: topic.bloomColor.text,
                                padding: '2px 8px',
                                borderRadius: 'var(--radius-sm)',
                                fontSize: 10,
                                textTransform: 'uppercase',
                              }}
                            >
                              {topic.bloom}
                            </span>
                          </div>
                          <p className="text-body" style={{ color: 'var(--on-surface-variant)' }}>{topic.desc}</p>
                        </div>
                        <div className="syllabus-topic__actions">
                          <button className="syllabus-topic__action-btn">
                            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>drag_handle</span>
                          </button>
                          <button className="syllabus-topic__action-btn">
                            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>delete</span>
                          </button>
                        </div>
                      </div>
                      <div className="syllabus-topic__bar">
                        <div className="difficulty-track" style={{ flex: 1 }}>
                          <div
                            className="difficulty-fill animate-fill"
                            style={{ width: `${topic.difficulty}%`, background: topic.diffColor }}
                          />
                        </div>
                        <span className="text-mono-marks" style={{ fontSize: 10, color: 'var(--on-surface-variant)' }}>
                          Difficulty: {topic.diffLabel}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* Add Section Button */}
            <div style={{ paddingTop: 32, display: 'flex', justifyContent: 'center' }}>
              <button className="syllabus-add-section">
                <div className="syllabus-add-section__icon">
                  <span className="material-symbols-outlined" style={{ color: 'var(--terracotta)' }}>add</span>
                </div>
                <span className="text-mono-label" style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--on-surface-variant)' }}>
                  Insert New Section
                </span>
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="syllabus-paper__footer">
            <span className="text-mono-label" style={{ fontSize: 10, color: 'var(--on-surface-variant)' }}>PAPERGEN ACADEMIC PORTAL</span>
            <span className="text-mono-label" style={{ fontSize: 10, color: 'var(--on-surface-variant)' }}>PAGE 01 / 04</span>
          </div>
        </div>

        <div style={{ height: 96 }} />
      </div>
    </div>
  );
}
