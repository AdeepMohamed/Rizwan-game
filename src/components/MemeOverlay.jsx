import React from 'react';

export function MemeOverlay({ activeMemePayload }) {
  if (!activeMemePayload || !activeMemePayload.meme) return null;
  const { meme, exiting } = activeMemePayload;

  return (
    <div
      key={meme.triggerKey}
      className={`meme-sticker-anchor ${exiting ? 'exiting' : ''}`}
      aria-live="polite"
    >
      <div className="meme-card">
        <div className="meme-card-header">{meme.title}</div>
        <div className="meme-card-img-wrap">
          <img
            src={meme.image}
            alt={meme.title}
            style={{ objectPosition: meme.imgPosition || 'center center' }}
          />
        </div>
        <div className="meme-card-caption">&ldquo;{meme.caption}&rdquo;</div>
      </div>
    </div>
  );
}
