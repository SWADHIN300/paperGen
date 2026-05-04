import { useState } from 'react';
import './TaxonomyPage.css';

const complexityWeights = [
  { id: 'easy', label: 'EASY RATIO', value: '30%', color: '#22c55e', width: '30%', desc: 'Foundational knowledge and basic recall.' },
  { id: 'medium', label: 'MEDIUM RATIO', value: '50%', color: '#f59e0b', width: '50%', desc: 'Application and intermediate analysis.' },
  { id: 'hard', label: 'HARD RATIO', value: '20%', color: '#dc2626', width: '20%', desc: 'Complex synthesis and critical evaluation.' },
];

const bloomLevels = [
  {
    id: 'remember',
    level: '01',
    name: 'Remember',
    desc: 'Recall facts and basic concepts: define, duplicate, list, memorize, repeat, state.',
    color: '#3b82f6',
    colorName: 'Primary Blue',
    hex: '#3B82F6',
    badgeBg: 'rgba(239, 246, 255, 1)',
    badgeText: '#1d4ed8',
    badgeBorder: '#bfdbfe',
  },
  {
    id: 'understand',
    level: '02',
    name: 'Understand',
    desc: 'Explain ideas or concepts: classify, describe, discuss, explain, identify, locate, report.',
    color: '#06b6d4',
    colorName: 'Calm Cyan',
    hex: '#06B6D4',
    badgeBg: 'rgba(236, 254, 255, 1)',
    badgeText: '#0e7490',
    badgeBorder: '#a5f3fc',
  },
  {
    id: 'apply',
    level: '03',
    name: 'Apply',
    desc: 'Use information in new situations: execute, implement, solve, use, demonstrate, interpret.',
    color: '#10b981',
    colorName: 'Growth Emerald',
    hex: '#10B981',
    badgeBg: 'rgba(236, 253, 245, 1)',
    badgeText: '#047857',
    badgeBorder: '#a7f3d0',
  },
  {
    id: 'analyze',
    level: '04',
    name: 'Analyze',
    desc: 'Draw connections among ideas: differentiate, organize, relate, compare, contrast, examine.',
    color: '#f59e0b',
    colorName: 'Logic Amber',
    hex: '#F59E0B',
    badgeBg: 'rgba(255, 251, 235, 1)',
    badgeText: '#b45309',
    badgeBorder: '#fde68a',
  },
  {
    id: 'evaluate',
    level: '05',
    name: 'Evaluate',
    desc: 'Justify a stand or decision: appraise, argue, defend, judge, select, support, value, critique.',
    color: '#f97316',
    colorName: 'Judgement Orange',
    hex: '#F97316',
    badgeBg: 'rgba(255, 247, 237, 1)',
    badgeText: '#c2410c',
    badgeBorder: '#fed7aa',
  },
  {
    id: 'create',
    level: '06',
    name: 'Create',
    desc: 'Produce new or original work: design, assemble, construct, conjecture, develop, formulate.',
    color: '#f43f5e',
    colorName: 'Genesis Rose',
    hex: '#F43F5E',
    badgeBg: 'rgba(255, 241, 242, 1)',
    badgeText: '#be123c',
    badgeBorder: '#fecdd3',
  },
];

export default function TaxonomyPage() {
  const [weights, setWeights] = useState(
    complexityWeights.reduce((acc, w) => ({ ...acc, [w.id]: w.value }), {})
  );

  return (
    <div className="taxonomy-page custom-scrollbar">
      <div className="taxonomy-content">
        {/* Paper Surface */}
        <div className="paper taxonomy-paper">
          {/* Top decorator */}
          <div className="taxonomy-paper__top-bar" />

          {/* Title */}
          <div className="taxonomy-paper__title-area">
            <h1 className="text-display-lg" style={{ color: 'var(--primary)', marginBottom: 8 }}>
              Taxonomy Configuration
            </h1>
            <p className="text-mono-label" style={{ color: 'var(--on-surface-variant)', textTransform: 'uppercase' }}>
              Global Assessment Framework • Version 2.4.0
            </p>
          </div>

          {/* Complexity Weights Section */}
          <section className="taxonomy-section">
            <div className="section-header">
              <h2 className="section-header__title" style={{ fontFamily: "'DM Serif Display', serif", fontSize: 24 }}>
                Complexity Weights
              </h2>
            </div>

            <div className="taxonomy-weights">
              {complexityWeights.map((w) => (
                <div key={w.id} className="taxonomy-weight">
                  <label className="text-mono-label" style={{ color: 'var(--primary)' }}>{w.label}</label>
                  <input
                    type="text"
                    className="taxonomy-input"
                    value={weights[w.id]}
                    onChange={(e) => setWeights((prev) => ({ ...prev, [w.id]: e.target.value }))}
                  />
                  <div className="difficulty-track" style={{ marginTop: 8 }}>
                    <div
                      className="difficulty-fill animate-fill"
                      style={{ width: w.width, background: w.color }}
                    />
                  </div>
                  <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', marginTop: 8 }}>{w.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Bloom's Cognition Levels Section */}
          <section className="taxonomy-section">
            <div className="section-header">
              <h2 className="section-header__title" style={{ fontFamily: "'DM Serif Display', serif", fontSize: 24 }}>
                Bloom's Cognition Levels
              </h2>
            </div>

            <div className="taxonomy-bloom-grid">
              {bloomLevels.map((level) => (
                <div key={level.id} className="bloom-card">
                  <div className="bloom-card__header">
                    <div
                      className="bloom-card__level-badge"
                      style={{
                        background: level.badgeBg,
                        color: level.badgeText,
                        border: `1px solid ${level.badgeBorder}`,
                      }}
                    >
                      Level {level.level}
                    </div>
                    <span className="material-symbols-outlined" style={{ color: 'var(--on-surface-variant)', cursor: 'pointer' }}>
                      edit
                    </span>
                  </div>
                  <h3 className="text-h3" style={{ color: 'var(--primary)', marginBottom: 8 }}>{level.name}</h3>
                  <p className="text-body-sm" style={{ color: 'var(--on-surface-variant)', marginBottom: 24 }}>{level.desc}</p>
                  <div className="bloom-card__color-indicator">
                    <span
                      className="bloom-card__color-dot"
                      style={{ background: level.color }}
                    />
                    <span className="text-mono-label" style={{ fontSize: 12 }}>
                      {level.colorName} • Hex {level.hex}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Bottom Decorator */}
          <div className="taxonomy-paper__bottom-deco">
            <div className="taxonomy-paper__bottom-bars">
              <div style={{ width: 48, height: 4, background: 'var(--primary)' }} />
              <div style={{ width: 16, height: 4, background: 'var(--primary)' }} />
            </div>
            <span className="text-mono-label" style={{ fontSize: 10 }}>
              INTERNAL USE ONLY • CONFIDENTIAL AI MAPPING
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="taxonomy-actions">
          <button className="btn-outline" style={{ padding: '12px 32px' }}>Discard Changes</button>
          <button className="btn-primary" style={{ padding: '12px 32px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
            Apply Taxonomy
          </button>
        </div>
      </div>
    </div>
  );
}
