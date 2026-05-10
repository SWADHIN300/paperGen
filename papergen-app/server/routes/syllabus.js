import { Router } from 'express';
import db from '../db.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

const BLOOM_COLORS = {
  'Remember':   { bg: '#d5e5f0', text: '#3a4952' },
  'Understand': { bg: '#d7bafe', text: '#5f4782' },
  'Apply':      { bg: '#ffd7f5', text: '#5f3a5a' },
  'Analyze':    { bg: '#fef3c7', text: '#92400e' },
  'Evaluate':   { bg: '#fee2e2', text: '#991b1b' },
  'Create':     { bg: '#fce7f3', text: '#9d174d' },
};

const DIFF_COLORS = {
  'Basic':        '#22c55e',
  'Intermediate': '#f59e0b',
  'Advanced':     '#ef4444',
};

// GET /api/syllabus/:courseId — Get full syllabus for a course
router.get('/:courseId', (req, res) => {
  try {
    const sections = db.prepare(
      'SELECT * FROM syllabus_sections WHERE course_id = ? ORDER BY sort_order'
    ).all(req.params.courseId);

    const topics = db.prepare(
      'SELECT * FROM syllabus_topics WHERE course_id = ? ORDER BY sort_order'
    ).all(req.params.courseId);

    const result = sections.map(section => ({
      ...section,
      topics: topics
        .filter(t => t.section_id === section.id)
        .map(t => ({
          ...t,
          bloomColor: BLOOM_COLORS[t.bloom_level] || BLOOM_COLORS['Remember'],
          diffColor: DIFF_COLORS[t.diff_label] || DIFF_COLORS['Intermediate'],
        }))
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/syllabus/:courseId/sections — Add a new section
router.post('/:courseId/sections', (req, res) => {
  try {
    const { title } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required' });

    const maxOrder = db.prepare(
      'SELECT MAX(sort_order) as m FROM syllabus_sections WHERE course_id = ?'
    ).get(req.params.courseId);

    const id = 's' + uuidv4().slice(0, 6);
    db.prepare(
      'INSERT INTO syllabus_sections (id, course_id, title, sort_order) VALUES (?, ?, ?, ?)'
    ).run(id, req.params.courseId, title, (maxOrder?.m ?? -1) + 1);

    // Update course timestamp
    db.prepare("UPDATE courses SET updated_at = datetime('now') WHERE id = ?").run(req.params.courseId);

    const section = db.prepare('SELECT * FROM syllabus_sections WHERE id = ?').get(id);
    res.status(201).json({ ...section, topics: [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/syllabus/:courseId/topics — Add a topic to a section
router.post('/:courseId/topics', (req, res) => {
  try {
    const { section_id, title, description, bloom_level, difficulty, diff_label } = req.body;
    if (!section_id || !title) return res.status(400).json({ error: 'section_id and title are required' });

    const maxOrder = db.prepare(
      'SELECT MAX(sort_order) as m FROM syllabus_topics WHERE section_id = ?'
    ).get(section_id);

    const id = 't' + uuidv4().slice(0, 6);
    db.prepare(`
      INSERT INTO syllabus_topics (id, section_id, course_id, title, description, bloom_level, difficulty, diff_label, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, section_id, req.params.courseId, title, description || '', bloom_level || 'Remember', difficulty || 50, diff_label || 'Intermediate', (maxOrder?.m ?? -1) + 1);

    db.prepare("UPDATE courses SET updated_at = datetime('now') WHERE id = ?").run(req.params.courseId);

    const topic = db.prepare('SELECT * FROM syllabus_topics WHERE id = ?').get(id);
    res.status(201).json({
      ...topic,
      bloomColor: BLOOM_COLORS[topic.bloom_level] || BLOOM_COLORS['Remember'],
      diffColor: DIFF_COLORS[topic.diff_label] || DIFF_COLORS['Intermediate'],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/syllabus/topics/:id — Update a topic
router.put('/topics/:id', (req, res) => {
  try {
    const { title, description, bloom_level, difficulty, diff_label } = req.body;
    db.prepare(`
      UPDATE syllabus_topics 
      SET title = COALESCE(?, title), description = COALESCE(?, description),
          bloom_level = COALESCE(?, bloom_level), difficulty = COALESCE(?, difficulty),
          diff_label = COALESCE(?, diff_label)
      WHERE id = ?
    `).run(title, description, bloom_level, difficulty, diff_label, req.params.id);

    const topic = db.prepare('SELECT * FROM syllabus_topics WHERE id = ?').get(req.params.id);
    if (!topic) return res.status(404).json({ error: 'Topic not found' });

    // Update course timestamp
    db.prepare("UPDATE courses SET updated_at = datetime('now') WHERE id = ?").run(topic.course_id);

    res.json({
      ...topic,
      bloomColor: BLOOM_COLORS[topic.bloom_level] || BLOOM_COLORS['Remember'],
      diffColor: DIFF_COLORS[topic.diff_label] || DIFF_COLORS['Intermediate'],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/syllabus/topics/:id — Delete a topic
router.delete('/topics/:id', (req, res) => {
  try {
    const topic = db.prepare('SELECT * FROM syllabus_topics WHERE id = ?').get(req.params.id);
    if (!topic) return res.status(404).json({ error: 'Topic not found' });

    db.prepare('DELETE FROM syllabus_topics WHERE id = ?').run(req.params.id);
    db.prepare("UPDATE courses SET updated_at = datetime('now') WHERE id = ?").run(topic.course_id);

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/syllabus/sections/:id — Delete a section and its topics
router.delete('/sections/:id', (req, res) => {
  try {
    const section = db.prepare('SELECT * FROM syllabus_sections WHERE id = ?').get(req.params.id);
    if (!section) return res.status(404).json({ error: 'Section not found' });

    db.prepare('DELETE FROM syllabus_topics WHERE section_id = ?').run(req.params.id);
    db.prepare('DELETE FROM syllabus_sections WHERE id = ?').run(req.params.id);
    db.prepare("UPDATE courses SET updated_at = datetime('now') WHERE id = ?").run(section.course_id);

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
