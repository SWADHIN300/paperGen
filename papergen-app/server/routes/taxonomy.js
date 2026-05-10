import { Router } from 'express';
import db from '../db.js';

const router = Router();

// GET /api/taxonomy — Get taxonomy configuration
router.get('/', (req, res) => {
  try {
    let config = db.prepare('SELECT * FROM taxonomy_config WHERE id = 1').get();

    if (!config) {
      // Create default if missing
      db.prepare(`
        INSERT INTO taxonomy_config (id, easy_weight, medium_weight, hard_weight, bloom_levels)
        VALUES (1, 30, 50, 20, '[]')
      `).run();
      config = db.prepare('SELECT * FROM taxonomy_config WHERE id = 1').get();
    }

    res.json({
      easy_weight: config.easy_weight,
      medium_weight: config.medium_weight,
      hard_weight: config.hard_weight,
      bloom_levels: JSON.parse(config.bloom_levels || '[]'),
      updated_at: config.updated_at,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/taxonomy — Update taxonomy configuration
router.put('/', (req, res) => {
  try {
    const { easy_weight, medium_weight, hard_weight, bloom_levels } = req.body;

    db.prepare(`
      UPDATE taxonomy_config 
      SET easy_weight = COALESCE(?, easy_weight),
          medium_weight = COALESCE(?, medium_weight),
          hard_weight = COALESCE(?, hard_weight),
          bloom_levels = COALESCE(?, bloom_levels),
          updated_at = datetime('now')
      WHERE id = 1
    `).run(
      easy_weight,
      medium_weight,
      hard_weight,
      bloom_levels ? JSON.stringify(bloom_levels) : null
    );

    const config = db.prepare('SELECT * FROM taxonomy_config WHERE id = 1').get();
    res.json({
      easy_weight: config.easy_weight,
      medium_weight: config.medium_weight,
      hard_weight: config.hard_weight,
      bloom_levels: JSON.parse(config.bloom_levels || '[]'),
      updated_at: config.updated_at,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
