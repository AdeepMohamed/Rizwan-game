import React from 'react';
import { Pause, Volume2, VolumeX, ArrowUp, ArrowDown } from 'lucide-react';

export function GameHUD({ hud, powerUps, muted, onPause, onToggleMute, onAction, toast }) {
  const dangerPct = Math.round((hud.chaseProximity || 0.34) * 100);
  const minimalMarketUi = hud.zone === 'Local Market';
  const hideClutter = minimalMarketUi || hud.isCinematic;
  const isDangerHigh = dangerPct >= 62;

  return (
    <div className="hud-root">
      {hud.isCinematic && (
        <>
          <div className="cinematic-bar-top" aria-hidden="true" />
          <div className="cinematic-bar-bottom" aria-hidden="true" />
        </>
      )}
      {hud.isBoosting && !hud.isCinematic && <div className="speed-lines-fx" aria-hidden="true" />}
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
          {!hideClutter && <div className="hud-zone-banner">{hud.zone}</div>}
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

      {/* Compact active power-up strip tucked neatly near top-left (never covers center road!) */}
      {!hud.isCinematic && powerUps.length > 0 && (
        <div className="hud-powerups">
          {powerUps.map((p) => (
            <div key={p.id} className="powerup-chip" style={{ borderColor: p.color }}>
              <span className="powerup-emoji">{p.emoji}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="powerup-chip-row">
                  <span className="powerup-chip-name">{p.name}</span>
                  <span className="powerup-chip-time">{p.remaining.toFixed(1)}s</span>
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
      )}

      {toast && <div className="event-toast">{toast}</div>}

      <div style={{ flex: 1 }} />

      {!hideClutter && (
        <div className="hud-bottom">
          <div className={`chase-meter ${isDangerHigh ? 'danger-pulse' : ''}`}>
            <div className="chase-meter-header">
              <span>{isDangerHigh ? '⚠️ EXES RIGHT BEHIND!' : 'EX SQUAD PROXIMITY'}</span>
              <span>{dangerPct}%</span>
            </div>
            <div className="chase-meter-track">
              <div className="chase-meter-fill" style={{ width: `${dangerPct}%` }} />
            </div>
          </div>

          <div className="mobile-thumb-pads">
            <button
              type="button"
              className="thumb-pad-btn jump"
              aria-label="Jump"
              onPointerDown={(e) => {
                e.stopPropagation();
                onAction?.('jump');
              }}
            >
              <ArrowUp size={20} strokeWidth={3} />
              <span>JUMP</span>
            </button>
            <button
              type="button"
              className="thumb-pad-btn slide"
              aria-label="Slide"
              onPointerDown={(e) => {
                e.stopPropagation();
                onAction?.('slide');
              }}
            >
              <ArrowDown size={20} strokeWidth={3} />
              <span>SLIDE</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
