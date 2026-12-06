import * as THREE from 'three';

/**
 * Fictional ex-girlfriend chasing squad behind the player.
 * Smooth human proportions with animated running arms/legs, flared kurtis,
 * bouncing ponytails, and dynamic chase proximity.
 */
export class EnemyController {
  constructor(scene, textures) {
    this.scene = scene;
    this.textures = textures;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.chasers = [];
    this.chaseProximity = 0.32;
    this.animTime = 0;

    this._buildSquad();
  }

  _buildSquad() {
    const configs = [
      { offsetX: -1.25, offsetZ: 0.4, dressColor: 0xe63946, hairColor: 0x1a151c, isExtra: false },
      { offsetX: 0.1, offsetZ: 0, dressColor: 0xff006e, hairColor: 0x24181c, isExtra: false },
      { offsetX: 1.35, offsetZ: 0.65, dressColor: 0x7209b7, hairColor: 0x16141a, isExtra: false },
      // Extra reinforcements that rush in from the sides on Game Over!
      { offsetX: -3.2, offsetZ: -2.2, dressColor: 0xfb8500, hairColor: 0x1a151c, isExtra: true },
      { offsetX: 3.2, offsetZ: -2.2, dressColor: 0x00b4d8, hairColor: 0x24181c, isExtra: true }
    ];

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xa26b4b, roughness: 0.65 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });

    configs.forEach((cfg) => {
      const root = new THREE.Group();
      const dressMat = new THREE.MeshStandardMaterial({ color: cfg.dressColor, roughness: 0.58 });
      const hairMat = new THREE.MeshStandardMaterial({ color: cfg.hairColor, roughness: 0.85 });

      // Smooth human torso + flared kurti skirt
      const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.42, 12), dressMat);
      chest.scale.set(1.1, 1, 0.68);
      chest.position.y = 1.15;
      chest.castShadow = true;

      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.27, 0.42, 14), dressMat);
      skirt.scale.set(1.08, 1, 0.78);
      skirt.position.y = 0.78;
      skirt.castShadow = true;

      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.068, 0.12, 10), skinMat);
      neck.position.y = 1.42;

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), skinMat);
      head.scale.set(0.92, 1.08, 1.0);
      head.position.y = 1.6;
      head.castShadow = true;

      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.158, 14, 12), hairMat);
      hair.scale.set(0.98, 1.02, 1.05);
      hair.position.set(0, 1.63, 0.03);

      // Flowing ponytail + bright dupatta scarf
      const ponytail = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.28, 5, 8), hairMat);
      ponytail.rotation.x = 0.25;
      ponytail.position.set(0, 1.46, 0.18);

      const dupatta = new THREE.Mesh(
        new THREE.TorusGeometry(0.17, 0.035, 6, 14, Math.PI * 1.25),
        new THREE.MeshStandardMaterial({ color: 0xffb703, roughness: 0.6 })
      );
      dupatta.rotation.x = Math.PI / 2 - 0.3;
      dupatta.position.set(0, 1.32, -0.02);

      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(0.95, 0.95),
        new THREE.MeshBasicMaterial({
          map: this.textures?.blobShadow || null,
          color: 0x000000,
          transparent: true,
          opacity: this.textures?.blobShadow ? 0.8 : 0.25,
          depthWrite: false
        })
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.03;

      const armGeo = new THREE.CapsuleGeometry(0.05, 0.36, 5, 8);
      const leftArm = new THREE.Mesh(armGeo, skinMat);
      leftArm.position.set(-0.24, 1.08, 0);

      // Right arm pivoted at shoulder so she can raise & brandish a broomstick!
      const rightShoulder = new THREE.Group();
      rightShoulder.position.set(0.24, 1.24, 0);
      const rightArm = new THREE.Mesh(armGeo, skinMat);
      rightArm.position.y = -0.16;
      rightShoulder.add(rightArm);

      // Traditional wooden broomstick + flared straw/coconut-palm broom head
      const broomGroup = this._buildBroomstick();
      broomGroup.position.set(0, -0.34, -0.05);
      broomGroup.rotation.x = -Math.PI * 0.48;
      rightShoulder.add(broomGroup);

      const legGeo = new THREE.CylinderGeometry(0.07, 0.052, 0.56, 10);
      const leftLeg = new THREE.Mesh(legGeo, skinMat);
      leftLeg.position.set(-0.1, 0.34, 0);
      const rightLeg = new THREE.Mesh(legGeo, skinMat);
      rightLeg.position.set(0.1, 0.34, 0);

      const footGeo = new THREE.CapsuleGeometry(0.048, 0.11, 4, 8);
      const leftShoe = new THREE.Mesh(footGeo, shoeMat);
      leftShoe.rotation.x = Math.PI / 2;
      leftShoe.position.set(0, -0.28, -0.04);
      leftLeg.add(leftShoe);

      const rightShoe = new THREE.Mesh(footGeo, shoeMat);
      rightShoe.rotation.x = Math.PI / 2;
      rightShoe.position.set(0, -0.28, -0.04);
      rightLeg.add(rightShoe);

      root.add(chest, skirt, neck, head, hair, ponytail, dupatta, shadow, leftArm, rightShoulder, leftLeg, rightLeg);
      root.position.set(cfg.offsetX, 0, cfg.offsetZ);
      root.visible = !cfg.isExtra;
      this.group.add(root);

      this.chasers.push({
        root,
        baseX: cfg.offsetX,
        baseZ: cfg.offsetZ,
        isExtra: cfg.isExtra,
        ponytail,
        leftArm,
        rightShoulder,
        broomGroup,
        leftLeg,
        rightLeg
      });
    });
  }

  _buildBroomstick() {
    const bg = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.78 });
    const strawMat = new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.9 });
    const bindMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 });

    // Long wooden handle
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.95, 8), woodMat);
    handle.position.y = 0.25;

    // Red binding collar
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.08, 8), bindMat);
    collar.position.y = 0.72;

    // Flared straw/bristle broom head
    const bristles = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 10), strawMat);
    bristles.scale.set(1.25, 1, 0.48);
    bristles.rotation.x = Math.PI;
    bristles.position.y = 0.88;

    bg.add(handle, collar, bristles);
    return bg;
  }

  reset() {
    this.chaseProximity = 0.34;
    this.animTime = 0;
    this.whackTime = 0;
    this.chasers.forEach((c) => {
      c.root.position.set(c.baseX, 0, c.baseZ);
      c.root.rotation.y = 0;
      c.root.visible = !c.isExtra;
    });
    this._syncPosition(0);
  }

  pushBack(amount = 0.38) {
    this.chaseProximity = Math.max(0.08, this.chaseProximity - amount);
  }

  closeIn(amount = 0.25) {
    this.chaseProximity = Math.min(1, this.chaseProximity + amount);
  }

  update(dt, playerX, speed, powerUps) {
    if (powerUps.areChasersDistracted()) {
      this.chaseProximity = Math.max(0.06, this.chaseProximity - dt * 0.26);
    } else if (powerUps.getSpeedMultiplier() > 1.1) {
      this.chaseProximity = Math.max(0.12, this.chaseProximity - dt * 0.14);
    } else {
      const target = 0.36;
      this.chaseProximity += (target - this.chaseProximity) * dt * 0.35;
    }

    this.animTime += dt * (speed * 0.65);
    this._syncPosition(playerX, powerUps.areChasersDistracted());
  }

  /**
   * Slow-motion cinematic intro: girls charge in menacingly shaking their broomsticks!
   */
  updateIntro(dt, progress) {
    this.chaseProximity = THREE.MathUtils.lerp(0.02, 0.74, Math.min(1, progress * 1.15));
    // Slow-motion stride speed during the dramatic opening reveal
    this.animTime += dt * 7.5;
    this._syncPosition(0, false);
    this.chasers.forEach((c, idx) => {
      // Raise broomstick high and shake it threateningly at the hero!
      c.rightShoulder.rotation.x = 2.15 + Math.sin(this.animTime * 1.6 + idx) * 0.45;
      c.rightShoulder.rotation.z = -0.25 + Math.cos(this.animTime * 1.4 + idx) * 0.15;
      c.leftArm.rotation.x = 1.2 + Math.sin(this.animTime + idx) * 0.35;
    });
  }

  /**
   * Cinematic Game Over Beatdown: all 5 women swarm from all sides around Rizwan
   * in a circle and whack him repeatedly with broomsticks!
   * Returns true on impact frames so GameManager triggers star bursts & whack SFX.
   */
  updateGameOver(dt, playerX) {
    const prevCycle = Math.floor((this.whackTime || 0) / Math.PI);
    this.whackTime = (this.whackTime || 0) + dt * 12.5;
    const currCycle = Math.floor(this.whackTime / Math.PI);

    // Center group directly on Rizwan (z = 0) so circle targets surround him cleanly
    this.group.position.z += (0 - this.group.position.z) * Math.min(1, dt * 8);
    this.group.position.x += (playerX - this.group.position.x) * Math.min(1, dt * 8);

    // 5-woman ring surrounding Rizwan (facing inward toward (0, 0, 0)!)
    const ringTargets = [
      { x: -1.05, z: 0.55 },  // back-left
      { x: 0.0, z: 1.05 },    // directly behind
      { x: 1.05, z: 0.55 },   // back-right
      { x: -1.15, z: -0.65 }, // front-left reinforcement
      { x: 1.15, z: -0.65 }   // front-right reinforcement
    ];

    this.chasers.forEach((c, idx) => {
      c.root.visible = true;
      const t = ringTargets[idx];
      c.root.position.x += (t.x - c.root.position.x) * Math.min(1, dt * 7.5);
      c.root.position.z += (t.z - c.root.position.z) * Math.min(1, dt * 7.5);
      c.root.position.y = Math.abs(Math.sin(this.whackTime + idx)) * 0.1;

      // Rotate each woman so her -Z front faces directly inward toward Rizwan at (0, 0)
      const targetYaw = Math.atan2(c.root.position.x, c.root.position.z);
      c.root.rotation.y += (targetYaw - c.root.rotation.y) * Math.min(1, dt * 8);

      // Energetic overhead wind-up -> downward broomstick whack!
      const phase = this.whackTime + idx * 1.25;
      const whack = Math.sin(phase);
      c.rightShoulder.rotation.x = 1.65 + whack * 0.98;
      c.rightShoulder.rotation.z = -0.14 + Math.cos(phase) * 0.18;
      c.leftArm.rotation.x = 0.8 + Math.cos(phase) * 0.4;
      c.leftLeg.rotation.x = Math.sin(phase * 0.5) * 0.25;
      c.rightLeg.rotation.x = -Math.sin(phase * 0.5) * 0.25;
      c.ponytail.rotation.x = 0.35 + Math.max(0, -whack) * 0.45;
    });

    return currCycle > prevCycle;
  }

  _syncPosition(playerX, confused = false) {
    const groupZ = 9.0 - this.chaseProximity * 7.4;
    this.group.position.z = groupZ;
    this.group.position.x += (playerX * 0.6 - this.group.position.x) * 0.12;

    this.chasers.forEach((c, idx) => {
      if (c.isExtra) return;
      const swing = Math.sin(this.animTime + idx * 0.9) * 0.9;
      c.leftLeg.rotation.x = swing;
      c.rightLeg.rotation.x = -swing;
      c.leftArm.rotation.x = -swing * 0.85;
      // Keep broomstick raised & brandished while sprinting
      c.rightShoulder.rotation.x = 1.45 + Math.sin(this.animTime * 1.2 + idx) * 0.38;
      c.rightShoulder.rotation.z = -0.18;
      c.root.position.y = Math.abs(Math.cos(this.animTime + idx)) * 0.08;
      c.ponytail.rotation.x = 0.25 + Math.abs(Math.sin(this.animTime + idx)) * 0.32;
      c.root.rotation.y = confused ? Math.sin(this.animTime * 1.8 + idx) * 0.7 : 0;
    });
  }

  dispose() {
    this.scene.remove(this.group);
  }
}
