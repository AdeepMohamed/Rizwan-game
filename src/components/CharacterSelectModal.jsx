import React from 'react';
import { X, Check, Info } from 'lucide-react';
import { CHARACTER_SKINS } from '../game/constants.js';

export function CharacterSelectModal({ selectedSkin, onSelectSkin, onClose }) {
  return (
    <div className="screen-backdrop">
      <div className="panel-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 className="poster-title" style={{ fontSize: '2rem', color: '#ffb703' }}>
            CHARACTER SELECT
          </h2>
          <button className="hud-icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="meme-gallery-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))' }}>
          {CHARACTER_SKINS.map((skin) => {
            const active = skin.id === selectedSkin;
            return (
              <div
                key={skin.id}
                className="gallery-card"
                style={{
                  borderColor: active ? '#ffb703' : 'rgba(255,255,255,0.14)',
                  background: active ? 'rgba(255,183,3,0.12)' : 'rgba(255,255,255,0.04)'
                }}
              >
                <img src={skin.previewImg} alt={skin.name} style={{ objectPosition: 'center 25%' }} />
                <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>{skin.name}</div>
                <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{skin.subtitle}</div>
                <button
                  className={`btn ${active ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ width: '100%', padding: '9px 12px', fontSize: '0.85rem' }}
                  onClick={() => onSelectSkin(skin.id)}
                >
                  {active ? (
                    <>
                      <Check size={16} /> Selected
                    </>
                  ) : (
                    'Select Look'
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <div
          style={{
            marginTop: 18,
            padding: 12,
            borderRadius: 12,
            background: 'rgba(0, 210, 255, 0.08)',
            border: '1px solid rgba(0, 210, 255, 0.3)',
            display: 'flex',
            gap: 10,
            alignItems: 'flex-start',
            fontSize: '0.8rem',
            color: '#cbd5e1',
            lineHeight: 1.45
          }}
        >
          <Info size={18} style={{ color: '#00d2ff', flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Replaceable 3D Character Asset Info:</strong> In-game 3D runners use a custom
            procedural 3D model styled after the navy-blue shirt, silver chain, black glasses,
            wavy hair &amp; moustache reference photos.{' '}
            <code>CharacterLoader.js</code> also supports dropping a rigged <code>.glb</code> human
            likeness model at <code>/assets/models/hero.glb</code> without changing gameplay code.
          </div>
        </div>
      </div>
    </div>
  );
}
