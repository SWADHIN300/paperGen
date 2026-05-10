import { useState, useEffect } from 'react';
import './SyllabusPage.css';
import { fetchCourses, createCourse, fetchSyllabus, addSection, addTopic, deleteTopic, deleteSection } from '@/lib/api';

export default function SyllabusPage() {
  const [courses, setCourses] = useState([]);
  const [activeCourse, setActiveCourse] = useState(null);
  const [syllabusTopics, setSyllabusTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewCourse, setShowNewCourse] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [showAddSection, setShowAddSection] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [addingTopicTo, setAddingTopicTo] = useState(null);
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newTopicDesc, setNewTopicDesc] = useState('');
  const [newTopicBloom, setNewTopicBloom] = useState('Understand');

  // Load courses on mount
  useEffect(() => {
    loadCourses();
  }, []);

  // Load syllabus when course changes
  useEffect(() => {
    if (activeCourse) loadSyllabus(activeCourse);
  }, [activeCourse]);

  const loadCourses = async () => {
    try {
      const data = await fetchCourses();
      setCourses(data);
      if (data.length > 0 && !activeCourse) setActiveCourse(data[0].id);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const loadSyllabus = async (courseId) => {
    try {
      const data = await fetchSyllabus(courseId);
      setSyllabusTopics(data);
    } catch (e) { console.error(e); }
  };

  const handleCreateCourse = async () => {
    if (!newCode || !newName) return;
    try {
      const course = await createCourse({ code: newCode, name: newName, department: '' });
      setCourses(prev => [course, ...prev]);
      setActiveCourse(course.id);
      setShowNewCourse(false);
      setNewCode(''); setNewName('');
    } catch (e) { console.error(e); }
  };

  const handleAddSection = async () => {
    if (!newSectionTitle || !activeCourse) return;
    try {
      const section = await addSection(activeCourse, { title: newSectionTitle });
      setSyllabusTopics(prev => [...prev, section]);
      setShowAddSection(false);
      setNewSectionTitle('');
    } catch (e) { console.error(e); }
  };

  const handleAddTopic = async (sectionId) => {
    if (!newTopicTitle || !activeCourse) return;
    try {
      await addTopic(activeCourse, {
        section_id: sectionId, title: newTopicTitle,
        description: newTopicDesc, bloom_level: newTopicBloom,
        difficulty: 50, diff_label: 'Intermediate'
      });
      await loadSyllabus(activeCourse);
      setAddingTopicTo(null);
      setNewTopicTitle(''); setNewTopicDesc(''); setNewTopicBloom('Understand');
    } catch (e) { console.error(e); }
  };

  const handleDeleteTopic = async (topicId) => {
    try {
      await deleteTopic(topicId);
      await loadSyllabus(activeCourse);
    } catch (e) { console.error(e); }
  };

  const handleDeleteSection = async (sectionId) => {
    try {
      await deleteSection(sectionId);
      await loadSyllabus(activeCourse);
    } catch (e) { console.error(e); }
  };

  const activeCourseData = courses.find(c => c.id === activeCourse);

  return (
    <div className="syllabus-page">
      {/* Left Panel: Course List */}
      <div className="syllabus-courses">
        <div className="syllabus-courses__header">
          <h3 className="text-h3" style={{ color: 'var(--sidebar-bg)' }}>Active Courses</h3>
          <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)' }}>Manage your curriculum</p>
        </div>

        <div className="syllabus-courses__list custom-scrollbar">
          {loading ? (
            <div style={{ padding: 16 }}>{[...Array(3)].map((_, i) => <div key={i} className="shimmer" style={{ height: 72, marginBottom: 8, borderRadius: 4 }} />)}</div>
          ) : courses.map((c) => (
            <div key={c.id} className={`course-card ${activeCourse === c.id ? 'course-card--active' : ''}`} onClick={() => setActiveCourse(c.id)}>
              <div className="course-card__top">
                <span className="course-card__code text-mono-label" style={{ background: activeCourse === c.id ? 'var(--primary-fixed)' : 'var(--surface-variant)', color: activeCourse === c.id ? 'var(--on-primary-container)' : 'var(--on-surface-variant)' }}>{c.code}</span>
                {activeCourse === c.id && <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--terracotta)' }}>more_vert</span>}
              </div>
              <h4 className="course-card__name text-h3" style={{ fontSize: 16 }}>{c.name}</h4>
              <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', fontSize: 12 }}>{c.updated || 'Recently updated'}</p>
            </div>
          ))}
        </div>

        {/* New Course Form */}
        {showNewCourse && (
          <div style={{ padding: '12px 16px', borderTop: '1px solid var(--outline-variant)' }}>
            <input style={{ width: '100%', marginBottom: 8, padding: '6px 10px', border: '1px solid var(--outline-variant)', borderRadius: 4, fontFamily: "'DM Mono', monospace", fontSize: 12 }} placeholder="Course code (e.g., CS301)" value={newCode} onChange={e => setNewCode(e.target.value)} />
            <input style={{ width: '100%', marginBottom: 8, padding: '6px 10px', border: '1px solid var(--outline-variant)', borderRadius: 4, fontFamily: "'DM Sans', sans-serif", fontSize: 13 }} placeholder="Course name" value={newName} onChange={e => setNewName(e.target.value)} />
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn-primary" style={{ flex: 1, padding: '6px 12px', fontSize: 11 }} onClick={handleCreateCourse}>Create</button>
              <button className="btn-outline" style={{ padding: '6px 12px', fontSize: 11 }} onClick={() => setShowNewCourse(false)}>Cancel</button>
            </div>
          </div>
        )}

        <div className="syllabus-courses__add">
          <button className="syllabus-courses__add-btn" onClick={() => setShowNewCourse(true)}>
            <span className="material-symbols-outlined">add</span> New Course
          </button>
        </div>
      </div>

      {/* Right Panel: Syllabus Editor */}
      <div className="syllabus-editor custom-scrollbar">
        <div className="syllabus-import">
          <div className="syllabus-import__main">
            <h2 className="text-h2" style={{ color: 'var(--sidebar-bg)', marginBottom: 16 }}>Import Syllabus</h2>
            <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', marginBottom: 24 }}>Upload your existing document (PDF, DOCX) and our AI will automatically structure the topics, Bloom's levels, and metadata.</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <button className="btn-primary">Upload File</button>
              <span className="text-body-sm" style={{ color: 'var(--outline)' }}>or drag and drop here</span>
            </div>
            <div className="syllabus-import__icon-bg"><span className="material-symbols-outlined" style={{ fontSize: 120 }}>upload_file</span></div>
          </div>
          <div className="syllabus-import__ai">
            <span className="material-symbols-outlined" style={{ fontSize: 28, color: 'var(--primary-fixed)', fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
            <div style={{ marginTop: 'auto' }}>
              <h4 className="text-h3" style={{ color: 'var(--on-primary-container)', marginBottom: 8 }}>AI Mapper</h4>
              <p style={{ fontSize: 12, color: 'rgba(161,118,154,0.8)', lineHeight: 1.6 }}>Our engine identifies cognitive domains and maps them to your university taxonomy.</p>
            </div>
          </div>
        </div>

        {/* Syllabus Paper */}
        <div className="paper syllabus-paper">
          <div className="syllabus-paper__header">
            <div>
              <h1 className="text-h1" style={{ fontSize: 36, color: 'var(--sidebar-bg)', marginBottom: 8 }}>Course Syllabus</h1>
              <p className="text-mono-label" style={{ color: 'var(--on-surface-variant)', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
                {activeCourseData ? `${activeCourseData.code}: ${activeCourseData.name}` : 'Select a course'} • Fall 2024
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p className="text-mono-marks" style={{ color: 'var(--primary)', marginBottom: 4 }}>Syllabus ID: {activeCourse?.slice(0, 4) || '----'}-X</p>
              <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', fontSize: 12 }}>Topics: {syllabusTopics.reduce((s, sec) => s + (sec.topics?.length || 0), 0)}</p>
            </div>
          </div>

          <div className="syllabus-paper__topics">
            {syllabusTopics.map((section) => (
              <div key={section.id} className="syllabus-section">
                <div className="section-header" style={{ justifyContent: 'space-between' }}>
                  <h3 className="section-header__title">{section.title}</h3>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button className="syllabus-section__edit-btn" onClick={() => setAddingTopicTo(addingTopicTo === section.id ? null : section.id)}>
                      <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--terracotta)' }}>add</span>
                    </button>
                    <button className="syllabus-section__edit-btn" onClick={() => handleDeleteSection(section.id)}>
                      <span className="material-symbols-outlined" style={{ fontSize: 18, color: '#ef4444' }}>delete</span>
                    </button>
                  </div>
                </div>

                {/* Add Topic Form */}
                {addingTopicTo === section.id && (
                  <div style={{ padding: '12px 16px', marginBottom: 16, background: 'var(--surface-container-low)', borderRadius: 4, border: '1px dashed var(--terracotta)' }}>
                    <input style={{ width: '100%', marginBottom: 8, padding: '6px 10px', border: '1px solid var(--outline-variant)', borderRadius: 4, fontSize: 13 }} placeholder="Topic title" value={newTopicTitle} onChange={e => setNewTopicTitle(e.target.value)} />
                    <textarea style={{ width: '100%', marginBottom: 8, padding: '6px 10px', border: '1px solid var(--outline-variant)', borderRadius: 4, fontSize: 13, resize: 'vertical', minHeight: 48 }} placeholder="Description" value={newTopicDesc} onChange={e => setNewTopicDesc(e.target.value)} />
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <select style={{ padding: '4px 8px', fontSize: 12, border: '1px solid var(--outline-variant)', borderRadius: 4 }} value={newTopicBloom} onChange={e => setNewTopicBloom(e.target.value)}>
                        {['Remember','Understand','Apply','Analyze','Evaluate','Create'].map(b => <option key={b}>{b}</option>)}
                      </select>
                      <button className="btn-primary" style={{ padding: '4px 16px', fontSize: 11 }} onClick={() => handleAddTopic(section.id)}>Add</button>
                      <button className="btn-outline" style={{ padding: '4px 12px', fontSize: 11 }} onClick={() => setAddingTopicTo(null)}>Cancel</button>
                    </div>
                  </div>
                )}

                <div className="syllabus-section__topics">
                  {(section.topics || []).map((topic, i) => (
                    <div key={topic.id} className="syllabus-topic group" style={{ borderTop: i > 0 ? '1px solid rgba(223,182,178,0.2)' : 'none', paddingTop: i > 0 ? 24 : 0 }}>
                      <div className="syllabus-topic__header">
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
                            <h4 className="text-h3" style={{ fontSize: 18 }}>{topic.title}</h4>
                            <span className="text-mono-label" style={{ background: topic.bloomColor?.bg || '#dcfce7', color: topic.bloomColor?.text || '#166534', padding: '2px 8px', borderRadius: 'var(--radius-sm)', fontSize: 10, textTransform: 'uppercase' }}>{topic.bloom_level}</span>
                          </div>
                          <p className="text-body" style={{ color: 'var(--on-surface-variant)' }}>{topic.description}</p>
                        </div>
                        <div className="syllabus-topic__actions">
                          <button className="syllabus-topic__action-btn"><span className="material-symbols-outlined" style={{ fontSize: 14 }}>drag_handle</span></button>
                          <button className="syllabus-topic__action-btn" onClick={() => handleDeleteTopic(topic.id)}><span className="material-symbols-outlined" style={{ fontSize: 14 }}>delete</span></button>
                        </div>
                      </div>
                      <div className="syllabus-topic__bar">
                        <div className="difficulty-track" style={{ flex: 1 }}>
                          <div className="difficulty-fill animate-fill" style={{ width: `${topic.difficulty}%`, background: topic.diffColor || '#f59e0b' }} />
                        </div>
                        <span className="text-mono-marks" style={{ fontSize: 10, color: 'var(--on-surface-variant)' }}>Difficulty: {topic.diff_label}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* Add Section Button */}
            <div style={{ paddingTop: 32, display: 'flex', justifyContent: 'center', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              {showAddSection ? (
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input style={{ padding: '6px 12px', border: '1px solid var(--outline-variant)', borderRadius: 4, fontSize: 13 }} placeholder="e.g., 3.0 Graph Algorithms" value={newSectionTitle} onChange={e => setNewSectionTitle(e.target.value)} />
                  <button className="btn-primary" style={{ padding: '6px 16px', fontSize: 11 }} onClick={handleAddSection}>Add</button>
                  <button className="btn-outline" style={{ padding: '6px 12px', fontSize: 11 }} onClick={() => setShowAddSection(false)}>Cancel</button>
                </div>
              ) : (
                <button className="syllabus-add-section" onClick={() => setShowAddSection(true)}>
                  <div className="syllabus-add-section__icon"><span className="material-symbols-outlined" style={{ color: 'var(--terracotta)' }}>add</span></div>
                  <span className="text-mono-label" style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--on-surface-variant)' }}>Insert New Section</span>
                </button>
              )}
            </div>
          </div>

          <div className="syllabus-paper__footer">
            <span className="text-mono-label" style={{ fontSize: 10, color: 'var(--on-surface-variant)' }}>PAPERGEN ACADEMIC PORTAL</span>
            <span className="text-mono-label" style={{ fontSize: 10, color: 'var(--on-surface-variant)' }}>PAGE 01 / {Math.ceil(syllabusTopics.length / 3) || 1}</span>
          </div>
        </div>
        <div style={{ height: 96 }} />
      </div>
    </div>
  );
}
