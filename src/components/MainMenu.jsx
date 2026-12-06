import React, { useEffect, useState } from 'react';
import { Play, Users, Image, HelpCircle, Settings, Flame, Trophy, MapPin, Coins } from 'lucide-react';
import { MEME_CARDS } from '../game/constants.js';

export function MainMenu({ saveData, onPlay, onOpenModal }) {
  const [spotIdx, setSpotIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSpotIdx((prev) => (prev + 1) % MEME_CARDS.length);
    }, 3000);
    return () => clearInterval(id);
  }, []);

  const spotlight = MEME_CARDS[spotIdx];

  return (
    <div className="screen-backdrop menu-backdrop">
      <div className="menu-shell">
        {/* Compact Mobile Live Meme Banner (shown on <=820px, hidden on desktop where right card shows) */}
        <div className="mobile-meme-banner">
          <div className="mobile-meme-avatar">
            <img
              src={spotlight.image}
              alt={spotlight.title}
              style={{ objectPosition: spotlight.imgPosition || 'center center' }}
            />
            <span className="live-dot" aria-hidden="true" />
          </div>
          <div className="mobile-meme-text">
            <div className="mobile-meme-tag">LIVE MEME CAM • {spotlight.title}</div>
            <div className="mobile-meme-quote">&ldquo;{spotlight.caption}&rdquo;</div>
          </div>
        </div>

        <div className="menu-hero">
          <div className="badge-pill">
            <Flame size={13} /> 3D Comedy Endless Runner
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
            Sprint across Metro City, Local Market &amp; Beach Road, dodge autos, buses &amp;
            surfboards, and outrun the angry ex-squad!
          </p>

          <div className="menu-stats-row">
            <div className="stat-chip">
              <div className="stat-chip-label">
                <Trophy size={11} /> Best
              </div>
              <div className="stat-chip-value">{saveData.bestScore.toLocaleString()}</div>
            </div>
            <div className="stat-chip">
              <div className="stat-chip-label">
                <MapPin size={11} /> Dist
              </div>
              <div className="stat-chip-value">{saveData.bestDistance}m</div>
            </div>
            <div className="stat-chip">
              <div className="stat-chip-label">
                <Coins size={11} /> Coins
              </div>
              <div className="stat-chip-value">{saveData.totalCoins}</div>
            </div>
          </div>

          <div className="menu-actions">
            <button className="btn btn-primary btn-play-full btn-shine" onClick={onPlay}>
              <Play size={22} fill="currentColor" /> PLAY NOW
            </button>
            <button className="btn btn-secondary" onClick={() => onOpenModal('character')}>
              <Users size={16} /> <span>Characters</span>
            </button>
            <button className="btn btn-secondary" onClick={() => onOpenModal('memes')}>
              <Image size={16} /> <span>Meme Gallery</span>
            </button>
            <button className="btn btn-secondary" onClick={() => onOpenModal('howto')}>
              <HelpCircle size={16} /> <span>How to Play</span>
            </button>
            <button className="btn btn-secondary" onClick={() => onOpenModal('settings')}>
              <Settings size={16} /> <span>Settings</span>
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
