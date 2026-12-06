import React, { useEffect, useState } from 'react';
import { Play, Users, Image, HelpCircle, Settings, Flame } from 'lucide-react';
import { MEME_CARDS } from '../game/constants.js';

export function MainMenu({ saveData, onPlay, onOpenModal }) {
  const [spotIdx, setSpotIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSpotIdx((prev) => (prev + 1) % MEME_CARDS.length);
    }, 3200);
    return () => clearInterval(id);
  }, []);

  const spotlight = MEME_CARDS[spotIdx];

  return (
    <div className="screen-backdrop">
      <div className="menu-shell">
        <div className="menu-hero">
          <div className="badge-pill">
            <Flame size={14} /> 3D Comedy Endless Runner
          </div>
          <h1 className="poster-title hero-heading">
            LOVE FAILURE:
            <br />
            THE GREAT ESCAPE
          </h1>
          <p className="hero-tagline">
            &ldquo;One love story. Zero success. Unlimited running.&rdquo;
          </p>
          <p className="hero-story">
            Sprint through lively South Indian streets, dodge autos, buses, flying slippers &amp;
            aunties, collect coins, and outrun a squad of fictional angry ex-girlfriends!
          </p>

          <div className="menu-stats-row">
            <div className="stat-chip">
              <div className="stat-chip-label">Best Score</div>
              <div className="stat-chip-value">{saveData.bestScore.toLocaleString()}</div>
            </div>
            <div className="stat-chip">
              <div className="stat-chip-label">Best Distance</div>
              <div className="stat-chip-value">{saveData.bestDistance}m</div>
            </div>
            <div className="stat-chip">
              <div className="stat-chip-label">Total Coins</div>
              <div className="stat-chip-value">{saveData.totalCoins}</div>
            </div>
          </div>

          <div className="menu-actions">
            <button className="btn btn-primary btn-play-full" onClick={onPlay}>
              <Play size={22} fill="currentColor" /> PLAY NOW
            </button>
            <button className="btn btn-secondary" onClick={() => onOpenModal('character')}>
              <Users size={18} /> Character Select
            </button>
            <button className="btn btn-secondary" onClick={() => onOpenModal('memes')}>
              <Image size={18} /> Meme Gallery
            </button>
            <button className="btn btn-secondary" onClick={() => onOpenModal('howto')}>
              <HelpCircle size={18} /> How to Play
            </button>
            <button className="btn btn-secondary" onClick={() => onOpenModal('settings')}>
              <Settings size={18} /> Settings
            </button>
          </div>
        </div>

        <div className="menu-meme-spotlight">
          <div
            className="poster-title"
            style={{ color: '#ffb703', fontSize: '1.35rem', marginBottom: 10 }}
          >
            LIVE MEME REACTION CAM
          </div>
          <div className="spotlight-photo-frame">
            <img
              src={spotlight.image}
              alt={spotlight.title}
              style={{ objectPosition: spotlight.imgPosition || 'center center' }}
            />
          </div>
          <div style={{ marginBottom: 8, fontWeight: 800, color: '#00d2ff', fontSize: '0.85rem' }}>
            {spotlight.title}
          </div>
          <div className="speech-bubble">&ldquo;{spotlight.caption}&rdquo;</div>
          <p style={{ marginTop: 14, fontSize: '0.76rem', color: '#94a3b8' }}>
            &ldquo;YOU CAN ESCAPE YOUR EX, BUT YOU CANNOT ESCAPE YOUR MEMES.&rdquo;
          </p>
        </div>
      </div>
    </div>
  );
}
