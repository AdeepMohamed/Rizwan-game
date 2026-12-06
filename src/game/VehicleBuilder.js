import * as THREE from 'three';

/**
 * High-detail sculpted South Indian City Bus & Bajaj-RE Auto-Rickshaw models
 * with glossy automotive finishes, chrome trim, glowing LEDs, and alloy wheels.
 */
export class VehicleBuilder {
  static buildWheel(radius, width, tireMat, rimMat) {
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, width, 18),
      tireMat
    );
    tire.rotation.z = Math.PI / 2;

    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.6, radius * 0.6, width + 0.025, 14),
      rimMat
    );
    rim.rotation.z = Math.PI / 2;

    const innerDish = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.36, radius * 0.36, width + 0.04, 10),
      tireMat
    );
    innerDish.rotation.z = Math.PI / 2;

    const hubCap = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.18, radius * 0.18, width + 0.055, 8),
      rimMat
    );
    hubCap.rotation.z = Math.PI / 2;

    wg.add(tire, rim, innerDish, hubCap);
    return wg;
  }

  /**
   * High-detail TNSTC / Metro Express City Bus facing +Z (toward incoming runner).
   */
  static buildCityBus(textures) {
    const group = new THREE.Group();

    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.85 });
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.12,
      envMapIntensity: 1.5
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      metalness: 0.95,
      roughness: 0.08,
      envMapIntensity: 1.6
    });
    const creamMat = new THREE.MeshStandardMaterial({
      color: 0xf8f4e3,
      roughness: 0.25,
      metalness: 0.15,
      envMapIntensity: 1.25
    });
    const redMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.22,
      metalness: 0.25,
      envMapIntensity: 1.3
    });
    const bumperMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.5, metalness: 0.4 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.08,
      metalness: 0.4,
      transparent: true,
      opacity: 0.65
    });

    const sideMat = textures?.busSide
      ? new THREE.MeshStandardMaterial({
          map: textures.busSide,
          roughness: 0.22,
          metalness: 0.22,
          envMapIntensity: 1.3
        })
      : creamMat;
    const frontMat = textures?.busFront
      ? new THREE.MeshStandardMaterial({
          map: textures.busFront,
          roughness: 0.22,
          metalness: 0.22,
          envMapIntensity: 1.3
        })
      : redMat;
    const rearMat = textures?.busRear
      ? new THREE.MeshStandardMaterial({ map: textures.busRear, roughness: 0.3, metalness: 0.15 })
      : redMat;

    // Multi-material glossy coach body
    const bodyMats = [sideMat, sideMat, creamMat, bumperMat, frontMat, rearMat];
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.96, 2.38, 4.65), bodyMats);
    chassis.position.y = 1.54;
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    group.add(chassis);

    // Aerodynamic sloped front brow & rounded roof crown
    const roofCrown = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.18, 4.46), creamMat);
    roofCrown.position.y = 2.8;
    const frontAero = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.24, 0.45), redMat);
    frontAero.position.set(0, 2.74, 2.15);
    frontAero.rotation.x = 0.35;
    group.add(roofCrown, frontAero);

    // Dual rooftop AC pods with fan vents
    [-0.95, 0.7].forEach((az) => {
      const acPod = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.24, 1.1), chromeMat);
      acPod.position.set(0, 2.98, az);
      const fanGrill = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.26, 12), bumperMat);
      fanGrill.position.set(0, 2.98, az);
      group.add(acPod, fanGrill);
    });

    // Sun visor above panoramic windshield
    const visor = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.14, 0.26), redMat);
    visor.position.set(0, 2.54, 2.36);
    visor.rotation.x = 0.24;
    group.add(visor);

    // Heavy chrome-trimmed front & rear bumpers + side chrome rub rails
    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.24, 0.24), chromeMat);
    frontBumper.position.set(0, 0.44, 2.38);
    const frontPad = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.14, 0.26), bumperMat);
    frontPad.position.set(0, 0.44, 2.39);
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.24, 0.24), chromeMat);
    rearBumper.position.set(0, 0.44, -2.38);
    group.add(frontBumper, frontPad, rearBumper);

    [-0.99, 0.99].forEach((sx) => {
      const rubRail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 4.4), chromeMat);
      rubRail.position.set(sx, 0.9, 0);
      group.add(rubRail);
    });

    // Quad-projector glowing LED headlights + DRL strips!
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb, toneMapped: false });
    const drlMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false });
    const amberMat = new THREE.MeshBasicMaterial({ color: 0xf97316, toneMapped: false });
    [-0.72, 0.72].forEach((lx) => {
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.08), chromeMat);
      housing.position.set(lx, 0.88, 2.33);
      const hl1 = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.09, 10), lampMat);
      hl1.rotation.x = Math.PI / 2;
      hl1.position.set(lx - 0.08, 0.88, 2.34);
      const hl2 = hl1.clone();
      hl2.position.set(lx + 0.08, 0.88, 2.34);
      const drl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.09), drlMat);
      drl.position.set(lx, 0.74, 2.34);
      const ind = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.08), amberMat);
      ind.position.set(lx, 1.04, 2.34);
      group.add(housing, hl1, hl2, drl, ind);
    });

    // Dual-arm articulated side rearview mirrors
    [-1, 1].forEach((side) => {
      const armTop = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.045, 0.045), chromeMat);
      armTop.position.set(side * 1.1, 2.24, 2.26);
      const armBot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.045), chromeMat);
      armBot.position.set(side * 1.08, 1.88, 2.26);
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.34, 0.16), bumperMat);
      mirror.position.set(side * 1.21, 2.06, 2.31);
      const mirrorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.28, 0.11), glassMat);
      mirrorGlass.position.set(side * 1.18, 2.06, 2.24);
      group.add(armTop, armBot, mirror, mirrorGlass);
    });

    // 4 deep-dish alloy wheels + wheel-arch fenders
    [
      [-0.92, 0.38, 1.44],
      [0.92, 0.38, 1.44],
      [-0.92, 0.38, -1.44],
      [0.92, 0.38, -1.44]
    ].forEach(([wx, wy, wz]) => {
      const wheel = this.buildWheel(0.38, 0.24, tireMat, rimMat);
      wheel.position.set(wx, wy, wz);
      group.add(wheel);

      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(0.45, 0.06, 6, 12, Math.PI),
        bumperMat
      );
      arch.rotation.y = Math.PI / 2;
      arch.position.set(wx > 0 ? 1.0 : -1.0, 0.38, wz);
      group.add(arch);
    });

    if (textures?.blobShadow) {
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(2.6, 5.4),
        new THREE.MeshBasicMaterial({
          map: textures.blobShadow,
          transparent: true,
          opacity: 0.78,
          depthWrite: false
        })
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.025;
      group.add(shadow);
    }

    return group;
  }

  /**
   * High-detail glossy Bajaj-RE South Indian Auto-Rickshaw facing -Z (forward).
   */
  static buildAutoRickshaw(textures, { openInterior = false } = {}) {
    const group = new THREE.Group();

    const yellowGlossMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.14,
      metalness: 0.22,
      envMapIntensity: 1.45
    });
    const blackBodyMat = new THREE.MeshStandardMaterial({ color: 0x16181d, roughness: 0.48, metalness: 0.2 });
    const canvasMat = new THREE.MeshStandardMaterial({ color: 0x1e2028, roughness: 0.88 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.85 });
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.9,
      roughness: 0.14,
      envMapIntensity: 1.5
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      metalness: 0.95,
      roughness: 0.06,
      envMapIntensity: 1.65
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xa5f3fc,
      roughness: 0.08,
      metalness: 0.25,
      transparent: true,
      opacity: openInterior ? 0.34 : 0.56
    });
    const frontFaceMat = textures?.autoFront
      ? new THREE.MeshStandardMaterial({
          map: textures.autoFront,
          roughness: 0.16,
          metalness: 0.2,
          envMapIntensity: 1.4
        })
      : yellowGlossMat;

    // Chassis floor pan + chrome side step-bars
    const floorPan = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.14, 2.08), blackBodyMat);
    floorPan.position.set(0, 0.32, 0.05);
    group.add(floorPan);

    [-0.74, 0.74].forEach((sx) => {
      const stepBar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.35, 8), chromeMat);
      stepBar.rotation.x = Math.PI / 2;
      stepBar.position.set(sx, 0.3, 0.1);
      group.add(stepBar);
    });

    // Glossy side body panels + lower black skirts + chrome trim strip
    [-0.65, 0.65].forEach((sx) => {
      const sidePanel = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.56, 1.5), yellowGlossMat);
      sidePanel.position.set(sx, 0.65, 0.28);
      sidePanel.castShadow = true;

      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 1.52), blackBodyMat);
      skirt.position.set(sx, 0.42, 0.28);

      const chromeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.045, 1.46), chromeMat);
      chromeTrim.position.set(sx, 0.68, 0.28);
      group.add(sidePanel, skirt, chromeTrim);
    });

    // Rear engine hood + chrome bumper + glowing LED tail-light bars
    const rearPanel = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.64, 0.36), yellowGlossMat);
    rearPanel.position.set(0, 0.68, 0.9);
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.12, 0.14), chromeMat);
    rearBumper.position.set(0, 0.38, 1.12);
    group.add(rearPanel, rearBumper);

    const tailRedMat = new THREE.MeshBasicMaterial({ color: 0xff2a4b, toneMapped: false });
    const amberLedMat = new THREE.MeshBasicMaterial({ color: 0xf97316, toneMapped: false });
    [-0.5, 0.5].forEach((tx) => {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.07), tailRedMat);
      tl.position.set(tx, 0.56, 1.1);
      const ind = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.07), amberLedMat);
      ind.position.set(tx * 1.24, 0.56, 1.1);
      group.add(tl, ind);
    });

    // Sculpted curved front nose fairing + textured cowl
    const frontCowl = new THREE.Mesh(
      new THREE.BoxGeometry(1.04, 0.72, 0.56),
      [yellowGlossMat, yellowGlossMat, yellowGlossMat, blackBodyMat, yellowGlossMat, frontFaceMat]
    );
    frontCowl.position.set(0, 0.76, -0.78);
    frontCowl.rotation.x = 0.2;
    frontCowl.castShadow = true;

    const curvedNose = new THREE.Mesh(
      new THREE.CylinderGeometry(0.51, 0.54, 0.68, 14, 1, false, Math.PI * 0.5, Math.PI),
      yellowGlossMat
    );
    curvedNose.rotation.x = 0.2;
    curvedNose.scale.set(1.0, 1.0, 0.45);
    curvedNose.position.set(0, 0.76, -0.94);
    group.add(frontCowl, curvedNose);

    // Front suspension fork struts + arched fender + chrome mudguard trim
    [-0.14, 0.14].forEach((fx) => {
      const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 8), chromeMat);
      fork.position.set(fx, 0.42, -0.94);
      fork.rotation.x = 0.2;
      group.add(fork);
    });

    const mudguard = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.26, 14, 1, false, -Math.PI * 0.42, Math.PI * 0.84),
      yellowGlossMat
    );
    mudguard.rotation.z = Math.PI / 2;
    mudguard.position.set(0, 0.34, -0.96);
    group.add(mudguard);

    // Chrome front bull-bar guard + glowing LED headlight + amber blinkers + beam cone!
    const bullBar = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 0.1), chromeMat);
    bullBar.position.set(0, 0.42, -1.14);
    const bullLoop = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.028, 8, 14, Math.PI), chromeMat);
    bullLoop.position.set(0, 0.44, -1.16);

    const hlBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 16), chromeMat);
    hlBezel.rotation.x = Math.PI / 2;
    hlBezel.position.set(0, 0.8, -1.1);
    const hlBulb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 0.11, 14),
      new THREE.MeshBasicMaterial({ color: 0xfffbeb, toneMapped: false })
    );
    hlBulb.rotation.x = Math.PI / 2;
    hlBulb.position.set(0, 0.8, -1.11);

    // Subtle soft headlight beam cone
    if (!openInterior) {
      const beam = new THREE.Mesh(
        new THREE.ConeGeometry(0.65, 2.2, 12, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xfef9c3,
          transparent: true,
          opacity: 0.12,
          side: THREE.DoubleSide,
          depthWrite: false
        })
      );
      beam.rotation.x = -Math.PI / 2;
      beam.position.set(0, 0.72, -2.2);
      group.add(beam);
    }

    [-0.42, 0.42].forEach((bx) => {
      const blinker = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.07), amberLedMat);
      blinker.position.set(bx, 0.8, -1.07);
      group.add(blinker);
    });
    group.add(bullBar, bullLoop, hlBezel, hlBulb);

    // Chrome-framed sloped windshield + top sun-visor + festive garland inside + side mirrors
    const wsFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.64, 0.07), blackBodyMat);
    wsFrame.position.set(0, 1.32, -0.66);
    wsFrame.rotation.x = 0.28;
    const wsChrome = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.06, 0.09), chromeMat);
    wsChrome.position.set(0, 1.62, -0.58);
    const wsGlass = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.5, 0.09), glassMat);
    wsGlass.position.set(0, 1.32, -0.66);
    wsGlass.rotation.x = 0.28;
    const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.34, 0.03), chromeMat);
    wiper.position.set(0.05, 1.24, -0.71);
    wiper.rotation.z = 0.55;
    group.add(wsFrame, wsChrome, wsGlass, wiper);

    // Decorative yellow/red hanging tassel inside windshield
    [-0.32, 0, 0.32].forEach((gx, idx) => {
      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 7, 7),
        new THREE.MeshBasicMaterial({ color: idx === 1 ? 0xff006e : 0xfacc15 })
      );
      bead.position.set(gx, 1.5, -0.57);
      group.add(bead);
    });

    [-1, 1].forEach((side) => {
      const mArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.03, 0.03), chromeMat);
      mArm.position.set(side * 0.68, 1.24, -0.64);
      const mHead = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.1, 0.05), chromeMat);
      mHead.position.set(side * 0.77, 1.27, -0.64);
      group.add(mArm, mHead);
    });

    // Curved ribbed canvas canopy + chrome rooftop luggage carrier rack
    const roofMain = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.14, 1.68), canvasMat);
    roofMain.position.set(0, 1.72, 0.18);
    const roofCrown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.69, 0.69, 1.66, 12, 1, false, -Math.PI / 2, Math.PI),
      canvasMat
    );
    roofCrown.rotation.x = Math.PI / 2;
    roofCrown.scale.set(1, 1, 0.26);
    roofCrown.position.set(0, 1.78, 0.18);
    group.add(roofMain, roofCrown);

    // Chrome rooftop rack rails
    [-0.45, 0.45].forEach((rx) => {
      const rackRail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.25, 6), chromeMat);
      rackRail.rotation.x = Math.PI / 2;
      rackRail.position.set(rx, 1.94, 0.22);
      group.add(rackRail);
    });
    [-0.36, 0.78].forEach((rz) => {
      const crossRail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.92, 6), chromeMat);
      crossRail.rotation.z = Math.PI / 2;
      crossRail.position.set(0, 1.94, rz);
      group.add(crossRail);
    });

    const pillarGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.85, 6);
    [
      [-0.64, 1.3, 0.96],
      [0.64, 1.3, 0.96],
      [-0.58, 1.32, -0.56],
      [0.58, 1.32, -0.56]
    ].forEach(([px, py, pz]) => {
      const p = new THREE.Mesh(pillarGeo, blackBodyMat);
      p.position.set(px, py, pz);
      group.add(p);
    });

    if (!openInterior) {
      const rearFlap = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.66, 0.08), canvasMat);
      rearFlap.position.set(0, 1.34, 0.98);
      const rearWin = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.26, 0.1), glassMat);
      rearWin.position.set(0, 1.38, 0.98);
      group.add(rearFlap, rearWin);
    }

    const handleBar = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.05), chromeMat);
    handleBar.position.set(0, 1.05, -0.42);
    group.add(handleBar);

    // 3 chrome-rimmed wheels
    const frontWheel = this.buildWheel(0.25, 0.16, tireMat, rimMat);
    frontWheel.position.set(0, 0.25, -0.94);
    const rearL = this.buildWheel(0.26, 0.18, tireMat, rimMat);
    rearL.position.set(-0.68, 0.26, 0.74);
    const rearR = this.buildWheel(0.26, 0.18, tireMat, rimMat);
    rearR.position.set(0.68, 0.26, 0.74);
    group.add(frontWheel, rearL, rearR);

    if (textures?.blobShadow) {
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(1.85, 2.6),
        new THREE.MeshBasicMaterial({
          map: textures.blobShadow,
          transparent: true,
          opacity: 0.75,
          depthWrite: false
        })
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.025;
      group.add(shadow);
    }

    return group;
  }
}
