import React from 'react';
import { Play, RotateCcw, Settings, Home } from 'lucide-react';

export function PauseModal({ onResume, onRestart, onSettings, onMainMenu }) {
  return (
    <div className="screen-backdrop">
      <div className="panel-card" style={{ maxWidth: 390, textAlign: 'center' }}>
        <h2 className="poster-title" style={{ fontSize: '2.2rem', color: '#ffb703', marginBottom: 6 }}>
          GAME PAUSED
        </h2>
        <p style={{ color: '#b8c0d4', fontSize: '0.9rem', marginBottom: 18 }}>
          Catch your breath before the ex squad catches up!
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button className="btn btn-primary" onClick={onResume}>
            <Play size={18} fill="currentColor" /> RESUME
          </button>
          <button className="btn btn-secondary" onClick={onRestart}>
            <RotateCcw size={18} /> Restart Run
          </button>
          <button className="btn btn-secondary" onClick={onSettings}>
            <Settings size={18} /> Settings
          </button>
          <button className="btn btn-danger" onClick={onMainMenu}>
            <Home size={18} /> Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
