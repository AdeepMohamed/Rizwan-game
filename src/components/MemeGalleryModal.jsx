import React from 'react';
import { X } from 'lucide-react';
import { MEME_CARDS } from '../game/constants.js';

export function MemeGalleryModal({ seenMemes, onClose }) {
  const seenSet = new Set(seenMemes || []);

  return (
    <div className="screen-backdrop">
      <div className="panel-card" style={{ maxWidth: 820 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <h2 className="poster-title" style={{ fontSize: '2rem', color: '#ffb703' }}>
            MEME GALLERY ({seenSet.size}/{MEME_CARDS.length} TRIGGERED IN-RUN)
          </h2>
          <button className="hud-icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <p style={{ fontSize: '0.85rem', color: '#b8c0d4' }}>
          Real reference-photo comedy reactions! Trigger them during runs via near-misses, power-ups,
          street events, and zone escapes.
        </p>

        <div className="meme-gallery-grid">
          {MEME_CARDS.map((card) => {
            const seen = seenSet.has(card.id);
            return (
              <div key={card.id} className="gallery-card">
                <img
                  src={card.image}
                  alt={card.title}
                  style={{ objectPosition: card.imgPosition || 'center center' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontWeight: 800, fontSize: '0.82rem', color: '#ffb703' }}>
                    {card.title}
                  </span>
                  <span
                    style={{
                      fontSize: '0.66rem',
                      fontWeight: 800,
                      padding: '2px 7px',
                      borderRadius: 999,
                      background: seen ? 'rgba(46,196,182,0.2)' : 'rgba(255,255,255,0.08)',
                      color: seen ? '#2ec4b6' : '#94a3b8'
                    }}
                  >
                    {seen ? 'SEEN' : 'PREVIEW'}
                  </span>
                </div>
                <div
                  style={{
                    background: '#ffb703',
                    color: '#111',
                    fontWeight: 900,
                    fontSize: '0.76rem',
                    padding: '5px 8px',
                    borderRadius: 8
                  }}
                >
                  &ldquo;{card.caption}&rdquo;
                </div>
                <div style={{ fontSize: '0.74rem', color: '#cbd5e1' }}>{card.subtext}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
