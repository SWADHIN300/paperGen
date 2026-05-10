import { Router } from 'express';
import db from '../db.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// GET /api/courses — List all courses
router.get('/', (req, res) => {
  try {
    const courses = db.prepare(`
      SELECT c.*, 
        (SELECT COUNT(*) FROM syllabus_topics WHERE course_id = c.id) as topic_count
      FROM courses c 
      ORDER BY c.updated_at DESC
    `).all();

    res.json(courses.map(c => ({
      ...c,
      updated: formatRelativeTime(c.updated_at),
      topicCount: c.topic_count
    })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/courses/:id — Get single course
router.get('/:id', (req, res) => {
  try {
    const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    res.json(course);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/courses — Create new course
router.post('/', (req, res) => {
  try {
    const { code, name, department } = req.body;
    if (!code || !name) return res.status(400).json({ error: 'Code and name are required' });

    const id = uuidv4().slice(0, 8);
    db.prepare(
      'INSERT INTO courses (id, code, name, department) VALUES (?, ?, ?, ?)'
    ).run(id, code, name, department || '');

    const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(id);
    res.status(201).json(course);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/courses/:id — Update a course
router.put('/:id', (req, res) => {
  try {
    const { code, name, department } = req.body;
    db.prepare(`
      UPDATE courses SET code = COALESCE(?, code), name = COALESCE(?, name), 
        department = COALESCE(?, department), updated_at = datetime('now')
      WHERE id = ?
    `).run(code, name, department, req.params.id);

    const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    res.json(course);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/courses/:id — Delete a course
router.delete('/:id', (req, res) => {
  try {
    const result = db.prepare('DELETE FROM courses WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Course not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

function formatRelativeTime(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr + 'Z');
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Updated today';
  if (diffDays === 1) return 'Updated yesterday';
  if (diffDays < 7) return `Updated ${diffDays} days ago`;
  if (diffDays < 30) return `Updated ${Math.floor(diffDays / 7)} weeks ago`;

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `Last edited ${months[date.getMonth()]} ${date.getDate()}`;
}

export default router;
