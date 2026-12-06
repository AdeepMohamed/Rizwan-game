import * as THREE from 'three';

export class CameraController {
  constructor(camera) {
    this.camera = camera;
    this.basePos = new THREE.Vector3(0, 4.15, 7.15);
    this.lookTarget = new THREE.Vector3(0, 1.35, -7);
    this.shakeTimer = 0;
    this.shakeStrength = 0;
    this.gameOverMode = false;
  }

  reset() {
    this.shakeTimer = 0;
    this.shakeStrength = 0;
    this.gameOverMode = false;
    this.gameOverTime = 0;
    this.camera.fov = 58;
    this.camera.updateProjectionMatrix();
    this.camera.position.copy(this.basePos);
    this.camera.lookAt(this.lookTarget);
  }

  triggerShake(strength = 0.25, duration = 0.28) {
    this.shakeStrength = Math.max(this.shakeStrength, strength);
    this.shakeTimer = Math.max(this.shakeTimer, duration);
  }

  setGameOverView() {
    this.gameOverMode = true;
    this.gameOverTime = 0;
  }

  /**
   * Sweeps from a dramatic low front-right ambush angle (showing hero + chasing girls)
   * smoothly around to the standard behind-the-back runner follow view.
   */
  updateIntro(progress, isPortrait = false) {
    const ease = 1 - Math.pow(1 - Math.min(1, progress), 2.4);
    const endY = isPortrait ? 4.75 : 4.15;
    const endZ = isPortrait ? 8.1 : 7.15;

    // Dramatic front/side angle -> behind-player sweep
    const angle = THREE.MathUtils.lerp(0.35, Math.PI, ease);
    const radius = THREE.MathUtils.lerp(4.9, endZ, ease);
    const camX = Math.sin(angle) * radius * 0.68;
    const camZ = -Math.cos(angle) * radius;
    const camY = THREE.MathUtils.lerp(1.85, endY, ease);

    this.camera.position.set(camX, camY, camZ);
    const lookZ = THREE.MathUtils.lerp(1.3, -7.5, Math.max(0, (ease - 0.35) / 0.65));
    const lookY = THREE.MathUtils.lerp(1.25, 1.35, ease);
    this.camera.lookAt(0, lookY, lookZ);
  }

  update(dt, playerX, playerY, speedMultiplier = 1, isPortrait = false) {
    // Slightly higher, wider framing on mobile portrait so all 3 lanes are clearly visible!
    const desiredFov = (isPortrait ? 68 : 58) + (speedMultiplier > 1.15 ? 7 : 0);
    if (Math.abs(this.camera.fov - desiredFov) > 0.1) {
      this.camera.fov += (desiredFov - this.camera.fov) * Math.min(1, dt * 6);
      this.camera.updateProjectionMatrix();
    }

    let targetX = playerX * 0.62;
    let targetY = (isPortrait ? 4.75 : 4.15) + playerY * 0.38;
    let targetZ = isPortrait ? 8.1 : 7.15;

    if (this.gameOverMode) {
      // Dramatic low-angle cinematic orbit around the 5-woman beatdown circle!
      this.gameOverTime = (this.gameOverTime || 0) + dt;
      const orbitAngle = 0.65 + this.gameOverTime * 0.58;
      const radius = isPortrait ? 5.2 : 4.55;
      targetX = playerX + Math.sin(orbitAngle) * radius;
      targetZ = Math.cos(orbitAngle) * radius;
      targetY = 2.25 + Math.sin(this.gameOverTime * 1.4) * 0.25;
    }

    this.camera.position.x += (targetX - this.camera.position.x) * Math.min(1, dt * 6);
    this.camera.position.y += (targetY - this.camera.position.y) * Math.min(1, dt * 6);
    this.camera.position.z += (targetZ - this.camera.position.z) * Math.min(1, dt * 6);

    if (this.shakeTimer > 0) {
      this.shakeTimer -= dt;
      this.camera.position.x += (Math.random() - 0.5) * this.shakeStrength;
      this.camera.position.y += (Math.random() - 0.5) * this.shakeStrength;
      if (this.shakeTimer <= 0) this.shakeStrength = 0;
    }

    this.lookTarget.set(
      this.gameOverMode ? playerX : playerX * 0.35,
      this.gameOverMode ? 1.0 : 1.35 + playerY * 0.25,
      this.gameOverMode ? 0.0 : -7.5
    );
    this.camera.lookAt(this.lookTarget);
  }
}
