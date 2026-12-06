import React from 'react';
import { X } from 'lucide-react';
import { POWER_UPS } from '../game/constants.js';

export function HowToPlayModal({ onClose }) {
  return (
    <div className="screen-backdrop">
      <div className="panel-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <h2 className="poster-title" style={{ fontSize: '2rem', color: '#ffb703' }}>
            HOW TO PLAY
          </h2>
          <button className="hud-icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 12, marginBottom: 18 }}>
          <div className="stat-chip">
            <div style={{ fontWeight: 800, color: '#00d2ff', marginBottom: 6 }}>Desktop Controls</div>
            <ul style={{ listStyle: 'none', fontSize: '0.84rem', lineHeight: 1.7, color: '#e2e8f0' }}>
              <li><strong>A / Left Arrow</strong>: Switch Left Lane</li>
              <li><strong>D / Right Arrow</strong>: Switch Right Lane</li>
              <li><strong>Space / Up / W</strong>: Jump Over Barricades</li>
              <li><strong>S / Down Arrow</strong>: Slide Under Signboards</li>
              <li><strong>Escape</strong>: Pause / Resume</li>
            </ul>
          </div>

          <div className="stat-chip">
            <div style={{ fontWeight: 800, color: '#ffb703', marginBottom: 6 }}>Mobile Touch Controls</div>
            <ul style={{ listStyle: 'none', fontSize: '0.84rem', lineHeight: 1.7, color: '#e2e8f0' }}>
              <li><strong>Swipe Left / Right</strong>: Switch Lanes</li>
              <li><strong>Swipe Up</strong>: Jump</li>
              <li><strong>Swipe Down</strong>: Slide / Fast-Drop</li>
              <li><strong>Top-Right Icons</strong>: Mute &amp; Pause</li>
            </ul>
          </div>
        </div>

        <div style={{ fontWeight: 800, color: '#ffb703', marginBottom: 8 }}>Street Power-Ups</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
          {POWER_UPS.map((p) => (
            <div
              key={p.id}
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: `1px solid ${p.color}`,
                borderRadius: 12,
                padding: 10,
                fontSize: '0.8rem'
              }}
            >
              <div style={{ fontWeight: 800, marginBottom: 3 }}>
                {p.emoji} {p.name}
              </div>
              <div style={{ color: '#cbd5e1' }}>{p.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
