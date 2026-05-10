// ──────────────────────────────────────────────
// PaperGen API Client
// ──────────────────────────────────────────────

const API_BASE = '/api';

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const config = {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  const res = await fetch(url, config);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `API error: ${res.status}`);
  }
  return res.json();
}

// ── Courses ──────────────────────────────────
export const fetchCourses = () => request('/courses');
export const fetchCourse = (id) => request(`/courses/${id}`);
export const createCourse = (data) => request('/courses', { method: 'POST', body: data });
export const updateCourse = (id, data) => request(`/courses/${id}`, { method: 'PUT', body: data });
export const deleteCourse = (id) => request(`/courses/${id}`, { method: 'DELETE' });

// ── Syllabus ─────────────────────────────────
export const fetchSyllabus = (courseId) => request(`/syllabus/${courseId}`);
export const addSection = (courseId, data) => request(`/syllabus/${courseId}/sections`, { method: 'POST', body: data });
export const addTopic = (courseId, data) => request(`/syllabus/${courseId}/topics`, { method: 'POST', body: data });
export const updateTopic = (topicId, data) => request(`/syllabus/topics/${topicId}`, { method: 'PUT', body: data });
export const deleteTopic = (topicId) => request(`/syllabus/topics/${topicId}`, { method: 'DELETE' });
export const deleteSection = (sectionId) => request(`/syllabus/sections/${sectionId}`, { method: 'DELETE' });

// ── Taxonomy ─────────────────────────────────
export const fetchTaxonomy = () => request('/taxonomy');
export const updateTaxonomy = (data) => request('/taxonomy', { method: 'PUT', body: data });

// ── Papers ───────────────────────────────────
export const generatePaper = (config) => request('/papers/generate', { method: 'POST', body: config });
export const fetchPapers = () => request('/papers');
export const fetchPaper = (id) => request(`/papers/${id}`);
export const updatePaper = (id, data) => request(`/papers/${id}`, { method: 'PUT', body: data });
export const deletePaper = (id) => request(`/papers/${id}`, { method: 'DELETE' });
