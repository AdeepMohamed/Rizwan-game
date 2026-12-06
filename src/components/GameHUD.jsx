import React from 'react';
import { Pause, Volume2, VolumeX } from 'lucide-react';

export function GameHUD({ hud, powerUps, muted, onPause, onToggleMute, toast }) {
  const dangerPct = Math.round((hud.chaseProximity || 0.34) * 100);
  const minimalMarketUi = hud.zone === 'Local Market';

  return (
    <div className="hud-root">
      {hud.isCinematic && (
        <>
          <div className="cinematic-bar-top" aria-hidden="true" />
          <div className="cinematic-bar-bottom" aria-hidden="true" />
        </>
      )}
      {hud.isBoosting && <div className="speed-lines-fx" aria-hidden="true" />}
      <div className="hud-top">
        <div className="hud-metrics">
          <div className="hud-pill">
            <span className="hud-pill-label">Score {hud.multiplier > 1 ? `(${hud.multiplier}x)` : ''}</span>
            <span className="hud-pill-val gold">{hud.score.toLocaleString()}</span>
          </div>
          <div className="hud-pill">
            <span className="hud-pill-label">Distance</span>
            <span className="hud-pill-val teal">{hud.distance}m</span>
          </div>
          <div className="hud-pill">
            <span className="hud-pill-label">Coins</span>
            <span className="hud-pill-val">{hud.coins}</span>
          </div>
          {!minimalMarketUi && <div className="hud-zone-banner">{hud.zone}</div>}
        </div>

        <div className="hud-controls">
          <button
            className="hud-icon-btn"
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            onClick={onToggleMute}
            title={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? <VolumeX size={19} /> : <Volume2 size={19} />}
          </button>
          <button
            className="hud-icon-btn"
            aria-label="Pause game"
            onClick={onPause}
            title="Pause (Esc)"
          >
            <Pause size={19} />
          </button>
        </div>
      </div>

      {toast && <div className="event-toast">{toast}</div>}

      <div className="hud-middle">
        <div className="hud-powerups">
          {powerUps.map((p) => (
            <div key={p.id} className="powerup-chip" style={{ borderColor: p.color }}>
              <span style={{ fontSize: '1.25rem' }}>{p.emoji}</span>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 800 }}>
                  <span>{p.name}</span>
                  <span>{p.remaining.toFixed(1)}s</span>
                </div>
                <div className="powerup-bar-track">
                  <div
                    className="powerup-bar-fill"
                    style={{ width: `${Math.round(p.progress * 100)}%`, background: p.color }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {!minimalMarketUi && (
        <div className="hud-bottom">
          <div className="chase-meter">
            <div className="chase-meter-header">
              <span>EX SQUAD PROXIMITY</span>
              <span>{dangerPct}%</span>
            </div>
            <div className="chase-meter-track">
              <div className="chase-meter-fill" style={{ width: `${dangerPct}%` }} />
            </div>
          </div>

          <div className="mobile-controls-hint">
            Swipe: ◀ ▶ Lane • ▲ Jump • ▼ Slide
          </div>
        </div>
      )}
    </div>
  );
}
