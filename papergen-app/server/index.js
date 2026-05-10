import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

// Route imports
import coursesRouter from './routes/courses.js';
import syllabusRouter from './routes/syllabus.js';
import taxonomyRouter from './routes/taxonomy.js';
import papersRouter from './routes/papers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// ──────────────────────────────────────────────
// Middleware
// ──────────────────────────────────────────────
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'],
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));

// ──────────────────────────────────────────────
// API Routes
// ──────────────────────────────────────────────
app.use('/api/courses', coursesRouter);
app.use('/api/syllabus', syllabusRouter);
app.use('/api/taxonomy', taxonomyRouter);
app.use('/api/papers', papersRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ──────────────────────────────────────────────
// Serve production build (if exists)
// ──────────────────────────────────────────────
const distPath = path.join(__dirname, '..', 'dist');
app.use(express.static(distPath));
app.get('{*path}', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(distPath, 'index.html'));
  }
});

// ──────────────────────────────────────────────
// Start
// ──────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n  ╔═══════════════════════════════════════╗`);
  console.log(`  ║   PaperGen API Server                 ║`);
  console.log(`  ║   http://localhost:${PORT}               ║`);
  console.log(`  ║   ${process.env.GEMINI_API_KEY ? '✓ Gemini AI enabled' : '⚠ No GEMINI_API_KEY (template mode)'}${''.padEnd(process.env.GEMINI_API_KEY ? 14 : 6)}║`);
  console.log(`  ╚═══════════════════════════════════════╝\n`);
});

export default app;
