import * as THREE from 'three';

const STREAK_COUNT = 34;

/**
 * Single-draw-call InstancedMesh 3D speed lines flying past camera edges
 * to amplify high-speed sprint & power-up boost feel.
 */
export class SpeedLines3D {
  constructor(scene) {
    this.scene = scene;
    this.streaks = [];
    this.dummy = new THREE.Object3D();

    const geo = new THREE.BoxGeometry(0.035, 0.035, 2.8);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.45,
      depthWrite: false
    });
    this.mesh = new THREE.InstancedMesh(geo, mat, STREAK_COUNT);
    this.mesh.frustumCulled = false;

    for (let i = 0; i < STREAK_COUNT; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 5.2 + Math.random() * 4.5;
      this.streaks.push({
        x: Math.cos(angle) * radius,
        y: 1.5 + Math.abs(Math.sin(angle)) * 5.2,
        z: -Math.random() * 55
      });
    }

    this.scene.add(this.mesh);
  }

  update(dt, speed, isBoosting) {
    const intensity = Math.max(0, Math.min(1, (speed - 19) / 14 + (isBoosting ? 0.65 : 0)));
    this.mesh.visible = intensity > 0.08;
    if (!this.mesh.visible) return;

    this.mesh.material.opacity = 0.14 + intensity * 0.42;
    this.mesh.material.color.setHex(isBoosting ? 0xfef08a : 0xbae6fd);

    const stretch = 0.7 + intensity * 1.4;
    for (let i = 0; i < STREAK_COUNT; i++) {
      const s = this.streaks[i];
      s.z += speed * (1.8 + intensity) * dt;
      if (s.z > 8) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 5.2 + Math.random() * 4.5;
        s.x = Math.cos(angle) * radius;
        s.y = 1.5 + Math.abs(Math.sin(angle)) * 5.2;
        s.z = -50 - Math.random() * 20;
      }

      this.dummy.position.set(s.x, s.y, s.z);
      this.dummy.scale.set(1, 1, stretch);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose() {
    this.scene.remove(this.mesh);
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
