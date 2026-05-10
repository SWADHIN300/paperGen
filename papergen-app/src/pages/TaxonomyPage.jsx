import { useState, useEffect } from 'react';
import './TaxonomyPage.css';
import { fetchTaxonomy, updateTaxonomy } from '@/lib/api';

export default function TaxonomyPage() {
  const [weights, setWeights] = useState({ easy: '30%', medium: '50%', hard: '20%' });
  const [bloomLevels, setBloomLevels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [original, setOriginal] = useState(null);

  useEffect(() => {
    loadTaxonomy();
  }, []);

  const loadTaxonomy = async () => {
    try {
      const data = await fetchTaxonomy();
      const w = {
        easy: `${data.easy_weight}%`,
        medium: `${data.medium_weight}%`,
        hard: `${data.hard_weight}%`,
      };
      setWeights(w);
      setBloomLevels(data.bloom_levels || []);
      setOriginal({ weights: w, bloomLevels: data.bloom_levels || [] });
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleApply = async () => {
    setSaving(true);
    try {
      await updateTaxonomy({
        easy_weight: parseInt(weights.easy),
        medium_weight: parseInt(weights.medium),
        hard_weight: parseInt(weights.hard),
        bloom_levels: bloomLevels,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      setOriginal({ weights: { ...weights }, bloomLevels: [...bloomLevels] });
    } catch (e) { console.error(e); }
    setSaving(false);
  };

  const handleDiscard = () => {
    if (original) {
      setWeights(original.weights);
      setBloomLevels(original.bloomLevels);
    }
  };

  const complexityWeights = [
    { id: 'easy', label: 'EASY RATIO', value: weights.easy, color: '#22c55e', width: weights.easy, desc: 'Foundational knowledge and basic recall.' },
    { id: 'medium', label: 'MEDIUM RATIO', value: weights.medium, color: '#f59e0b', width: weights.medium, desc: 'Application and intermediate analysis.' },
    { id: 'hard', label: 'HARD RATIO', value: weights.hard, color: '#dc2626', width: weights.hard, desc: 'Complex synthesis and critical evaluation.' },
  ];

  if (loading) {
    return (
      <div className="taxonomy-page custom-scrollbar">
        <div className="taxonomy-content">
          <div className="paper taxonomy-paper" style={{ padding: 48 }}>
            {[...Array(4)].map((_, i) => <div key={i} className="shimmer" style={{ height: 60, marginBottom: 16, borderRadius: 4 }} />)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="taxonomy-page custom-scrollbar">
      <div className="taxonomy-content">
        <div className="paper taxonomy-paper">
          <div className="taxonomy-paper__top-bar" />

          <div className="taxonomy-paper__title-area">
            <h1 className="text-display-lg" style={{ color: 'var(--primary)', marginBottom: 8 }}>Taxonomy Configuration</h1>
            <p className="text-mono-label" style={{ color: 'var(--on-surface-variant)', textTransform: 'uppercase' }}>Global Assessment Framework • Version 2.4.0</p>
          </div>

          {/* Complexity Weights */}
          <section className="taxonomy-section">
            <div className="section-header">
              <h2 className="section-header__title" style={{ fontFamily: "'DM Serif Display', serif", fontSize: 24 }}>Complexity Weights</h2>
            </div>
            <div className="taxonomy-weights">
              {complexityWeights.map((w) => (
                <div key={w.id} className="taxonomy-weight">
                  <label className="text-mono-label" style={{ color: 'var(--primary)' }}>{w.label}</label>
                  <input type="text" className="taxonomy-input" value={weights[w.id]}
                    onChange={(e) => setWeights((prev) => ({ ...prev, [w.id]: e.target.value }))} />
                  <div className="difficulty-track" style={{ marginTop: 8 }}>
                    <div className="difficulty-fill animate-fill" style={{ width: w.width, background: w.color }} />
                  </div>
                  <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', marginTop: 8 }}>{w.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Bloom's Levels */}
          <section className="taxonomy-section">
            <div className="section-header">
              <h2 className="section-header__title" style={{ fontFamily: "'DM Serif Display', serif", fontSize: 24 }}>Bloom's Cognition Levels</h2>
            </div>
            <div className="taxonomy-bloom-grid">
              {bloomLevels.map((level) => (
                <div key={level.id} className="bloom-card">
                  <div className="bloom-card__header">
                    <div className="bloom-card__level-badge" style={{ background: level.badgeBg, color: level.badgeText, border: `1px solid ${level.badgeBorder}` }}>Level {level.level}</div>
                    <span className="material-symbols-outlined" style={{ color: 'var(--on-surface-variant)', cursor: 'pointer' }}>edit</span>
                  </div>
                  <h3 className="text-h3" style={{ color: 'var(--primary)', marginBottom: 8 }}>{level.name}</h3>
                  <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', marginBottom: 24 }}>{level.desc}</p>
                  <div className="bloom-card__color-indicator">
                    <span className="bloom-card__color-dot" style={{ background: level.color }} />
                    <span className="text-mono-label" style={{ fontSize: 12 }}>{level.colorName} • Hex {level.hex}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="taxonomy-paper__bottom-deco">
            <div className="taxonomy-paper__bottom-bars">
              <div style={{ width: 48, height: 4, background: 'var(--primary)' }} />
              <div style={{ width: 16, height: 4, background: 'var(--primary)' }} />
            </div>
            <span className="text-mono-label" style={{ fontSize: 10 }}>INTERNAL USE ONLY • CONFIDENTIAL AI MAPPING</span>
          </div>
        </div>

        <div className="taxonomy-actions">
          <button className="btn-outline" style={{ padding: '12px 32px' }} onClick={handleDiscard}>Discard Changes</button>
          <button className="btn-primary" style={{ padding: '12px 32px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', position: 'relative' }} onClick={handleApply} disabled={saving}>
            {saved ? '✓ Applied!' : saving ? 'Applying...' : 'Apply Taxonomy'}
          </button>
        </div>
      </div>
    </div>
  );
}
