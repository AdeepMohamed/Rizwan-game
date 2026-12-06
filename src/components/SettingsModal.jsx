import React from 'react';
import { X, Volume2, VolumeX, Trash2 } from 'lucide-react';

export function SettingsModal({ settings, onUpdateSettings, onResetProgress, onClose }) {
  return (
    <div className="screen-backdrop">
      <div className="panel-card" style={{ maxWidth: 460 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h2 className="poster-title" style={{ fontSize: '2rem', color: '#ffb703' }}>
            SETTINGS
          </h2>
          <button className="hud-icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="stat-chip">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontWeight: 800 }}>Sound Effects Volume</span>
              <span style={{ color: '#ffb703', fontWeight: 800 }}>
                {Math.round(settings.volume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.volume}
              onChange={(e) => onUpdateSettings({ volume: parseFloat(e.target.value) })}
              style={{ width: '100%', accentColor: '#ffb703' }}
            />
          </div>

          <div className="stat-chip" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 800 }}>Audio Mute</span>
            <button
              className="btn btn-secondary"
              onClick={() => onUpdateSettings({ muted: !settings.muted })}
            >
              {settings.muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              {settings.muted ? 'Muted' : 'Sound On'}
            </button>
          </div>

          <div className="stat-chip">
            <div style={{ fontWeight: 800, marginBottom: 8 }}>Graphics Quality (Mobile Optimizer)</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
              {[
                { id: 'auto', label: 'Auto' },
                { id: 'low', label: 'Mobile Saver' },
                { id: 'high', label: 'High' }
              ].map((q) => (
                <button
                  key={q.id}
                  className={`btn ${settings.quality === q.id ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ padding: '8px 10px', fontSize: '0.82rem' }}
                  onClick={() => onUpdateSettings({ quality: q.id })}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          <button className="btn btn-danger" onClick={onResetProgress}>
            <Trash2 size={16} /> Reset Saved Score &amp; Coins
          </button>
        </div>
      </div>
    </div>
  );
}
