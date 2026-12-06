import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameManager } from './game/GameManager.js';
import { AudioManager } from './game/AudioManager.js';
import { StorageManager } from './game/StorageManager.js';
import { MainMenu } from './components/MainMenu.jsx';
import { GameHUD } from './components/GameHUD.jsx';
import { MemeOverlay } from './components/MemeOverlay.jsx';
import { GameOverModal } from './components/GameOverModal.jsx';
import { PauseModal } from './components/PauseModal.jsx';
import { CharacterSelectModal } from './components/CharacterSelectModal.jsx';
import { MemeGalleryModal } from './components/MemeGalleryModal.jsx';
import { HowToPlayModal } from './components/HowToPlayModal.jsx';
import { SettingsModal } from './components/SettingsModal.jsx';

export default function App() {
  const canvasContainerRef = useRef(null);
  const gameRef = useRef(null);
  const audioRef = useRef(null);
  const toastTimerRef = useRef(null);

  const [saveData, setSaveData] = useState(() => StorageManager.load());
  const [screen, setScreen] = useState('menu'); // 'menu' | 'playing' | 'paused' | 'gameover'
  const [modal, setModal] = useState(null); // null | 'character' | 'memes' | 'howto' | 'settings'
  const [hud, setHud] = useState({
    score: 0,
    distance: 0,
    coins: 0,
    zone: 'Metro City',
    chaseProximity: 0.34,
    multiplier: 1
  });
  const [activePowerUps, setActivePowerUps] = useState([]);
  const [activeMeme, setActiveMeme] = useState(null);
  const [toast, setToast] = useState('');
  const [gameOverResult, setGameOverResult] = useState(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 2300);
  }, []);

  useEffect(() => {
    const audio = new AudioManager();
    audio.configure(saveData.settings);
    audioRef.current = audio;

    const manager = new GameManager(canvasContainerRef.current, audio, {
      onHudUpdate: (data) => setHud(data),
      onPowerUpUpdate: (list) => setActivePowerUps(list),
      onMemeChange: (payload) => setActiveMeme(payload),
      onToast: showToast,
      onGameOver: (res) => {
        setGameOverResult(res);
        setSaveData(StorageManager.load());
        setScreen('gameover');
      },
      onPauseRequested: () => {
        setScreen((prev) => {
          if (prev === 'playing') {
            manager.pause();
            return 'paused';
          }
          if (prev === 'paused') {
            manager.resume();
            return 'playing';
          }
          return prev;
        });
      }
    });

    gameRef.current = manager;

    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      manager.dispose();
      audio.dispose();
    };
  }, [showToast]);

  const handlePlay = () => {
    audioRef.current?.playClick();
    setModal(null);
    setGameOverResult(null);
    setScreen('playing');
    gameRef.current?.startRun();
  };

  const handlePause = () => {
    audioRef.current?.playClick();
    gameRef.current?.pause();
    setScreen('paused');
  };

  const handleResume = () => {
    audioRef.current?.playClick();
    setModal(null);
    gameRef.current?.resume();
    setScreen('playing');
  };

  const handleMainMenu = () => {
    audioRef.current?.playClick();
    setModal(null);
    setSaveData(StorageManager.load());
    gameRef.current?.returnToMenu();
    setScreen('menu');
  };

  const handleUpdateSettings = (partial) => {
    audioRef.current?.playClick();
    const updated = StorageManager.updateSettings(partial);
    setSaveData(updated);
    audioRef.current?.configure(updated.settings);
    if (partial.quality) {
      gameRef.current?.applyQuality(partial.quality);
    }
  };

  const handleSelectSkin = async (skinId) => {
    audioRef.current?.playClick();
    const updated = StorageManager.updateSettings({ selectedSkin: skinId });
    setSaveData(updated);
    await gameRef.current?.setSkin(skinId);
  };

  const handleResetProgress = () => {
    audioRef.current?.playClick();
    const fresh = StorageManager.reset();
    setSaveData(fresh);
    audioRef.current?.configure(fresh.settings);
    gameRef.current?.applyQuality(fresh.settings.quality);
    gameRef.current?.setSkin(fresh.settings.selectedSkin);
    showToast('Saved progress reset!');
  };

  const handleToggleMute = () => {
    handleUpdateSettings({ muted: !saveData.settings.muted });
  };

  return (
    <div className="app-root">
      <div ref={canvasContainerRef} className="game-canvas-container" />

      <div className="ui-layer">
        {screen === 'menu' && !modal && (
          <MainMenu
            saveData={saveData}
            onPlay={handlePlay}
            onOpenModal={(m) => {
              audioRef.current?.playClick();
              setModal(m);
            }}
          />
        )}

        {(screen === 'playing' || screen === 'paused') && (
          <>
            <GameHUD
              hud={hud}
              powerUps={activePowerUps}
              muted={saveData.settings.muted}
              onPause={handlePause}
              onToggleMute={handleToggleMute}
              onAction={(act) => gameRef.current?.performAction(act)}
              toast={toast}
            />
            <MemeOverlay activeMemePayload={activeMeme} />
          </>
        )}

        {screen === 'paused' && !modal && (
          <PauseModal
            onResume={handleResume}
            onRestart={handlePlay}
            onSettings={() => {
              audioRef.current?.playClick();
              setModal('settings');
            }}
            onMainMenu={handleMainMenu}
          />
        )}

        {screen === 'gameover' && gameOverResult && !modal && (
          <GameOverModal
            result={gameOverResult}
            onTryAgain={handlePlay}
            onMainMenu={handleMainMenu}
            onOpenMemes={() => {
              audioRef.current?.playClick();
              setModal('memes');
            }}
          />
        )}

        {modal === 'character' && (
          <CharacterSelectModal
            selectedSkin={saveData.settings.selectedSkin}
            onSelectSkin={handleSelectSkin}
            onClose={() => {
              audioRef.current?.playClick();
              setModal(null);
            }}
          />
        )}

        {modal === 'memes' && (
          <MemeGalleryModal
            seenMemes={saveData.seenMemes}
            onClose={() => {
              audioRef.current?.playClick();
              setModal(null);
            }}
          />
        )}

        {modal === 'howto' && (
          <HowToPlayModal
            onClose={() => {
              audioRef.current?.playClick();
              setModal(null);
            }}
          />
        )}

        {modal === 'settings' && (
          <SettingsModal
            settings={saveData.settings}
            onUpdateSettings={handleUpdateSettings}
            onResetProgress={handleResetProgress}
            onClose={() => {
              audioRef.current?.playClick();
              setModal(null);
            }}
          />
        )}
      </div>
    </div>
  );
}
