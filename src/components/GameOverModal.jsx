import React from 'react';
import { RotateCcw, Home, Image } from 'lucide-react';
import { MEME_CARDS } from '../game/constants.js';

export function GameOverModal({ result, onTryAgain, onMainMenu, onOpenMemes }) {
  const caughtCard = MEME_CARDS.find((m) => m.id === 'caught_by_ex') || MEME_CARDS[0];

  return (
    <div className="screen-backdrop menu-backdrop">
      <div className="panel-card" style={{ maxWidth: 480, textAlign: 'center' }}>
        <div className="badge-pill" style={{ marginBottom: 6 }}>
          CAUGHT BY EX
        </div>
        <h2 className="poster-title" style={{ fontSize: '2.25rem', color: '#ffb703', marginBottom: 10 }}>
          GAME OVER DA MAPLA!
        </h2>

        <div className="spotlight-photo-frame gameover-photo" style={{ maxWidth: 165, marginBottom: 10 }}>
          <img
            src={caughtCard.image}
            alt={caughtCard.title}
            style={{ objectPosition: caughtCard.imgPosition }}
          />
        </div>

        <div className="speech-bubble" style={{ marginBottom: 14 }}>
          &ldquo;{caughtCard.dialogue}&rdquo;
        </div>

        <div className="gameover-stats-grid" style={{ marginBottom: 16 }}>
          <div className="stat-chip">
            <div className="stat-chip-label">Final Score</div>
            <div className="stat-chip-value">{result.score.toLocaleString()}</div>
          </div>
          <div className="stat-chip">
            <div className="stat-chip-label">Distance</div>
            <div className="stat-chip-value">{result.distance}m</div>
          </div>
          <div className="stat-chip">
            <div className="stat-chip-label">Coins</div>
            <div className="stat-chip-value">{result.coins}</div>
          </div>
          <div className="stat-chip">
            <div className="stat-chip-label">Best Score</div>
            <div className="stat-chip-value" style={{ color: '#00d2ff' }}>
              {result.bestScore.toLocaleString()}
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <button className="btn btn-primary btn-shine" style={{ gridColumn: '1 / -1' }} onClick={onTryAgain}>
            <RotateCcw size={18} /> TRY AGAIN
          </button>
          <button className="btn btn-secondary" onClick={onMainMenu}>
            <Home size={18} /> Main Menu
          </button>
          <button className="btn btn-secondary" onClick={onOpenMemes}>
            <Image size={18} /> Meme Gallery
          </button>
        </div>
      </div>
    </div>
  );
}
