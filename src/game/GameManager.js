import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { PHYSICS, ZONES } from './constants.js';
import { PlayerController } from './PlayerController.js';
import { EnvironmentGenerator } from './EnvironmentGenerator.js';
import { ObstacleSpawner } from './ObstacleSpawner.js';
import { EnemyController } from './EnemyController.js';
import { CollisionSystem } from './CollisionSystem.js';
import { CameraController } from './CameraController.js';
import { ScoreManager } from './ScoreManager.js';
import { PowerUpSystem } from './PowerUpSystem.js';
import { MemeSystem } from './MemeSystem.js';
import { StorageManager } from './StorageManager.js';
import { ProceduralTextures } from './ProceduralTextures.js';
import { ParticleSystem } from './ParticleSystem.js';
import { SpeedLines3D } from './SpeedLines3D.js';

export class GameManager {
  constructor(container, audioManager, callbacks) {
    this.container = container;
    this.audio = audioManager;
    this.cb = callbacks; // { onHudUpdate, onPowerUpUpdate, onMemeChange, onToast, onGameOver, onPauseRequested }

    this.state = 'menu'; // 'menu' | 'intro' | 'playing' | 'paused' | 'gameover'
    this.speed = PHYSICS.baseSpeed;
    this.introTimer = 0;
    this.introDuration = 4.2; // Slower dramatic broom-chase intro scene
    this.introCalloutTimer = null;
    this.gameOverModalTimer = null;
    this.rafId = null;
    this.lastTime = 0;
    this.hudAccumulator = 0;

    this.touchStart = null;
    this.laneSwipeUsed = false;
    this.vertSwipeUsed = false;

    this._initThree();
    this._initSystems();
    this._bindEvents();
    this._startLoop();
  }

  _initThree() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(ZONES[0].skyColor);
    this.scene.fog = new THREE.Fog(ZONES[0].fogColor, 82, 168);

    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(58, w / h, 0.1, 140);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true, // Keep crisp edges on both mobile & desktop
      powerPreference: 'high-performance'
    });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // Clean balanced sky/sun lighting (no stray low-angle light creating road glare hotspots)
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x334155, 1.08);
    this.scene.add(hemi);

    this.dirLight = new THREE.DirectionalLight(0xfff5d6, 1.28);
    this.dirLight.position.set(8, 18, 10);
    this.dirLight.shadow.mapSize.set(512, 512);
    this.dirLight.shadow.camera.near = 1;
    this.dirLight.shadow.camera.far = 45;
    this.dirLight.shadow.camera.left = -12;
    this.dirLight.shadow.camera.right = 12;
    this.dirLight.shadow.camera.top = 15;
    this.dirLight.shadow.camera.bottom = -15;
    this.scene.add(this.dirLight);

    // Post-processing UnrealBloom composer (auto-bypassed in low/mobile-saver mode)
    this.useBloom = true;
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.34, 0.42, 0.85);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());
  }

  _initSystems() {
    const maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy?.() || 4);
    this.textures = ProceduralTextures.createAll(maxAniso);

    // Generate lightweight PBR reflection environment map for real chrome skyscrapers & metallic surfaces
    if (this.textures.cityEnvEquirect) {
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      pmrem.compileEquirectangularShader();
      this.envRT = pmrem.fromEquirectangular(this.textures.cityEnvEquirect);
      this.scene.environment = this.envRT.texture;
      pmrem.dispose();
    }

    this.particles = new ParticleSystem(this.scene);
    this.speedLines = new SpeedLines3D(this.scene);
    this.cameraCtrl = new CameraController(this.camera);
    this.env = new EnvironmentGenerator(this.scene, this.textures);
    this.player = new PlayerController(this.scene, this.textures);
    this.spawner = new ObstacleSpawner(this.scene, this.textures);
    this.enemies = new EnemyController(this.scene, this.textures);
    this.scoreMgr = new ScoreManager();
    this.powerUps = new PowerUpSystem((list) => this.cb.onPowerUpUpdate?.(list));
    this.memes = new MemeSystem((payload) => this.cb.onMemeChange?.(payload));

    const save = StorageManager.load();
    this.applyQuality(save.settings.quality);
    this.player.setSkin(save.settings.selectedSkin);
    this.cameraCtrl.reset();
    this.enemies.reset();
  }

  _isMobileViewport() {
    return window.innerWidth <= 820 || 'ontouchstart' in window;
  }

  applyQuality(qualityMode = 'auto') {
    const mobile = this._isMobileViewport();
    // Auto now renders sharp Retina/HD clarity (up to 2x DPR, shadows & bloom enabled) on mobile too;
    // users on older devices can still pick 'low' (Mobile Saver) in Settings.
    const dprCap = mobile ? 2.0 : 2.0;

    if (qualityMode === 'low') {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
      this.renderer.shadowMap.enabled = false;
      this.dirLight.castShadow = false;
      this.useBloom = false;
    } else {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
      this.renderer.shadowMap.enabled = true;
      this.dirLight.castShadow = true;
      this.useBloom = true;
    }
    this.composer?.setPixelRatio(this.renderer.getPixelRatio());
  }

  async setSkin(skinId) {
    await this.player.setSkin(skinId);
  }

  startRun() {
    if (this.gameOverModalTimer) {
      clearTimeout(this.gameOverModalTimer);
      this.gameOverModalTimer = null;
    }
    if (this.introCalloutTimer) {
      clearTimeout(this.introCalloutTimer);
      this.introCalloutTimer = null;
    }
    this.audio.unlock();
    this.state = 'intro';
    this.introTimer = 0;
    this.speed = PHYSICS.baseSpeed;
    this.scoreMgr.reset();
    this.powerUps.reset();
    this.memes.reset();
    this.player.reset();
    this.spawner.reset();
    this.env.reset();
    this.enemies.reset();
    this.particles.reset();
    this.cameraCtrl.reset();

    this.cb.onToast?.('EX SQUAD: "RIZWAN! HEY RIZWAN!"');
    this.memes.trigger('panic_mode', { force: true, durationMs: 3600 });

    let replyFired = false;
    const triggerRizwanAudio = () => {
      if (replyFired) return;
      replyFired = true;
      if (this.introCalloutTimer) {
        clearTimeout(this.introCalloutTimer);
        this.introCalloutTimer = null;
      }
      if (this.state === 'intro' || this.state === 'playing') {
        this.audio.playRizwanReply(4.2);
      }
    };

    // Girls call "Rizwan! Hey Rizwan!", then immediately trigger Rizwan's loud audio clip!
    this.audio.playIntroCallout('Rizwan! Hey Rizwan!', 1.15, triggerRizwanAudio);
    // Safety fallback timer in case speechSynthesis.onend delays or is unsupported
    this.introCalloutTimer = setTimeout(triggerRizwanAudio, 1800);
    this._emitHud();
  }

  pause() {
    if (this.state === 'playing' || this.state === 'intro') {
      this.stateBeforePause = this.state;
      this.state = 'paused';
      this.audio.stopSpeech();
    }
  }

  resume() {
    if (this.state === 'paused') {
      this.audio.unlock();
      this.state = this.stateBeforePause || 'playing';
      this.lastTime = performance.now();
    }
  }

  returnToMenu() {
    if (this.gameOverModalTimer) {
      clearTimeout(this.gameOverModalTimer);
      this.gameOverModalTimer = null;
    }
    if (this.introCalloutTimer) {
      clearTimeout(this.introCalloutTimer);
      this.introCalloutTimer = null;
    }
    this.audio.stopSpeech();
    this.state = 'menu';
    this.powerUps.reset();
    this.memes.reset();
    this.player.reset();
    this.spawner.reset();
    this.env.reset();
    this.enemies.reset();
    this.particles.reset();
    this.cameraCtrl.reset();
  }

  _vibrate(pattern) {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {}
  }

  _triggerGameOver() {
    this.state = 'gameover';
    this._emitHud();
    this._vibrate([60, 40, 60]);
    this.audio.playCrash();
    this.cameraCtrl.triggerShake(0.45, 0.5);
    this.cameraCtrl.setGameOverView();
    this.enemies.closeIn(0.65);

    this.cb.onToast?.('MAATIKITTOM DA RIZWAN! ALL EXES ATTACK!');
    const caughtMeme = this.memes.trigger('caught_by_ex', { force: true, durationMs: 3800 });
    const snap = this.scoreMgr.getSnapshot();
    const updatedSave = StorageManager.updateRunResult({
      score: snap.score,
      distance: snap.distance,
      coins: snap.coins,
      seenMemes: this.memes.getSeenIds()
    });

    // 2.75s dramatic orbiting cutscene showing all 5 women beating Rizwan before stats modal appears
    if (this.gameOverModalTimer) clearTimeout(this.gameOverModalTimer);
    this.gameOverModalTimer = setTimeout(() => {
      this.gameOverModalTimer = null;
      if (this.state !== 'gameover') return;
      this.cb.onGameOver?.({
        ...snap,
        bestScore: updatedSave.bestScore,
        totalCoins: updatedSave.totalCoins,
        meme: caughtMeme
      });
    }, 2750);
  }

  _emitHud() {
    const snap = this.scoreMgr.getSnapshot();
    this.cb.onHudUpdate?.({
      ...snap,
      chaseProximity: this.enemies.chaseProximity,
      multiplier: this.powerUps.getScoreMultiplier(),
      isBoosting: this.powerUps.getSpeedMultiplier() > 1.15,
      isCinematic: this.state === 'intro' || this.state === 'gameover'
    });
  }

  _handleObstacleHit(obs, obsIndex) {
    // Invincible, Auto Escape, Amma Call, or Post-Shield Grace smashes obstacle cleanly
    if (this.powerUps.isProtectedFromObstacles()) {
      const isSmashBonus = this.powerUps.has('single_pasanga');
      if (isSmashBonus) {
        this.scoreMgr.score += 50;
        this.cb.onToast?.('SMASH! +50 BONUS PTS!');
      }
      this.particles.emitBurst(obs.group.position.x, 1.0, obs.group.position.z, {
        count: 18,
        color: isSmashBonus ? 0x00d2ff : 0xffb703,
        speed: 7.5,
        scale: 1.4
      });
      this.spawner._releaseObstacle(obs);
      this.spawner.activeObstacles.splice(obsIndex, 1);
      this.cameraCtrl.triggerShake(0.16, 0.16);
      this.audio.playHorn();
      return;
    }

    // Meme Shield blocks one collision, blasts exes back, and grants 1.25s post-hit grace!
    if (this.powerUps.consumeShield()) {
      this.particles.emitBurst(this.player.x, 1.1, 0, {
        count: 24,
        color: 0xa855f7,
        speed: 8.5,
        scale: 1.55
      });
      this.spawner._releaseObstacle(obs);
      this.spawner.activeObstacles.splice(obsIndex, 1);
      this.enemies.pushBack(0.42);
      this.player.triggerStumble();
      this.cameraCtrl.triggerShake(0.28, 0.28);
      this._vibrate([35, 30, 45]);
      this.audio.playShieldBreak();
      this.cb.onToast?.('Meme Shield blocked! +1.2s Grace!');
      this.memes.trigger('love_failure', { force: true });
      return;
    }

    // Fatal hit -> Caught by Ex!
    this._triggerGameOver();
  }

  _updatePlaying(dt) {
    // Gradually ramp speed
    this.speed = Math.min(PHYSICS.maxSpeed, this.speed + PHYSICS.speedRampPerSec * dt);
    const effectiveSpeed = this.speed * this.powerUps.getSpeedMultiplier();

    const { weddingCoinsEarned } = this.powerUps.update(dt);
    if (weddingCoinsEarned > 0) {
      for (let i = 0; i < weddingCoinsEarned; i++) {
        this.scoreMgr.addCoin(this.powerUps.getScoreMultiplier());
      }
      this.audio.playCoin();
    }
    const wasGrounded = this.player.isGrounded;
    this.player.update(dt, effectiveSpeed, this.powerUps);
    if (!wasGrounded && this.player.isGrounded) {
      this.particles.emitDust(this.player.x, 0.1);
    }
    if (this.powerUps.has('fake_wedding') && Math.random() < 0.45) {
      this.particles.emitConfetti(this.player.x, 2.2, -0.5);
    }
    if (this.powerUps.has('amma_call') && Math.random() < 0.45) {
      this.particles.emitBurst(this.player.x, 0.9, 0.3, {
        count: 2,
        color: 0xffb703,
        speed: 3.2,
        scale: 0.9,
        life: 0.35
      });
    }
    if (this.powerUps.has('single_pasanga') && Math.random() < 0.45) {
      this.particles.emitBurst(this.player.x, 1.0, 0, {
        count: 2,
        color: 0x00d2ff,
        speed: 4.5,
        scale: 0.95,
        life: 0.32
      });
    }
    if (this.powerUps.has('auto_escape') && Math.random() < 0.45) {
      this.particles.emitBurst(this.player.x, 0.35, 1.1, {
        count: 2,
        color: 0x2ec4b6,
        speed: 2.8,
        scale: 1.0,
        life: 0.35
      });
    }
    this.particles.update(dt, effectiveSpeed);
    this.speedLines.update(dt, effectiveSpeed, this.powerUps.getSpeedMultiplier() > 1.15);

    const zone = this.env.update(dt, effectiveSpeed, this.scoreMgr.distance);
    this.scoreMgr.update(dt, effectiveSpeed, this.powerUps.getScoreMultiplier());

    if (this.scoreMgr.checkZoneMilestone(zone.name)) {
      // Keep Local Market transition clean without intrusive UI toast spam
      if (zone.id !== 'local_market') {
        this.cb.onToast?.(`Now Entering: ${zone.name}`);
      }
      if (this.scoreMgr.distance > 110) {
        this.memes.trigger('thalaivar_escaped');
        this.audio.playMemePop();
      }
    }

    const hasActiveTimedPower =
      this.powerUps.active.size > 0 && !this.powerUps.has('meme_shield');

    this.spawner.update(
      dt,
      effectiveSpeed,
      this.scoreMgr.distance,
      zone.id,
      {
        onComedyEvent: (kind, msg) => {
          if (zone.id !== 'local_market') {
            this.cb.onToast?.(msg);
          }
          if (kind === 'surprise_auto') this.audio.playHorn();
          if (kind === 'slipper' || kind === 'aunty') {
            this.memes.trigger('enna_da');
            this.audio.playMemePop();
          } else if (kind === 'friend_shout') {
            this.memes.trigger('brother_please');
          }
        }
      },
      hasActiveTimedPower
    );

    const playerBox = this.player.getHitbox();

    // Coins (with 3-lane magnet range on Auto Escape & medium range on Single Pasanga)
    const collectedCoins = CollisionSystem.collectCoins(
      playerBox,
      this.spawner.activeCoins,
      this.powerUps.hasCoinMagnet(),
      dt,
      this.powerUps.getMagnetRange()
    );
    if (collectedCoins.length > 0) {
      for (const item of collectedCoins) {
        this.particles.emitBurst(
          item.coin.mesh.position.x,
          item.coin.mesh.position.y,
          item.coin.mesh.position.z,
          { count: 6, color: 0xffc300, speed: 3.6, scale: 0.9, life: 0.35 }
        );
        this.spawner._releaseCoin(item.coin.mesh);
        this.spawner.activeCoins.splice(item.index, 1);
        this.scoreMgr.addCoin(this.powerUps.getScoreMultiplier());
      }
      this.audio.playCoin();
    }

    // Power-ups
    const pickedPower = CollisionSystem.collectPowerUps(playerBox, this.spawner.activePowerUps);
    if (pickedPower) {
      this.particles.emitBurst(this.player.x, 1.2, 0, {
        count: 28,
        color: pickedPower.pickup.def.hex,
        speed: 8.5,
        scale: 1.55,
        life: 0.78
      });
      this.cameraCtrl.triggerShake(0.2, 0.22);
      this.scene.remove(pickedPower.pickup.group);
      this.spawner.activePowerUps.splice(pickedPower.index, 1);
      const def = this.powerUps.activate(pickedPower.pickup.def.id);
      this._vibrate([18, 20, 28]);
      this.audio.playPowerUp();
      this.cb.onToast?.(`${def.emoji} ${def.name}: ${def.desc}`);
      if (def.id === 'best_friend' || def.id === 'fake_wedding') {
        this.enemies.pushBack(0.48);
      } else if (def.id === 'amma_call') {
        this.enemies.pushBack(0.28);
        this.scoreMgr.score += 150;
      } else if (def.id === 'auto_escape') {
        this.enemies.pushBack(0.32);
      }
      if (def.memeId) {
        this.memes.trigger(def.memeId, { force: true });
      }
    }

    // Obstacles
    const hitInfo = CollisionSystem.checkPlayerVsObstacles(playerBox, this.spawner.activeObstacles);
    if (hitInfo) {
      this._handleObstacleHit(hitInfo.hit, hitInfo.index);
    }

    this.enemies.update(dt, this.player.x, effectiveSpeed, this.powerUps);

    this.hudAccumulator += dt;
    if (this.hudAccumulator >= 0.08) {
      this.hudAccumulator = 0;
      this._emitHud();
    }
  }

  _startLoop() {
    this.lastTime = performance.now();
    const tick = (now) => {
      this.rafId = requestAnimationFrame(tick);
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      const dt = Math.min(rawDt, 0.05); // Clamp frame delta to protect physics on tab switch

      const isPortrait = this.container.clientHeight > this.container.clientWidth;

      if (this.state === 'intro') {
        this.introTimer += dt;
        const progress = Math.min(1, this.introTimer / this.introDuration);
        // Slower slow-mo buildup during the first 60% while girls brandish broomsticks
        const roadSpeed =
          progress < 0.6
            ? 0.9
            : THREE.MathUtils.lerp(0.9, PHYSICS.baseSpeed, (progress - 0.6) / 0.4);
        this.env.update(dt, roadSpeed, 0);
        this.player.updateIntro(dt, progress);
        this.enemies.updateIntro(dt, progress);
        this.cameraCtrl.updateIntro(progress, isPortrait);
        if (progress >= 1) {
          this.state = 'playing';
          this.player.group.rotation.y = 0;
          this._emitHud();
        }
      } else if (this.state === 'playing') {
        this._updatePlaying(dt);
        this.cameraCtrl.update(
          dt,
          this.player.x,
          this.player.y,
          this.powerUps.getSpeedMultiplier(),
          isPortrait
        );
      } else if (this.state === 'menu') {
        // Gentle scenic idle preview in background of main menu
        this.env.update(dt, 9.5, 0);
        this.player.update(dt, 9.5, this.powerUps);
        this.enemies.update(dt, 0, 9.5, this.powerUps);
        this.speedLines.update(dt, 9.5, false);
        this.cameraCtrl.update(dt, 0, 0, 1, isPortrait);
      } else if (this.state === 'gameover') {
        this.speedLines.update(dt, 0, false);
        this.player.updateGameOver(dt);
        const hitImpact = this.enemies.updateGameOver(dt, this.player.x);
        this.particles.update(dt, 0);
        if (hitImpact) {
          const colors = [0xffbe0b, 0xff006e, 0x00d2ff];
          const col = colors[Math.floor(Math.random() * colors.length)];
          this.particles.emitBurst(this.player.x, 1.25, 0, {
            count: 10,
            color: col,
            speed: 5.2,
            scale: 1.15,
            life: 0.48
          });
          this.cameraCtrl.triggerShake(0.16, 0.16);
          this.audio.playSlide();
        }
        this.cameraCtrl.update(dt, this.player.x, this.player.y, 1, isPortrait);
      }

      if (this.useBloom && this.composer) {
        this.composer.render();
      } else {
        this.renderer.render(this.scene, this.camera);
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  performAction(action) {
    this._performAction(action);
  }

  _performAction(action) {
    if (this.state !== 'playing') return;
    this.audio.unlock();
    if (action === 'left' && this.player.moveLeft()) {
      this.audio.playLane();
      this._vibrate(8);
    } else if (action === 'right' && this.player.moveRight()) {
      this.audio.playLane();
      this._vibrate(8);
    } else if (action === 'jump' && this.player.jump(this.powerUps.getJumpBoost())) {
      this.audio.playJump();
      this._vibrate(10);
    } else if (action === 'slide' && this.player.slide()) {
      this.audio.playSlide();
      this._vibrate(10);
    }
  }

  _bindEvents() {
    this._onResize = () => {
      if (!this.container) return;
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.composer?.setSize(w, h);
      this.bloomPass?.resolution.set(w, h);
    };

    this._onKeyDown = (e) => {
      const code = e.code;
      if (code === 'Escape') {
        if (this.state === 'playing' || this.state === 'intro' || this.state === 'paused') {
          this.cb.onPauseRequested?.();
        }
        return;
      }

      if (this.state !== 'playing') return;

      if (code === 'ArrowLeft' || code === 'KeyA') {
        e.preventDefault();
        this._performAction('left');
      } else if (code === 'ArrowRight' || code === 'KeyD') {
        e.preventDefault();
        this._performAction('right');
      } else if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
        e.preventDefault();
        this._performAction('jump');
      } else if (code === 'ArrowDown' || code === 'KeyS') {
        e.preventDefault();
        this._performAction('slide');
      }
    };

    const canvasEl = this.renderer.domElement;
    this._onTouchStart = (e) => {
      if (this.state !== 'playing' || !e.touches[0]) return;
      this.touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      this.laneSwipeUsed = false;
      this.vertSwipeUsed = false;
    };

    this._onTouchMove = (e) => {
      if (this.state !== 'playing' || !this.touchStart || !e.touches[0]) return;
      const cx = e.touches[0].clientX;
      const cy = e.touches[0].clientY;
      const dx = cx - this.touchStart.x;
      const dy = cy - this.touchStart.y;
      const threshold = 26;

      if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;

      if (Math.abs(dx) > Math.abs(dy)) {
        // Strictly 1 lane change per touch gesture so fast drags never skip a lane!
        if (!this.laneSwipeUsed) {
          this.laneSwipeUsed = true;
          this._performAction(dx > 0 ? 'right' : 'left');
          this.touchStart = { x: cx, y: cy };
        }
      } else if (!this.vertSwipeUsed) {
        this.vertSwipeUsed = true;
        this._performAction(dy < 0 ? 'jump' : 'slide');
        this.touchStart = { x: cx, y: cy };
      }
    };

    this._onTouchEnd = () => {
      this.touchStart = null;
      this.laneSwipeUsed = false;
      this.vertSwipeUsed = false;
    };

    window.addEventListener('resize', this._onResize);
    window.addEventListener('keydown', this._onKeyDown);
    canvasEl.addEventListener('touchstart', this._onTouchStart, { passive: true });
    canvasEl.addEventListener('touchmove', this._onTouchMove, { passive: true });
    canvasEl.addEventListener('touchend', this._onTouchEnd, { passive: true });
  }

  dispose() {
    if (this.gameOverModalTimer) clearTimeout(this.gameOverModalTimer);
    if (this.introCalloutTimer) clearTimeout(this.introCalloutTimer);
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('keydown', this._onKeyDown);

    const canvasEl = this.renderer?.domElement;
    if (canvasEl) {
      canvasEl.removeEventListener('touchstart', this._onTouchStart);
      canvasEl.removeEventListener('touchmove', this._onTouchMove);
      canvasEl.removeEventListener('touchend', this._onTouchEnd);
    }

    this.memes.dispose();
    this.particles.dispose();
    this.speedLines.dispose();
    this.composer?.dispose();
    this.player.dispose();
    this.enemies.dispose();
    this.spawner.dispose();
    this.env.dispose();
    if (this.textures) {
      Object.values(this.textures).forEach((t) => t.dispose());
    }
    if (this.envRT) {
      this.envRT.dispose();
    }
    this.renderer.dispose();
    if (canvasEl && canvasEl.parentNode) {
      canvasEl.parentNode.removeChild(canvasEl);
    }
  }
}
