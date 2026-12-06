import * as THREE from 'three';
import { LANES, PHYSICS } from './constants.js';
import { CharacterLoader } from './CharacterLoader.js';
import { VehicleBuilder } from './VehicleBuilder.js';

export class PlayerController {
  constructor(scene, textures) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    // Crisp ground shadow blob for accurate jump landing depth perception
    this.shadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 1.15),
      new THREE.MeshBasicMaterial({
        map: textures?.blobShadow || null,
        color: 0x000000,
        transparent: true,
        opacity: textures?.blobShadow ? 0.9 : 0.3,
        depthWrite: false
      })
    );
    this.shadowMesh.rotation.x = -Math.PI / 2;
    this.shadowMesh.position.set(0, 0.03, 0);
    this.scene.add(this.shadowMesh);

    this.laneIndex = 1; // 0 = left, 1 = center, 2 = right
    this.targetX = LANES[1];
    this.x = LANES[1];
    this.y = 0;
    this.vy = 0;
    this.isGrounded = true;
    this.isSliding = false;
    this.slideTimer = 0;
    this.fastFall = false;
    this.runTime = 0;
    this.stumbleTimer = 0;
    this.landingSquash = 0;
    this.glanceTimer = 2.5;
    this.wasGrounded = true;

    this.character = null;
    this.textures = textures;
    this.autoMesh = VehicleBuilder.buildAutoRickshaw(textures, { openInterior: true });
    this.autoMesh.visible = false;
    this.group.add(this.autoMesh);

    this.shieldMesh = this._buildShieldAura();
    this.shieldMesh.visible = false;
    this.group.add(this.shieldMesh);

    this.invincibleAura = this._buildInvincibleAura();
    this.invincibleAura.visible = false;
    this.group.add(this.invincibleAura);

    this.phoneProp = this._buildPhoneProp();
    this.phoneProp.visible = false;
    this.group.add(this.phoneProp);

    this.ammaWaves = this._buildAmmaSignalWaves();
    this.ammaWaves.visible = false;
    this.group.add(this.ammaWaves);

    this.weddingHalo = this._buildWeddingHalo();
    this.weddingHalo.visible = false;
    this.group.add(this.weddingHalo);

    this.bestFriendDecoy = this._buildBestFriendDecoy();
    this.bestFriendDecoy.visible = false;
    this.group.add(this.bestFriendDecoy);
  }

  async setSkin(skinId) {
    if (this.character?.root) {
      this.group.remove(this.character.root);
    }
    this.character = await CharacterLoader.loadPlayerCharacter(skinId, this.textures);
    this.group.add(this.character.root);
  }

  reset() {
    this.laneIndex = 1;
    this.targetX = LANES[1];
    this.x = LANES[1];
    this.y = 0;
    this.vy = 0;
    this.isGrounded = true;
    this.wasGrounded = true;
    this.isSliding = false;
    this.slideTimer = 0;
    this.fastFall = false;
    this.runTime = 0;
    this.stumbleTimer = 0;
    this.landingSquash = 0;
    this.glanceTimer = 2.5;
    this.landingSquash = 0;
    this.glanceTimer = 2.5;
    this.wasGrounded = true;
    this.group.position.set(0, 0, 0);
    this.group.rotation.set(0, 0, 0);
    this.autoMesh.visible = false;
    this.shieldMesh.visible = false;
    this.invincibleAura.visible = false;
    this.phoneProp.visible = false;
    this.ammaWaves.visible = false;
    this.weddingHalo.visible = false;
    this.bestFriendDecoy.visible = false;
    if (this.character?.root) {
      this.character.root.visible = true;
      this.character.root.scale.set(1, 1, 1);
      this.character.root.position.set(0, 0, 0);
    }
  }

  moveLeft() {
    if (this.laneIndex > 0) {
      this.laneIndex -= 1;
      this.targetX = LANES[this.laneIndex];
      return true;
    }
    return false;
  }

  moveRight() {
    if (this.laneIndex < LANES.length - 1) {
      this.laneIndex += 1;
      this.targetX = LANES[this.laneIndex];
      return true;
    }
    return false;
  }

  jump(jumpMultiplier = 1) {
    if (this.isGrounded) {
      this.vy = PHYSICS.jumpVelocity * jumpMultiplier;
      this.isGrounded = false;
      this.isSliding = false;
      this.slideTimer = 0;
      this.fastFall = false;
      return true;
    }
    return false;
  }

  slide() {
    if (this.isGrounded) {
      if (!this.isSliding) {
        this.isSliding = true;
        this.slideTimer = PHYSICS.slideDuration;
        return true;
      }
      this.slideTimer = Math.max(this.slideTimer, PHYSICS.slideDuration * 0.65);
      return false;
    } else {
      // Fast-fall slam into slide on landing
      this.fastFall = true;
      this.isSliding = true;
      this.slideTimer = PHYSICS.slideDuration;
      return true;
    }
  }

  triggerStumble() {
    this.stumbleTimer = 0.6;
  }

  /**
   * Cinematic start animation: hero spots the chasing girls, throws hands up in shock,
   * then spins around into a forward sprint!
   */
  updateIntro(dt, progress) {
    this.shadowMesh.position.set(this.x, 0.03, 0);
    this.shadowMesh.scale.setScalar(1);

    if (!this.character?.rig) return;
    const rig = this.character.rig;

    if (progress < 0.58) {
      // Slower dramatic shock & double-take looking at the broom-wielding girls
      const p = progress / 0.58;
      this.group.rotation.y = Math.PI * 0.72 * (1 - p * 0.12);
      this.group.rotation.z = 0;
      rig.hipsPivot.position.y = 0.88 + Math.abs(Math.sin(p * Math.PI * 2.5)) * 0.05;
      rig.torsoPivot.rotation.set(0.18, 0, 0);
      rig.leftShoulder.rotation.x = 2.15;
      rig.rightShoulder.rotation.x = 2.05;
      rig.leftElbow.rotation.x = 0.65;
      rig.rightElbow.rotation.x = 0.65;
      rig.leftHip.rotation.x = 0.15;
      rig.rightHip.rotation.x = -0.15;
      rig.leftKnee.rotation.x = -0.2;
      rig.rightKnee.rotation.x = -0.2;
      rig.headGroup.rotation.set(-0.08, Math.sin(p * 10) * 0.22, 0);
    } else {
      // Spin cleanly forward and burst into sprint!
      const p = (progress - 0.58) / 0.42;
      this.group.rotation.y = THREE.MathUtils.lerp(Math.PI * 0.63, 0, Math.min(1, p * 1.35));
      this.runTime += dt * 13;
      const t = this.runTime;
      const hipL = Math.sin(t);
      const hipR = Math.sin(t + Math.PI);
      rig.hipsPivot.position.y = 0.88 + Math.abs(Math.cos(t)) * 0.09;
      rig.torsoPivot.rotation.set(-0.22, -hipL * 0.14, 0);
      rig.leftHip.rotation.x = hipL * 0.9;
      rig.leftKnee.rotation.x = -Math.max(0.1, Math.sin(t - 0.95) * 1.3 + 0.3);
      rig.rightHip.rotation.x = hipR * 0.9;
      rig.rightKnee.rotation.x = -Math.max(0.1, Math.sin(t + Math.PI - 0.95) * 1.3 + 0.3);
      rig.leftShoulder.rotation.x = hipR * 0.85;
      rig.leftElbow.rotation.x = 1.15;
      rig.rightShoulder.rotation.x = hipL * 0.85;
      rig.rightElbow.rotation.x = 1.15;
      rig.headGroup.rotation.set(0.14, 0, 0);
    }
  }

  /**
   * Game Over cowering animation: hero drops low on knees/crouch shielding his head
   * and flinches while the girls whack with broomsticks!
   */
  updateGameOver(dt) {
    this.y = Math.max(0, this.y - dt * 12);
    this.group.position.set(this.x, this.y, 0);
    this.group.rotation.z *= 0.85;
    this.group.rotation.y += (0.28 - this.group.rotation.y) * Math.min(1, dt * 6);
    this.shadowMesh.position.set(this.x, 0.03, 0);
    this.shadowMesh.scale.setScalar(1.05);

    this.autoMesh.visible = false;
    this.shieldMesh.visible = false;
    this.invincibleAura.visible = false;
    this.phoneProp.visible = false;
    this.ammaWaves.visible = false;
    this.weddingHalo.visible = false;
    this.bestFriendDecoy.visible = false;

    if (!this.character?.rig) return;
    const rig = this.character.rig;
    const t = performance.now() * 0.025;
    const flinch = Math.sin(t) * 0.16;
    const lerpFactor = Math.min(1, dt * 14);

    this.character.root.position.y = 0;
    this.character.root.scale.set(1, 1, 1);
    rig.hipsPivot.position.y += (0.48 - rig.hipsPivot.position.y) * lerpFactor;
    rig.torsoPivot.rotation.x += (-0.68 + flinch - rig.torsoPivot.rotation.x) * lerpFactor;
    rig.torsoPivot.rotation.y = Math.cos(t * 0.7) * 0.22;

    // Crouched knees
    rig.leftHip.rotation.x += (1.15 - rig.leftHip.rotation.x) * lerpFactor;
    rig.leftKnee.rotation.x += (-1.75 - rig.leftKnee.rotation.x) * lerpFactor;
    rig.rightHip.rotation.x += (1.05 - rig.rightHip.rotation.x) * lerpFactor;
    rig.rightKnee.rotation.x += (-1.68 - rig.rightKnee.rotation.x) * lerpFactor;

    // Both arms raised over head shielding against broomsticks!
    rig.leftShoulder.rotation.x += (2.55 - rig.leftShoulder.rotation.x) * lerpFactor;
    rig.leftElbow.rotation.x += (1.75 - rig.leftElbow.rotation.x) * lerpFactor;
    rig.rightShoulder.rotation.x += (2.55 - rig.rightShoulder.rotation.x) * lerpFactor;
    rig.rightElbow.rotation.x += (1.75 - rig.rightElbow.rotation.x) * lerpFactor;

    rig.headGroup.rotation.x = -0.35 + flinch;
    rig.headGroup.rotation.y = flinch * 1.2;
  }

  update(dt, forwardSpeed, powerUps) {
    // Lane horizontal interpolation
    const prevX = this.x;
    this.x += (this.targetX - this.x) * Math.min(1, dt * PHYSICS.laneLerpSpeed);
    const vx = (this.x - prevX) / Math.max(dt, 0.001);

    // Jump & gravity
    this.wasGrounded = this.isGrounded;
    if (!this.isGrounded) {
      const grav = this.fastFall ? PHYSICS.fastFallGravity : PHYSICS.gravity;
      this.vy -= grav * dt;
      this.y += this.vy * dt;
      if (this.y <= 0) {
        this.y = 0;
        this.vy = 0;
        this.isGrounded = true;
        this.fastFall = false;
        this.landingSquash = 1;
      }
    }

    if (this.landingSquash > 0) {
      this.landingSquash = Math.max(0, this.landingSquash - dt * 6.5);
    }

    // Slide timer
    if (this.isSliding && this.isGrounded) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0) {
        this.isSliding = false;
      }
    }

    if (this.stumbleTimer > 0) {
      this.stumbleTimer = Math.max(0, this.stumbleTimer - dt);
    }

    this.group.position.set(this.x, this.y, 0);
    // Natural athletic lane-dodge bank + subtle turn toward target lane
    this.group.rotation.z = THREE.MathUtils.clamp(-vx * 0.028, -0.28, 0.28);
    this.group.rotation.y = THREE.MathUtils.clamp(-vx * 0.032, -0.34, 0.34);

    // Keep ground shadow pinned to road beneath player and shrink with jump height
    const shadowScale = Math.max(0.45, 1 - this.y * 0.22);
    this.shadowMesh.position.set(this.x, 0.03, 0);
    this.shadowMesh.scale.setScalar(shadowScale);

    // Power-up visuals & dynamic animations
    const inAuto = powerUps.has('auto_escape');
    const hasShield = powerUps.has('meme_shield');
    const isInvincible = powerUps.has('single_pasanga');
    const onAmmaCall = powerUps.has('amma_call');
    const onWedding = powerUps.has('fake_wedding');
    const onBestFriend = powerUps.has('best_friend');

    this.autoMesh.visible = inAuto;
    this.shieldMesh.visible = hasShield && !inAuto;
    this.invincibleAura.visible = isInvincible;
    this.phoneProp.visible = onAmmaCall && !inAuto && !this.isSliding;
    this.ammaWaves.visible = onAmmaCall;
    this.weddingHalo.visible = onWedding;
    this.bestFriendDecoy.visible = onBestFriend;

    const tNow = performance.now() * 0.004;
    if (inAuto) {
      // Engine vibration bounce inside Auto Escape
      this.autoMesh.position.y = Math.abs(Math.sin(tNow * 6)) * 0.04;
    }
    if (this.shieldMesh.visible) {
      this.shieldMesh.rotation.y += dt * 2.4;
      this.shieldMesh.rotation.x += dt * 1.1;
      const pulse = 1 + Math.sin(tNow * 2) * 0.06;
      this.shieldMesh.scale.setScalar(pulse);
    }
    if (this.invincibleAura.visible) {
      this.invincibleAura.children[0].rotation.z += dt * 5.2;
      this.invincibleAura.children[1].rotation.y += dt * 4.8;
      this.invincibleAura.children[2].rotation.x -= dt * 4.4;
      const auraPulse = 1 + Math.sin(tNow * 3) * 0.08;
      this.invincibleAura.scale.setScalar(auraPulse);
    }
    if (this.ammaWaves.visible) {
      this.ammaWaves.children.forEach((ring, idx) => {
        const phase = ((tNow * 1.4 + idx * 0.33) % 1);
        ring.scale.setScalar(0.6 + phase * 1.5);
        ring.position.y = 1.65 + phase * 0.65;
      });
    }
    if (this.weddingHalo.visible) {
      this.weddingHalo.rotation.y += dt * 3.8;
      this.weddingHalo.position.y = 1.95 + Math.sin(tNow * 2.5) * 0.1;
    }
    if (this.bestFriendDecoy.visible) {
      this.bestFriendDecoy.position.y = Math.abs(Math.cos(tNow * 3)) * 0.12;
      this.bestFriendDecoy.rotation.y = Math.sin(tNow * 2) * 0.25;
      // Wave decoy arms heroically!
      if (this.bestFriendDecoy.userData.armL) {
        this.bestFriendDecoy.userData.armL.rotation.z = 2.4 + Math.sin(tNow * 5) * 0.4;
        this.bestFriendDecoy.userData.armR.rotation.z = -2.4 - Math.sin(tNow * 5) * 0.4;
      }
    }

    // Periodic quick look-back glance at the ex squad
    this.glanceTimer -= dt;
    if (this.glanceTimer < -0.55) {
      this.glanceTimer = 4.2 + Math.random() * 3.5;
    }
    const isGlancing = this.glanceTimer < 0;

    // Multi-joint biomechanical animation
    this.runTime += dt * (forwardSpeed * 0.62);
    if (this.character?.rig) {
      const rig = this.character.rig;
      const lerpFactor = Math.min(1, dt * 16);

      if (inAuto) {
        this.character.root.position.y = 0.26;
        this.character.root.scale.set(0.84, 0.84, 0.84);
        rig.hipsPivot.position.y = 0.72;
        rig.torsoPivot.rotation.set(-0.08, 0, 0);
        rig.leftHip.rotation.x = 1.25;
        rig.rightHip.rotation.x = 1.25;
        rig.leftKnee.rotation.x = -1.45;
        rig.rightKnee.rotation.x = -1.45;
        rig.leftShoulder.rotation.x = 0.85;
        rig.rightShoulder.rotation.x = 0.85;
        rig.leftElbow.rotation.x = 0.45;
        rig.rightElbow.rotation.x = 0.45;
        rig.headGroup.rotation.x = 0.06;
        rig.headGroup.rotation.y = Math.sin(this.runTime * 0.4) * 0.14;
      } else if (this.isSliding && this.isGrounded) {
        // Parkour baseball slide: drop low, lean torso back (+X), extend right leg forward, tuck left leg
        this.character.root.position.y = 0;
        this.character.root.scale.set(1, 1, 1);
        rig.hipsPivot.position.y += (0.42 - rig.hipsPivot.position.y) * lerpFactor;
        rig.torsoPivot.rotation.x += (0.78 - rig.torsoPivot.rotation.x) * lerpFactor;
        rig.torsoPivot.rotation.y *= 0.85;
        rig.rightHip.rotation.x += (1.28 - rig.rightHip.rotation.x) * lerpFactor;
        rig.rightKnee.rotation.x += (-0.15 - rig.rightKnee.rotation.x) * lerpFactor;
        rig.leftHip.rotation.x += (-0.3 - rig.leftHip.rotation.x) * lerpFactor;
        rig.leftKnee.rotation.x += (-1.35 - rig.leftKnee.rotation.x) * lerpFactor;
        rig.leftShoulder.rotation.x += (-0.45 - rig.leftShoulder.rotation.x) * lerpFactor;
        rig.rightShoulder.rotation.x += (0.55 - rig.rightShoulder.rotation.x) * lerpFactor;
        rig.leftElbow.rotation.x += (0.7 - rig.leftElbow.rotation.x) * lerpFactor;
        rig.rightElbow.rotation.x += (0.6 - rig.rightElbow.rotation.x) * lerpFactor;
        rig.headGroup.rotation.x = -0.42;
        rig.headGroup.rotation.y = 0;
      } else if (!this.isGrounded) {
        // Parkour air jump pose: dynamic knee tuck & arm drive
        this.character.root.position.y = 0;
        this.character.root.scale.set(1, 1, 1);
        const airPitch = THREE.MathUtils.clamp(this.vy * 0.025, -0.28, 0.25);
        rig.hipsPivot.position.y = 0.92;
        rig.torsoPivot.rotation.x += (-0.18 + airPitch * 0.4 - rig.torsoPivot.rotation.x) * lerpFactor;
        rig.torsoPivot.rotation.y *= 0.9;
        rig.leftHip.rotation.x += (0.85 - rig.leftHip.rotation.x) * lerpFactor;
        rig.leftKnee.rotation.x += (-1.35 - rig.leftKnee.rotation.x) * lerpFactor;
        rig.rightHip.rotation.x += (-0.35 - rig.rightHip.rotation.x) * lerpFactor;
        rig.rightKnee.rotation.x += (-0.55 - rig.rightKnee.rotation.x) * lerpFactor;
        rig.leftShoulder.rotation.x += (1.15 - rig.leftShoulder.rotation.x) * lerpFactor;
        rig.rightShoulder.rotation.x += (-0.75 - rig.rightShoulder.rotation.x) * lerpFactor;
        rig.leftElbow.rotation.x += (0.95 - rig.leftElbow.rotation.x) * lerpFactor;
        rig.rightElbow.rotation.x += (0.95 - rig.rightElbow.rotation.x) * lerpFactor;
        rig.headGroup.rotation.x = 0.14;
        rig.headGroup.rotation.y = 0;
      } else {
        // Realistic athletic sprint cycle with knee lift, elbow pump, torso twist & squash
        this.character.root.position.y = 0;
        this.character.root.scale.set(1, 1, 1);
        const t = this.runTime;
        const hipL = Math.sin(t);
        const hipR = Math.sin(t + Math.PI);

        // Knee bends back cleanly on recovery swing, straightens on ground strike
        const kneeBendL = -Math.max(0.08, Math.sin(t - 0.95) * 1.38 + 0.35);
        const kneeBendR = -Math.max(0.08, Math.sin(t + Math.PI - 0.95) * 1.38 + 0.35);

        const bounce = Math.abs(Math.cos(t)) * 0.09;
        const squashDip = this.landingSquash * 0.16;
        rig.hipsPivot.position.y = 0.88 + bounce - squashDip;

        // Forward sprint lean (-X) + counter-twist + stumble wobble
        const speedLean = 0.2 + Math.min(0.14, (forwardSpeed - 17) * 0.008);
        const stumbleWobble = this.stumbleTimer > 0 ? Math.sin(t * 2.5) * 0.25 : 0;
        rig.torsoPivot.rotation.x = -(speedLean + squashDip * 1.1) + stumbleWobble;
        rig.torsoPivot.rotation.y = -hipL * 0.16;
        rig.torsoPivot.rotation.z = Math.cos(t) * 0.04;

        rig.leftHip.rotation.x = hipL * 0.92;
        rig.leftKnee.rotation.x = kneeBendL;
        rig.rightHip.rotation.x = hipR * 0.92;
        rig.rightKnee.rotation.x = kneeBendR;

        // Opposite arm drive with bent elbows (or hold glowing phone to ear during Amma Call!)
        rig.leftShoulder.rotation.x = hipR * 0.88;
        rig.leftElbow.rotation.x = 1.15 + Math.max(0, hipR) * 0.35;
        if (onAmmaCall) {
          rig.rightShoulder.rotation.x = 1.35;
          rig.rightElbow.rotation.x = 1.65;
          this.phoneProp.position.set(0.24, 1.62, -0.14);
        } else {
          rig.rightShoulder.rotation.x = hipL * 0.88;
          rig.rightElbow.rotation.x = 1.15 + Math.max(0, hipL) * 0.35;
        }

        // Natural head stabilization + occasional glance back at exes!
        rig.headGroup.rotation.x = speedLean * 0.68;
        const targetLookY = isGlancing ? 0.55 : Math.sin(t * 0.5) * 0.06;
        rig.headGroup.rotation.y += (targetLookY - rig.headGroup.rotation.y) * Math.min(1, dt * 10);

        if (rig.hairGroup) {
          rig.hairGroup.position.y = Math.abs(Math.sin(t)) * 0.015;
        }
      }
    } else if (this.character?.mixer) {
      this.character.mixer.update(dt);
    }
  }

  getHitbox() {
    const height = this.isSliding && this.isGrounded ? PHYSICS.playerSlideHeight : PHYSICS.playerBaseHeight;
    return {
      minX: this.x - PHYSICS.playerRadiusX,
      maxX: this.x + PHYSICS.playerRadiusX,
      minY: this.y,
      maxY: this.y + height,
      minZ: -PHYSICS.playerRadiusZ,
      maxZ: PHYSICS.playerRadiusZ
    };
  }

  _buildShieldAura() {
    const geo = new THREE.IcosahedronGeometry(1.18, 1);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      wireframe: true,
      transparent: true,
      opacity: 0.55
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = 0.98;
    return mesh;
  }

  _buildInvincibleAura() {
    const g = new THREE.Group();
    const ringMat1 = new THREE.MeshBasicMaterial({ color: 0x00d2ff });
    const ringMat2 = new THREE.MeshBasicMaterial({ color: 0xfde047 });

    const groundRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.065, 8, 26), ringMat1);
    groundRing.position.y = 0.14;
    groundRing.rotation.x = Math.PI / 2;

    const orbit1 = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.04, 8, 26), ringMat2);
    orbit1.position.y = 1.02;
    orbit1.rotation.z = 0.5;

    const orbit2 = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.04, 8, 26), ringMat1);
    orbit2.position.y = 1.02;
    orbit2.rotation.z = -0.5;

    g.add(groundRing, orbit1, orbit2);
    return g;
  }

  _buildPhoneProp() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.16, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.3 })
    );
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.065, 0.13),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    screen.position.z = -0.012;
    screen.rotation.y = Math.PI;
    g.add(body, screen);
    return g;
  }

  _buildAmmaSignalWaves() {
    const g = new THREE.Group();
    const waveMat = new THREE.MeshBasicMaterial({
      color: 0xffb703,
      transparent: true,
      opacity: 0.72
    });
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.022, 6, 18), waveMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(0.18, 1.65, -0.1);
      g.add(ring);
    }
    return g;
  }

  _buildWeddingHalo() {
    const g = new THREE.Group();
    const goldMat = new THREE.MeshBasicMaterial({ color: 0xffbe0b });
    const pinkMat = new THREE.MeshBasicMaterial({ color: 0xff006e });
    const count = 10;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const flower = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 7, 7),
        i % 2 === 0 ? goldMat : pinkMat
      );
      flower.position.set(Math.cos(a) * 0.58, 0, Math.sin(a) * 0.58);
      g.add(flower);
    }
    return g;
  }

  _buildBestFriendDecoy() {
    const g = new THREE.Group();
    g.position.set(0, 0, 1.75);
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0xfb8500, roughness: 0.5 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe2b18d, roughness: 0.6 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
    const pantsMat = new THREE.MeshStandardMaterial({
      map: this.textures?.denimPants || null,
      color: this.textures?.denimPants ? 0xffffff : 0x1e293b,
      roughness: 0.72
    });

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.58, 12), shirtMat);
    torso.scale.set(1.1, 1, 0.7);
    torso.position.y = 1.06;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 12), skinMat);
    head.scale.set(0.92, 1.08, 1);
    head.position.y = 1.52;
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.156, 12, 10), hairMat);
    hair.scale.set(0.95, 0.78, 1);
    hair.position.set(0, 1.6, 0.02);

    const legGeo = new THREE.CylinderGeometry(0.08, 0.06, 0.68, 10);
    const legL = new THREE.Mesh(legGeo, pantsMat);
    legL.position.set(-0.1, 0.36, 0);
    const legR = new THREE.Mesh(legGeo, pantsMat);
    legR.position.set(0.1, 0.36, 0);

    const armGeo = new THREE.CapsuleGeometry(0.045, 0.32, 4, 8);
    const armL = new THREE.Mesh(armGeo, skinMat);
    armL.position.set(-0.27, 1.24, 0);
    const armR = new THREE.Mesh(armGeo, skinMat);
    armR.position.set(0.27, 1.24, 0);

    const aura = new THREE.Mesh(
      new THREE.TorusGeometry(0.75, 0.04, 6, 20),
      new THREE.MeshBasicMaterial({ color: 0xfb8500 })
    );
    aura.rotation.x = Math.PI / 2;
    aura.position.y = 0.1;

    g.add(torso, head, hair, legL, legR, armL, armR, aura);
    g.userData.armL = armL;
    g.userData.armR = armR;
    return g;
  }

  dispose() {
    this.scene.remove(this.group);
    this.scene.remove(this.shadowMesh);
    this.shadowMesh.geometry.dispose();
    this.shadowMesh.material.dispose();
  }
}
