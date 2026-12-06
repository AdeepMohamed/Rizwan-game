import * as THREE from 'three';
import { LANES, POWER_UPS } from './constants.js';
import { VehicleBuilder } from './VehicleBuilder.js';

/**
 * Object-pooled obstacle, coin, power-up, and comedy-event spawner.
 * Ensures every wave has at least one fair, playable route.
 */
export class ObstacleSpawner {
  constructor(scene, textures) {
    this.scene = scene;
    this.textures = textures;
    this.activeObstacles = [];
    this.activeCoins = [];
    this.activePowerUps = [];
    this.activeDecorActors = []; // non-fatal comedy buddies / flying slippers

    this.coinPool = [];
    this.obstaclePool = new Map(); // kind -> array of groups

    this.spawnCursorZ = -34;
    this.nextEventDist = 75;
    this.nextPowerUpDist = 55;

    this._initSharedAssets();
  }

  _initSharedAssets() {
    this.coinGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.08, 16);
    this.coinRimGeo = new THREE.TorusGeometry(0.35, 0.045, 8, 18);
    this.coinMat = new THREE.MeshStandardMaterial({
      color: 0xffc300,
      emissive: 0x7a4f00,
      metalness: 0.82,
      roughness: 0.2
    });

    this.powerUpGeo = new THREE.OctahedronGeometry(0.46, 0);
    this.powerUpRingGeo = new THREE.TorusGeometry(0.68, 0.05, 8, 22);
    this.powerUpBeaconGeo = new THREE.CircleGeometry(0.85, 18);
    this.powerUpBeamGeo = new THREE.CylinderGeometry(0.16, 0.56, 3.8, 12, 1, true);

    // Pre-warm coin pool
    for (let i = 0; i < 45; i++) {
      const cg = new THREE.Group();
      const disc = new THREE.Mesh(this.coinGeo, this.coinMat);
      disc.rotation.x = Math.PI / 2;
      const rim = new THREE.Mesh(this.coinRimGeo, this.coinMat);
      cg.add(disc, rim);
      cg.visible = false;
      this.scene.add(cg);
      this.coinPool.push(cg);
    }
  }

  _acquireCoin() {
    if (this.coinPool.length > 0) {
      const m = this.coinPool.pop();
      m.visible = true;
      return m;
    }
    const cg = new THREE.Group();
    const disc = new THREE.Mesh(this.coinGeo, this.coinMat);
    disc.rotation.x = Math.PI / 2;
    const rim = new THREE.Mesh(this.coinRimGeo, this.coinMat);
    cg.add(disc, rim);
    this.scene.add(cg);
    return cg;
  }

  _releaseCoin(mesh) {
    mesh.visible = false;
    this.coinPool.push(mesh);
  }

  _acquireObstacle(kind) {
    const bucket = this.obstaclePool.get(kind);
    if (bucket && bucket.length > 0) {
      const obj = bucket.pop();
      obj.group.visible = true;
      return obj;
    }
    return this._createObstacleTemplate(kind);
  }

  _releaseObstacle(obs) {
    obs.group.visible = false;
    if (!this.obstaclePool.has(obs.kind)) {
      this.obstaclePool.set(obs.kind, []);
    }
    this.obstaclePool.get(obs.kind).push(obs);
  }

  _createObstacleTemplate(kind) {
    const group = new THREE.Group();
    let halfW = 0.75;
    let halfD = 0.55;
    let minY = 0;
    let maxY = 1.2;
    let dodgeHint = 'dodge';
    let speedFactor = 0;

    if (kind === 'barricade') {
      // Heavy Police/Traffic steel A-frame barricade with hazard stripes & flashing beacons
      const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.4 });
      const plankMat = this.textures?.hazardStripe
        ? new THREE.MeshStandardMaterial({ map: this.textures.hazardStripe, roughness: 0.45 })
        : new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
      const beaconRed = new THREE.MeshBasicMaterial({ color: 0xff2a4b });
      const beaconAmber = new THREE.MeshBasicMaterial({ color: 0xffbe0b });

      [-0.78, 0.78].forEach((lx) => {
        const legF = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.92, 8), steelMat);
        legF.position.set(lx, 0.44, 0.16);
        legF.rotation.x = -0.22;
        const legB = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.92, 8), steelMat);
        legB.position.set(lx, 0.44, -0.16);
        legB.rotation.x = 0.22;
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.56), steelMat);
        foot.position.set(lx, 0.035, 0);
        group.add(legF, legB, foot);
      });

      const topPlank = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.34, 0.12), plankMat);
      topPlank.position.y = 0.72;
      topPlank.castShadow = true;
      const lowerBar = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.12, 0.08), steelMat);
      lowerBar.position.y = 0.36;

      // Twin solar warning beacons on top
      const bL = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.14, 10), beaconRed);
      bL.position.set(-0.74, 0.96, 0);
      const bR = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.14, 10), beaconAmber);
      bR.position.set(0.74, 0.96, 0);

      group.add(topPlank, lowerBar, bL, bR);

      halfW = 0.88;
      halfD = 0.3;
      maxY = 0.96;
      dodgeHint = 'jump';
    } else if (kind === 'overhead') {
      // Illuminated Neon-Framed Gantry Arch (Slide Underneath!)
      const trussMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.4 });
      const boardMat = this.textures?.slideBanner
        ? new THREE.MeshBasicMaterial({ map: this.textures.slideBanner })
        : new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.45 });
      const neonMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
      const cyanNeon = new THREE.MeshBasicMaterial({ color: 0x00d2ff });

      [-1.04, 1.04].forEach((px) => {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 2.75, 10), trussMat);
        pillar.position.set(px, 1.37, 0);
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.14, 10), trussMat);
        base.position.set(px, 0.07, 0);
        const neonStrip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.6, 0.18), cyanNeon);
        neonStrip.position.set(px, 1.3, 0);
        group.add(pillar, base, neonStrip);
      });

      const board = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.9, 0.22), boardMat);
      board.position.y = 1.96;
      const topFrame = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.1, 0.28), neonMat);
      topFrame.position.y = 2.44;
      const botFrame = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.12, 0.28), neonMat);
      botFrame.position.y = 1.47;

      // Dangling warning chevrons below sign
      [-0.6, 0, 0.6].forEach((cx) => {
        const chev = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.2, 4), neonMat);
        chev.rotation.x = Math.PI;
        chev.position.set(cx, 1.32, 0.12);
        group.add(chev);
      });

      group.add(board, topFrame, botFrame);

      halfW = 0.92;
      halfD = 0.3;
      minY = 1.1;
      maxY = 2.5;
      dodgeHint = 'slide';
    } else if (kind === 'auto') {
      const autoModel = VehicleBuilder.buildAutoRickshaw(this.textures, { openInterior: false });
      autoModel.rotation.y = Math.PI; // Face toward incoming runner (+Z)
      group.add(autoModel);

      halfW = 0.76;
      halfD = 1.08;
      maxY = 1.9;
      dodgeHint = 'dodge';
    } else if (kind === 'bus') {
      const busModel = VehicleBuilder.buildCityBus(this.textures);
      group.add(busModel);

      halfW = 0.96;
      halfD = 2.25;
      maxY = 2.9;
      dodgeHint = 'dodge';
    } else if (kind === 'fruit_cart') {
      // Authentic 4-wheeled South Indian Thalluvandi fruit cart with canopy & glossy fruits
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x8d5524, roughness: 0.82 });
      const bambooMat = new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.78 });
      const canopyMat = new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.65 });
      const trimMat = new THREE.MeshStandardMaterial({ color: 0xffb703, roughness: 0.55 });
      const tireMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
      const mangoMat = new THREE.MeshStandardMaterial({ color: 0xffb703, roughness: 0.35 });
      const melonMat = new THREE.MeshStandardMaterial({ color: 0x2a9d8f, roughness: 0.45 });
      const appleMat = new THREE.MeshStandardMaterial({ color: 0xd90429, roughness: 0.35 });

      const bed = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.22, 1.75), woodMat);
      bed.position.y = 0.66;
      bed.castShadow = true;

      // Side rails + push handle
      const railL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 1.75), woodMat);
      railL.position.set(-0.74, 0.88, 0);
      const railR = railL.clone();
      railR.position.x = 0.74;
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 8), bambooMat);
      handle.rotation.z = Math.PI / 2;
      handle.position.set(0, 0.92, 0.95);

      // 4 large spoked cart wheels
      [
        [-0.78, 0.34, 0.62],
        [0.78, 0.34, 0.62],
        [-0.78, 0.34, -0.62],
        [0.78, 0.34, -0.62]
      ].forEach(([wx, wy, wz]) => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 14), tireMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, wy, wz);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.13, 10), woodMat);
        hub.rotation.z = Math.PI / 2;
        hub.position.set(wx, wy, wz);
        group.add(w, hub);
      });

      // Canopy poles + vibrant angled roof
      [
        [-0.72, 1.38, -0.76],
        [0.72, 1.38, -0.76],
        [-0.72, 1.38, 0.76],
        [0.72, 1.38, 0.76]
      ].forEach(([px, py, pz]) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.32, 6), bambooMat);
        pole.position.set(px, py, pz);
        group.add(pole);
      });
      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.1, 1.95), canopyMat);
      roof.position.y = 2.04;
      const valance = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.14, 1.98), trimMat);
      valance.position.y = 1.94;

      // Fruit pyramids (mangoes, watermelons, apples)
      [
        [-0.38, 0.94, -0.35, 0.24, mangoMat],
        [-0.38, 0.94, 0.2, 0.24, mangoMat],
        [0.36, 0.98, -0.2, 0.28, melonMat],
        [0.36, 0.98, 0.35, 0.26, melonMat],
        [0, 0.92, 0, 0.22, appleMat],
        [0, 1.15, -0.1, 0.18, mangoMat]
      ].forEach(([fx, fy, fz, r, fMat]) => {
        const fruit = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), fMat);
        fruit.position.set(fx, fy, fz);
        group.add(fruit);
      });

      group.add(bed, railL, railR, handle, roof, valance);

      halfW = 0.84;
      halfD = 0.88;
      maxY = 2.05;
      dodgeHint = 'dodge';
    } else if (kind === 'aunty') {
      // Aunty in Kanjeevaram silk saree with gold zari, bindi/glasses, jasmine bun, bangles & overflowing market basket
      const sareeMat = this.textures?.sareeSilk
        ? new THREE.MeshStandardMaterial({ map: this.textures.sareeSilk, roughness: 0.45 })
        : new THREE.MeshStandardMaterial({ color: 0x9d0208, roughness: 0.55 });
      const blouseMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.5 });
      const skinMat = new THREE.MeshStandardMaterial({ color: 0xc28a66, roughness: 0.65 });
      const hairMat = new THREE.MeshStandardMaterial({ color: 0x17151a, roughness: 0.85 });
      const jasmineMat = new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.45 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.18 });
      const basketMat = new THREE.MeshStandardMaterial({ color: 0xb07d4f, roughness: 0.82 });

      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.37, 0.88, 16), sareeMat);
      skirt.scale.set(1.06, 1, 0.84);
      skirt.position.y = 0.44;
      skirt.castShadow = true;

      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.46, 14), blouseMat);
      torso.scale.set(1.12, 1, 0.72);
      torso.position.y = 1.1;

      const pallu = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.05, 6, 16, Math.PI * 1.15), sareeMat);
      pallu.rotation.x = Math.PI / 2 - 0.42;
      pallu.position.set(0, 1.16, 0);

      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.072, 0.1, 10), skinMat);
      neck.position.y = 1.38;

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.155, 16, 14), skinMat);
      head.scale.set(0.94, 1.06, 1);
      head.position.y = 1.56;

      // Expressive glasses + red bindi
      const glasses = new THREE.Mesh(
        new THREE.BoxGeometry(0.21, 0.05, 0.03),
        new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.25 })
      );
      glasses.position.set(0, 1.57, 0.15);
      const bindi = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), new THREE.MeshBasicMaterial({ color: 0xdc2626 }));
      bindi.position.set(0, 1.62, 0.155);

      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), hairMat);
      hair.position.set(0, 1.59, -0.02);
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), hairMat);
      bun.position.set(0, 1.56, -0.17);
      const malliPoo = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.025, 6, 12), jasmineMat);
      malliPoo.position.set(0, 1.56, -0.16);

      const armGeo = new THREE.CapsuleGeometry(0.052, 0.34, 5, 8);
      const armL = new THREE.Mesh(armGeo, skinMat);
      armL.position.set(-0.26, 1.05, 0);
      const armR = new THREE.Mesh(armGeo, skinMat);
      armR.position.set(0.26, 1.05, 0);

      const bangles = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 8), goldMat);
      bangles.position.set(-0.26, 0.9, 0);

      // Woven market basket overflowing with fruits/veggies
      const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.28, 12), basketMat);
      basket.position.set(0.34, 0.8, 0.05);
      const veg1 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 7, 7), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
      veg1.position.set(0.32, 0.96, 0.02);
      const veg2 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 7, 7), new THREE.MeshStandardMaterial({ color: 0x22c55e }));
      veg2.position.set(0.38, 0.96, 0.09);

      group.add(
        skirt,
        torso,
        pallu,
        neck,
        head,
        glasses,
        bindi,
        hair,
        bun,
        malliPoo,
        armL,
        armR,
        bangles,
        basket,
        veg1,
        veg2
      );

      halfW = 0.52;
      halfD = 0.45;
      maxY = 1.78;
      dodgeHint = 'dodge';
    } else if (kind === 'slipper') {
      // Sculpted Hawai rubber chappal with contoured footbed, Y-strap & glowing danger halo
      const soleMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.55 });
      const topMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
      const strapMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45 });
      const dangerRingMat = new THREE.MeshBasicMaterial({ color: 0xff2a4b });

      const chappalPivot = new THREE.Group();
      chappalPivot.position.y = 1.08;

      const sole = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.62, 6, 12), soleMat);
      sole.rotation.x = Math.PI / 2;
      sole.scale.set(1.15, 1, 0.26);

      const footbed = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.58, 6, 12), topMat);
      footbed.rotation.x = Math.PI / 2;
      footbed.scale.set(1.1, 1, 0.12);
      footbed.position.y = 0.05;

      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.042, 6, 14, Math.PI), strapMat);
      strap.position.set(0, 0.07, -0.1);

      const dangerHalo = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.035, 6, 20), dangerRingMat);
      dangerHalo.rotation.x = Math.PI / 2;

      chappalPivot.add(sole, footbed, strap, dangerHalo);
      group.add(chappalPivot);

      halfW = 0.56;
      halfD = 0.56;
      minY = 0.55;
      maxY = 1.48;
      dodgeHint = 'slide_or_dodge';
      speedFactor = 0.32;
    } else if (kind === 'surfboard') {
      // Realistic Fiberglass Surfboards on A-frame wooden beach rack (pointed noses, stringers, fins, wax pads)
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.78 });
      const board1Mat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.14, metalness: 0.12 });
      const board2Mat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.14, metalness: 0.12 });
      const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });
      const gripMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });

      // Wooden A-frame stand
      [-0.72, 0.72].forEach((sx) => {
        const legA = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.82, 6), woodMat);
        legA.position.set(sx, 0.4, 0.16);
        legA.rotation.x = -0.3;
        const legB = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.82, 6), woodMat);
        legB.position.set(sx, 0.4, -0.16);
        legB.rotation.x = 0.3;
        group.add(legA, legB);
      });
      const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.65, 6), woodMat);
      crossbar.rotation.z = Math.PI / 2;
      crossbar.position.y = 0.34;
      group.add(crossbar);

      const addBoard = (yPos, zPos, tilt, bMat) => {
        const bg = new THREE.Group();
        const hull = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), bMat);
        hull.scale.set(3.4, 0.16, 1.0); // Sleek long sculpted surfboard!
        const stringer = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.09, 0.03), whiteMat);
        const tailPad = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.095, 0.24), gripMat);
        tailPad.position.x = -0.58;
        const fin = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 4), whiteMat);
        fin.position.set(-0.68, -0.09, 0);
        fin.rotation.x = Math.PI;
        bg.add(hull, stringer, tailPad, fin);
        bg.position.set(0, yPos, zPos);
        bg.rotation.x = tilt;
        group.add(bg);
      };
      addBoard(0.46, 0.08, 0.45, board1Mat);
      addBoard(0.76, -0.06, -0.22, board2Mat);

      halfW = 0.88;
      halfD = 0.34;
      maxY = 0.94;
      dodgeHint = 'jump';
    } else if (kind === 'beach_net') {
      // Realistic Coastal Beach Volleyball Net with alpha braided mesh, sandbags, tension ropes & antennas
      const bambooMat = new THREE.MeshStandardMaterial({ color: 0xc2925e, roughness: 0.75 });
      const sandbagMat = new THREE.MeshStandardMaterial({ color: 0xd6b585, roughness: 0.92 });
      const antennaMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });
      const netMat = this.textures?.beachVolleyNet
        ? new THREE.MeshStandardMaterial({
            map: this.textures.beachVolleyNet,
            transparent: true,
            alphaTest: 0.15,
            side: THREE.DoubleSide,
            roughness: 0.75
          })
        : new THREE.MeshStandardMaterial({ color: 0xf8fafc, wireframe: true });

      [-1.04, 1.04].forEach((px) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 2.55, 10), bambooMat);
        post.position.set(px, 1.27, 0);
        const bag = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), sandbagMat);
        bag.scale.set(1.2, 0.65, 1.1);
        bag.position.set(px, 0.08, 0);
        // Side antenna pole extending above net
        const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.65, 6), antennaMat);
        antenna.position.set(px * 0.94, 2.48, 0);
        group.add(post, bag, antenna);
      });

      const netPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.04, 1.05), netMat);
      netPlane.position.y = 1.72;
      group.add(netPlane);

      halfW = 0.92;
      halfD = 0.25;
      minY = 1.12;
      maxY = 2.45;
      dodgeHint = 'slide';
    } else if (kind === 'coconut_cart') {
      // Realistic Tender Coconut (Elaneer) Cart with spoked wheels, trimmed drinking coconuts + straws, sign & umbrella
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.82 });
      const cocoGreenMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.45 });
      const cocoWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.55 });
      const strawMat = new THREE.MeshBasicMaterial({ color: 0xff006e });
      const coolerMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 });
      const umbrellaMat = this.textures?.marketAwningTeal
        ? new THREE.MeshStandardMaterial({ map: this.textures.marketAwningTeal, roughness: 0.65 })
        : new THREE.MeshStandardMaterial({ color: 0x00b4d8, roughness: 0.55 });
      const tireMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
      const rimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.7, roughness: 0.3 });

      const base = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.48, 1.62), woodMat);
      base.position.y = 0.6;
      base.castShadow = true;

      // Detailed wheels with silver rims
      [
        [-0.78, 0.3, 0.56],
        [0.78, 0.3, 0.56],
        [-0.78, 0.3, -0.56],
        [0.78, 0.3, -0.56]
      ].forEach(([wx, wy, wz]) => {
        const w = VehicleBuilder.buildWheel(0.3, 0.1, tireMat, rimMat);
        w.position.set(wx, wy, wz);
        group.add(w);
      });

      // Front signboard ("FRESH ELANEER - CHILLED")
      if (this.textures?.coconutSign) {
        const sign = new THREE.Mesh(
          new THREE.PlaneGeometry(1.38, 0.36),
          new THREE.MeshBasicMaterial({ map: this.textures.coconutSign })
        );
        sign.position.set(0, 0.6, 0.82);
        group.add(sign);
      }

      // Chilled ice cooler box + green coconuts + trimmed drinking coconuts with straws!
      const cooler = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.44), coolerMat);
      cooler.position.set(-0.42, 1.0, 0.35);
      group.add(cooler);

      for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
          const coco = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), cocoGreenMat);
          coco.scale.set(1, 1.15, 1);
          coco.position.set(i * 0.36 + 0.12, 0.96, j * 0.36 - 0.12);
          group.add(coco);
        }
      }

      // Two freshly chopped drinking coconuts with white top & colorful straws
      [-0.25, 0.08].forEach((cx) => {
        const cutTop = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.08, 10), cocoWhiteMat);
        cutTop.position.set(cx, 1.14, 0.52);
        const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.24, 6), strawMat);
        straw.position.set(cx + 0.03, 1.24, 0.52);
        straw.rotation.z = -0.3;
        group.add(cutTop, straw);
      });

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.65, 6), woodMat);
      pole.position.set(0, 1.65, -0.1);
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.22, 0.48, 8), umbrellaMat);
      canopy.position.set(0, 2.45, -0.1);
      group.add(base, pole, canopy);

      halfW = 0.82;
      halfD = 0.82;
      maxY = 2.45;
      dodgeHint = 'dodge';
    } else if (kind === 'beach_buggy') {
      // Realistic Open-Top Coastal Lifeguard Dune Buggy / Patrol Jeep
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.28, metalness: 0.12 });
      const cageMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38, metalness: 0.25 });
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.78 });
      const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.88 });
      const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.22 });
      const glassMat = new THREE.MeshStandardMaterial({
        color: 0x93c5fd,
        transparent: true,
        opacity: 0.52,
        roughness: 0.1
      });

      const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.48, 2.42), bodyMat);
      chassis.position.y = 0.58;
      chassis.castShadow = true;

      // Sloped front hood + grille bumper + headlights
      const hood = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.28, 0.88), bodyMat);
      hood.position.set(0, 0.84, 0.75);
      hood.rotation.x = 0.14;
      const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.16, 0.18), darkMat);
      bumper.position.set(0, 0.44, 1.24);
      [-0.5, 0.5].forEach((hx) => {
        const hl = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.11, 0.08, 10),
          new THREE.MeshBasicMaterial({ color: 0xfef9c3, toneMapped: false })
        );
        hl.rotation.x = Math.PI / 2;
        hl.position.set(hx, 0.68, 1.22);
        group.add(hl);
      });

      // Angled windshield + bucket seats
      const wsFrame = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.52, 0.06), darkMat);
      wsFrame.position.set(0, 1.16, 0.38);
      wsFrame.rotation.x = -0.35;
      const wsGlass = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.42, 0.08), glassMat);
      wsGlass.position.set(0, 1.16, 0.38);
      wsGlass.rotation.x = -0.35;
      [-0.32, 0.32].forEach((sx) => {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.55, 0.34), darkMat);
        seat.position.set(sx, 0.96, -0.35);
        group.add(seat);
      });

      // Red tubular steel roll cage + roof lifeguard beacon bar
      const cageTop = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.08, 1.38), cageMat);
      cageTop.position.set(0, 1.54, -0.2);
      const lightBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.12, 0.2),
        new THREE.MeshBasicMaterial({ color: 0xff2a4b, toneMapped: false })
      );
      lightBar.position.set(0, 1.64, 0.18);
      [
        [-0.62, 1.22, -0.82],
        [0.62, 1.22, -0.82],
        [-0.62, 1.22, 0.42],
        [0.62, 1.22, 0.42]
      ].forEach(([px, py, pz]) => {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.68, 8), cageMat);
        bar.position.set(px, py, pz);
        group.add(bar);
      });

      // 4 chunky off-road treaded wheels + rear spare tire
      [
        [-0.82, 0.36, 0.84],
        [0.82, 0.36, 0.84],
        [-0.82, 0.36, -0.84],
        [0.82, 0.36, -0.84]
      ].forEach(([wx, wy, wz]) => {
        const wheel = VehicleBuilder.buildWheel(0.36, 0.24, tireMat, rimMat);
        wheel.position.set(wx, wy, wz);
        group.add(wheel);
      });
      const spare = VehicleBuilder.buildWheel(0.32, 0.2, tireMat, rimMat);
      spare.rotation.y = Math.PI / 2;
      spare.position.set(0, 0.78, -1.28);

      group.add(chassis, hood, bumper, wsFrame, wsGlass, cageTop, lightBar, spare);

      halfW = 0.86;
      halfD = 1.22;
      maxY = 1.72;
      dodgeHint = 'dodge';
    } else if (kind === 'beach_ball') {
      // Realistic high-gloss 6-panel striped Beach Ball + shadow
      const ballMat = this.textures?.beachBallTex
        ? new THREE.MeshStandardMaterial({
            map: this.textures.beachBallTex,
            roughness: 0.12,
            metalness: 0.08,
            envMapIntensity: 1.4
          })
        : new THREE.MeshStandardMaterial({ color: 0xff006e, roughness: 0.18 });
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.68, 20, 16), ballMat);
      ball.position.y = 0.72;
      ball.castShadow = true;
      group.add(ball);

      if (this.textures?.blobShadow) {
        const shadow = new THREE.Mesh(
          new THREE.PlaneGeometry(1.3, 1.3),
          new THREE.MeshBasicMaterial({
            map: this.textures.blobShadow,
            transparent: true,
            opacity: 0.75,
            depthWrite: false
          })
        );
        shadow.rotation.x = -Math.PI / 2;
        shadow.position.y = 0.025;
        group.add(shadow);
      }

      halfW = 0.68;
      halfD = 0.68;
      maxY = 1.42;
      dodgeHint = 'dodge';
      speedFactor = 0.18;
    }

    this.scene.add(group);
    return {
      kind,
      group,
      halfW,
      halfD,
      minY,
      maxY,
      dodgeHint,
      speedFactor,
      laneIndex: 1,
      lateralSpeed: 0
    };
  }

  reset() {
    for (const obs of this.activeObstacles) this._releaseObstacle(obs);
    this.activeObstacles = [];

    for (const c of this.activeCoins) this._releaseCoin(c.mesh);
    this.activeCoins = [];

    for (const p of this.activePowerUps) this.scene.remove(p.group);
    this.activePowerUps = [];

    for (const d of this.activeDecorActors) this.scene.remove(d.group);
    this.activeDecorActors = [];

    this.spawnCursorZ = -34;
    this.nextEventDist = 65;
    this.nextPowerUpDist = 45;
  }

  update(dt, speed, distanceMeters, themeId, callbacks, hasActiveTimedPower = false) {
    // Move active obstacles toward player (+Z)
    for (let i = this.activeObstacles.length - 1; i >= 0; i--) {
      const obs = this.activeObstacles[i];
      const extraZ = obs.speedFactor ? speed * obs.speedFactor : 0;
      obs.group.position.z += (speed + extraZ) * dt;

      if (obs.lateralSpeed !== 0) {
        obs.group.position.x += obs.lateralSpeed * dt;
        if (Math.abs(obs.group.position.x) > 3.0) {
          obs.lateralSpeed *= -1;
        }
      }
      if (obs.kind === 'slipper') {
        obs.group.children[0].rotation.y += dt * 11;
      } else if (obs.kind === 'beach_ball') {
        obs.group.children[0].rotation.x += dt * 5.5;
        obs.group.children[0].rotation.z += dt * 1.8;
      }

      if (obs.group.position.z > 14) {
        this._releaseObstacle(obs);
        this.activeObstacles.splice(i, 1);
      }
    }

    // Move & spin coins
    for (let i = this.activeCoins.length - 1; i >= 0; i--) {
      const c = this.activeCoins[i];
      c.mesh.position.z += speed * dt;
      c.mesh.rotation.y += dt * 4.2;
      if (c.mesh.position.z > 12) {
        this._releaseCoin(c.mesh);
        this.activeCoins.splice(i, 1);
      }
    }

    // Move & spin power-ups (bobbing + triple-axis gyro spin + pulsing beam)
    const tPulse = performance.now() * 0.005;
    for (let i = this.activePowerUps.length - 1; i >= 0; i--) {
      const p = this.activePowerUps[i];
      p.group.position.z += speed * dt;
      p.group.position.y = 1.12 + Math.sin(tPulse + i) * 0.16;
      if (p.core) p.core.rotation.y += dt * 3.8;
      if (p.ring1) p.ring1.rotation.z += dt * 4.2;
      if (p.ring2) p.ring2.rotation.x += dt * 3.5;
      if (p.ring3) p.ring3.rotation.y -= dt * 4.5;
      if (p.beacon) {
        const sc = 0.88 + Math.sin(tPulse * 2 + i) * 0.16;
        p.beacon.scale.setScalar(sc);
      }
      if (p.group.position.z > 12) {
        this.scene.remove(p.group);
        this.activePowerUps.splice(i, 1);
      }
    }

    // Move decorative comedy actors (e.g., friend running ahead)
    for (let i = this.activeDecorActors.length - 1; i >= 0; i--) {
      const d = this.activeDecorActors[i];
      d.group.position.z += speed * 0.48 * dt;
      d.group.position.y = Math.abs(Math.sin(performance.now() * 0.015)) * 0.14;
      if (d.group.position.z > 10) {
        this.scene.remove(d.group);
        this.activeDecorActors.splice(i, 1);
      }
    }

    // Advance spawn cursor
    this.spawnCursorZ += speed * dt;
    while (this.spawnCursorZ > -86) {
      this._spawnWave(distanceMeters, themeId, callbacks, hasActiveTimedPower);
      const spacing = Math.max(15.5, 22.5 - speed * 0.22);
      this.spawnCursorZ -= spacing;
    }
  }

  _spawnWave(distanceMeters, themeId, callbacks, hasActiveTimedPower = false) {
    const z = this.spawnCursorZ - 26;

    // Trigger periodic comedy road events!
    if (distanceMeters >= this.nextEventDist) {
      this.nextEventDist = distanceMeters + 58 + Math.random() * 34;
      this._spawnComedyEvent(z, themeId, callbacks);
      return;
    }

    // Distinct obstacle pools per theme!
    let poolKinds;
    if (themeId === 'local_market') {
      poolKinds = ['fruit_cart', 'aunty', 'overhead', 'auto', 'slipper'];
    } else if (themeId === 'beach_road') {
      poolKinds = ['surfboard', 'beach_net', 'coconut_cart', 'beach_buggy', 'beach_ball'];
    } else {
      poolKinds = ['barricade', 'overhead', 'auto', 'bus'];
    }

    const laneOrder = [0, 1, 2].sort(() => Math.random() - 0.5);
    const obstacleCount = distanceMeters > 100 && Math.random() < 0.48 ? 2 : 1;

    for (let i = 0; i < obstacleCount; i++) {
      const laneIdx = laneOrder[i];
      const kind = poolKinds[Math.floor(Math.random() * poolKinds.length)];
      const obs = this._acquireObstacle(kind);
      obs.laneIndex = laneIdx;
      obs.lateralSpeed = 0;
      obs.group.position.set(LANES[laneIdx], 0, z);
      this.activeObstacles.push(obs);

      // Arc of coins over jumpable obstacles
      if ((kind === 'barricade' || kind === 'surfboard') && Math.random() < 0.7) {
        for (let k = -1; k <= 1; k++) {
          const coin = this._acquireCoin();
          coin.position.set(LANES[laneIdx], 1.75 - Math.abs(k) * 0.35, z + k * 1.9);
          this.activeCoins.push({ mesh: coin });
        }
      }
    }

    // Spawn coin trail in the guaranteed safe open lane
    const safeLane = laneOrder[obstacleCount];
    if (Math.random() < 0.75) {
      const count = 3 + Math.floor(Math.random() * 3);
      for (let k = 0; k < count; k++) {
        const coin = this._acquireCoin();
        coin.position.set(LANES[safeLane], 0.75, z - 4 + k * 2.1);
        this.activeCoins.push({ mesh: coin });
      }
    }

    // Spawn one power-up at a time (wait until current timed power finishes + cooldown gap)
    if (!hasActiveTimedPower && this.activePowerUps.length === 0 && distanceMeters >= this.nextPowerUpDist) {
      this.nextPowerUpDist = distanceMeters + 58 + Math.random() * 30;
      const def = POWER_UPS[Math.floor(Math.random() * POWER_UPS.length)];
      this._spawnPowerUpPickup(def, LANES[safeLane], z - 7);
    }
  }

  _spawnComedyEvent(z, themeId, callbacks) {
    const roll = Math.floor(Math.random() * 5);
    const laneIdx = Math.floor(Math.random() * 3);
    const safeLane = (laneIdx + 1) % 3;

    if (roll === 0) {
      // Flying slipper or rolling beach ball
      const obs = this._acquireObstacle(themeId === 'beach_road' ? 'beach_ball' : 'slipper');
      obs.group.position.set(LANES[laneIdx], 0, z - 8);
      obs.lateralSpeed = (Math.random() < 0.5 ? 1 : -1) * 1.4;
      this.activeObstacles.push(obs);
      callbacks?.onComedyEvent?.(
        'slipper',
        themeId === 'beach_road' ? 'Rogue Beach Ball incoming!' : 'Aiyo! Flying chappal incoming!'
      );
    } else if (roll === 1) {
      const obs = this._acquireObstacle(themeId === 'beach_road' ? 'coconut_cart' : 'aunty');
      obs.group.position.set(LANES[laneIdx], 0, z);
      obs.lateralSpeed = themeId === 'beach_road' ? 0 : (laneIdx === 0 ? 1 : -1) * 1.15;
      this.activeObstacles.push(obs);
      callbacks?.onComedyEvent?.(
        'aunty',
        themeId === 'beach_road' ? 'Watch out! Tender Coconut Cart!' : 'Watch out! Aunty crossing!'
      );
    } else if (roll === 2) {
      const obs = this._acquireObstacle(themeId === 'beach_road' ? 'beach_buggy' : 'auto');
      obs.group.position.set(LANES[laneIdx], 0, z - 4);
      obs.speedFactor = 0.25;
      obs.lateralSpeed = 0;
      this.activeObstacles.push(obs);
      callbacks?.onComedyEvent?.(
        'surprise_auto',
        themeId === 'beach_road' ? 'Beep beep! Lifeguard Buggy!' : 'Beep beep! Surprise Auto!'
      );
    } else if (roll === 3) {
      const altLane = (laneIdx + 2) % 3;
      const o1 = this._acquireObstacle(themeId === 'beach_road' ? 'surfboard' : 'fruit_cart');
      o1.group.position.set(LANES[laneIdx], 0, z);
      o1.lateralSpeed = 0;
      const o2 = this._acquireObstacle(themeId === 'beach_road' ? 'beach_net' : 'barricade');
      o2.group.position.set(LANES[altLane], 0, z);
      o2.lateralSpeed = 0;
      this.activeObstacles.push(o1, o2);
      callbacks?.onComedyEvent?.('wedding_band', 'Pick the clear lane fast!');
    } else {
      // Friend shouting ahead while running!
      const friend = this._buildRunningFriend();
      friend.position.set(LANES[safeLane], 0, z);
      this.scene.add(friend);
      this.activeDecorActors.push({ group: friend });
      callbacks?.onComedyEvent?.('friend_shout', 'Friend: "DEI ODU DA! AVALUNGA VARANGA!"');
    }

    // Reward coins in safe lane
    for (let k = 0; k < 4; k++) {
      const coin = this._acquireCoin();
      coin.position.set(LANES[safeLane], 0.75, z + k * 2.0);
      this.activeCoins.push({ mesh: coin });
    }
  }

  _spawnPowerUpPickup(def, x, z) {
    const group = new THREE.Group();
    const coreMat = new THREE.MeshStandardMaterial({
      color: def.hex,
      emissive: def.hex,
      emissiveIntensity: 0.85,
      roughness: 0.15,
      metalness: 0.3
    });
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const ringMat2 = new THREE.MeshBasicMaterial({ color: def.hex });
    const beaconMat = new THREE.MeshBasicMaterial({
      color: def.hex,
      transparent: true,
      opacity: 0.38,
      depthWrite: false
    });
    const beamMat = new THREE.MeshBasicMaterial({
      color: def.hex,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    const core = new THREE.Mesh(this.powerUpGeo, coreMat);
    const ring1 = new THREE.Mesh(this.powerUpRingGeo, ringMat);
    const ring2 = new THREE.Mesh(this.powerUpRingGeo, ringMat2);
    ring2.rotation.y = Math.PI / 2;
    const ring3 = new THREE.Mesh(this.powerUpRingGeo, ringMat);
    ring3.scale.setScalar(1.18);
    ring3.rotation.x = Math.PI / 3;
    const beacon = new THREE.Mesh(this.powerUpBeaconGeo, beaconMat);
    beacon.rotation.x = -Math.PI / 2;
    beacon.position.y = -1.04;
    const beam = new THREE.Mesh(this.powerUpBeamGeo, beamMat);
    beam.position.y = 0.85;

    group.add(core, ring1, ring2, ring3, beacon, beam);
    group.position.set(x, 1.12, z);
    this.scene.add(group);
    this.activePowerUps.push({ def, group, core, ring1, ring2, ring3, beacon });
  }

  _buildRunningFriend() {
    const g = new THREE.Group();
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0x00b4d8, roughness: 0.5 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe2b18d, roughness: 0.6 });
    const jeansMat = new THREE.MeshStandardMaterial({
      map: this.textures?.denimPants || null,
      color: this.textures?.denimPants ? 0xffffff : 0x1e293b,
      roughness: 0.72
    });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });

    const shirt = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.62, 14), shirtMat);
    shirt.scale.set(1.12, 1, 0.7);
    shirt.position.y = 1.08;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), skinMat);
    head.scale.set(0.92, 1.08, 1);
    head.position.y = 1.58;
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.158, 12, 10), hairMat);
    hair.scale.set(0.95, 0.75, 1.0);
    hair.position.set(0, 1.66, 0.02);

    const armGeo = new THREE.CapsuleGeometry(0.048, 0.34, 4, 8);
    const armL = new THREE.Mesh(armGeo, skinMat);
    armL.position.set(-0.28, 1.25, 0);
    armL.rotation.z = 2.4;
    const armR = new THREE.Mesh(armGeo, skinMat);
    armR.position.set(0.28, 1.25, 0);
    armR.rotation.z = -2.4;

    const legGeo = new THREE.CylinderGeometry(0.075, 0.058, 0.68, 10);
    const legL = new THREE.Mesh(legGeo, jeansMat);
    legL.position.set(-0.11, 0.36, 0.08);
    legL.rotation.x = 0.35;
    const legR = new THREE.Mesh(legGeo, jeansMat);
    legR.position.set(0.11, 0.36, -0.08);
    legR.rotation.x = -0.35;

    g.add(shirt, head, hair, armL, armR, legL, legR);
    return g;
  }

  dispose() {
    this.reset();
    for (const c of this.coinPool) this.scene.remove(c);
    this.coinPool = [];
    for (const arr of this.obstaclePool.values()) {
      for (const obs of arr) this.scene.remove(obs.group);
    }
    this.obstaclePool.clear();
    this.coinGeo.dispose();
    this.coinRimGeo.dispose();
    this.coinMat.dispose();
    this.powerUpGeo.dispose();
    this.powerUpRingGeo.dispose();
    this.powerUpBeaconGeo.dispose();
    this.powerUpBeamGeo.dispose();
  }
}
