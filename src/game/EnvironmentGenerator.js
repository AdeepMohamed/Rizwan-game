import * as THREE from 'three';
import { ROAD_WIDTH, SEGMENT_LENGTH, VISIBLE_SEGMENTS, ZONES } from './constants.js';

/**
 * Object-pooled 3-theme procedural street generator:
 * 1) Metro City (New York chrome & glass skyscrapers + Times Square LED boards)
 * 2) Local Market (low-rise colorful bazaar stalls, awnings, marigold garlands)
 * 3) Beach Road (golden sand, shimmering ocean waves, coconut palms, umbrellas)
 *
 * Switches consecutively as you run and smoothly lerps sky/fog/road atmosphere.
 */
export class EnvironmentGenerator {
  constructor(scene, textures) {
    this.scene = scene;
    this.textures = textures;
    this.segments = [];
    this.currentZoneIndex = 0;

    this.targetSkyColor = new THREE.Color(ZONES[0].skyColor);
    this.targetFogColor = new THREE.Color(ZONES[0].fogColor);
    this.targetRoadTint = new THREE.Color(0xffffff);
    this.targetWalkTint = new THREE.Color(0xffffff);
    this.topSkyColors = {
      ny_city: new THREE.Color(0x0b3b75),
      local_market: new THREE.Color(0x9a3412),
      beach_road: new THREE.Color(0x0284c7)
    };

    this.sharedGeos = {
      road: new THREE.PlaneGeometry(ROAD_WIDTH, SEGMENT_LENGTH),
      sidewalk: new THREE.BoxGeometry(3.8, 0.24, SEGMENT_LENGTH),
      ground: new THREE.PlaneGeometry(76, SEGMENT_LENGTH),
      sandStrip: new THREE.PlaneGeometry(18, SEGMENT_LENGTH),
      oceanStrip: new THREE.PlaneGeometry(42, SEGMENT_LENGTH),
      foamStrip: new THREE.PlaneGeometry(5.5, SEGMENT_LENGTH),
      building: new THREE.BoxGeometry(1, 1, 1),
      roofCap: new THREE.BoxGeometry(1.06, 0.25, 1.06),
      upperTier: new THREE.BoxGeometry(0.68, 1, 0.68),
      chromeCrown: new THREE.BoxGeometry(0.45, 1, 0.45),
      chromeTrimPillar: new THREE.BoxGeometry(0.28, 1, 0.28),
      spire: new THREE.CylinderGeometry(0.05, 0.14, 5.2, 8),
      spireBeacon: new THREE.SphereGeometry(0.22, 8, 8),
      neonPanel: new THREE.BoxGeometry(0.24, 3.4, 6.2),
      waterTowerTank: new THREE.CylinderGeometry(0.68, 0.68, 1.35, 10),
      waterTowerRoof: new THREE.ConeGeometry(0.75, 0.6, 10),
      awning: new THREE.BoxGeometry(3.5, 0.18, 6.4),
      canopyPole: new THREE.CylinderGeometry(0.04, 0.04, 2.5, 6),
      stallTable: new THREE.BoxGeometry(1.3, 0.85, 2.8),
      crateBox: new THREE.BoxGeometry(0.55, 0.45, 0.55),
      pole: new THREE.CylinderGeometry(0.08, 0.11, 4.9, 7),
      lampArm: new THREE.BoxGeometry(0.95, 0.1, 0.1),
      lampHead: new THREE.BoxGeometry(0.65, 0.16, 0.35),
      palmSeg: new THREE.CylinderGeometry(0.14, 0.19, 1.65, 8),
      palmFrondBlade: new THREE.BoxGeometry(0.38, 0.05, 2.35),
      coconut: new THREE.SphereGeometry(0.16, 7, 7),
      umbrellaTop: new THREE.ConeGeometry(1.65, 0.68, 8),
      umbrellaPole: new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6),
      loungeBed: new THREE.BoxGeometry(0.85, 0.18, 1.9),
      sailHull: new THREE.BoxGeometry(1.6, 0.55, 4.2),
      sailMast: new THREE.CylinderGeometry(0.05, 0.07, 4.2, 6),
      sailCloth: new THREE.ConeGeometry(1.4, 3.4, 3),
      railBar: new THREE.BoxGeometry(0.12, 0.12, SEGMENT_LENGTH),
      railGlass: new THREE.BoxGeometry(0.06, 0.65, SEGMENT_LENGTH),
      railPost: new THREE.BoxGeometry(0.14, 0.95, 0.14),
      archPost: new THREE.BoxGeometry(0.45, 5.4, 0.45),
      archBeam: new THREE.BoxGeometry(ROAD_WIDTH + 1.4, 0.85, 0.55),
      faceBanner: new THREE.BoxGeometry(5.6, 2.0, 0.22),
      garlandBead: new THREE.SphereGeometry(0.18, 7, 6)
    };

    this.sharedMats = {
      road: new THREE.MeshStandardMaterial({
        map: textures.road,
        roughness: 0.92,
        metalness: 0.0,
        envMapIntensity: 0.05,
        fog: false
      }),
      sidewalk: new THREE.MeshStandardMaterial({
        map: textures.sidewalk,
        roughness: 0.88
      }),
      ground: new THREE.MeshStandardMaterial({ color: 0x223627, roughness: 1 }),
      sand: new THREE.MeshStandardMaterial({ map: textures.beachSand, roughness: 0.95 }),
      ocean: new THREE.MeshStandardMaterial({
        map: textures.oceanWater,
        roughness: 0.12,
        metalness: 0.38,
        envMapIntensity: 1.5
      }),
      oceanFoam: new THREE.MeshBasicMaterial({
        map: textures.oceanFoam,
        transparent: true,
        opacity: 0.9,
        depthWrite: false
      }),
      glassRail: new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: 0.45,
        roughness: 0.1,
        metalness: 0.25
      }),
      coconutGreen: new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.45 }),
      palmLeaf: new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.68 }),
      pole: new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.55, roughness: 0.45 }),
      whiteRail: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 }),
      lampGlow: new THREE.MeshBasicMaterial({ color: 0xfef08a, toneMapped: false }),
      trunk: new THREE.MeshStandardMaterial({ color: 0x7c5338, roughness: 0.9 }),
      canopy: new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.78 }),
      awningStripeRed: new THREE.MeshStandardMaterial({ map: textures.marketAwningStripe, roughness: 0.65 }),
      awningStripeTeal: new THREE.MeshStandardMaterial({ map: textures.marketAwningTeal, roughness: 0.65 }),
      awningRed: new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.65 }),
      awningTeal: new THREE.MeshStandardMaterial({ color: 0x00b4d8, roughness: 0.65 }),
      awningGold: new THREE.MeshStandardMaterial({ color: 0xffb703, roughness: 0.6 }),
      nyNeon1: new THREE.MeshBasicMaterial({ map: textures.nyNeonBoard1 }),
      nyNeon2: new THREE.MeshBasicMaterial({ map: textures.nyNeonBoard2 }),
      bannerPanic: new THREE.MeshBasicMaterial({ map: textures.bannerPanic }),
      bannerHero: new THREE.MeshBasicMaterial({ map: textures.bannerHero }),
      chromePolished: new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        metalness: 0.95,
        roughness: 0.06,
        envMapIntensity: 1.6
      }),
      spireGlow: new THREE.MeshBasicMaterial({ color: 0xff2a4b, toneMapped: false }),
      woodTank: new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.85 }),
      nyTowerMats: [
        new THREE.MeshStandardMaterial({
          map: textures.buildingChrome,
          roughness: 0.12,
          metalness: 0.88,
          envMapIntensity: 1.45
        }),
        new THREE.MeshStandardMaterial({
          map: textures.building1,
          roughness: 0.18,
          metalness: 0.65,
          envMapIntensity: 1.25
        }),
        new THREE.MeshStandardMaterial({
          map: textures.building2,
          roughness: 0.18,
          metalness: 0.65,
          envMapIntensity: 1.25
        }),
        new THREE.MeshStandardMaterial({ map: textures.building3, roughness: 0.68 }),
        new THREE.MeshStandardMaterial({
          map: textures.building4,
          roughness: 0.28,
          metalness: 0.55,
          envMapIntensity: 1.2
        })
      ],
      marketMats: [
        new THREE.MeshStandardMaterial({ map: textures.marketShop, roughness: 0.82 }),
        new THREE.MeshStandardMaterial({ map: textures.marketShop2, roughness: 0.82 })
      ]
    };

    this._initBackdrop();
    this._initPool();
  }

  _initBackdrop() {
    this.backdropGroup = new THREE.Group();

    // Custom GLSL Atmospheric Gradient Sky Dome (zenith -> horizon -> sun scattering)
    this.skyUniforms = {
      uTopColor: { value: new THREE.Color(0x0b3b75) },
      uHorizonColor: { value: new THREE.Color(ZONES[0].fogColor) },
      uSunColor: { value: new THREE.Color(0xfff3b0) },
      uSunDir: { value: new THREE.Vector3(0.16, 0.24, -0.96).normalize() }
    };
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(122, 24, 14),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: this.skyUniforms,
        vertexShader: `
          varying vec3 vWorldDir;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldDir = normalize(position);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 uTopColor;
          uniform vec3 uHorizonColor;
          uniform vec3 uSunColor;
          uniform vec3 uSunDir;
          varying vec3 vWorldDir;
          void main() {
            vec3 d = normalize(vWorldDir);
            float h = clamp(d.y * 1.45, 0.0, 1.0);
            vec3 col = mix(uHorizonColor, uTopColor, pow(h, 0.65));
            float sunAmt = max(dot(d, uSunDir), 0.0);
            col += uSunColor * pow(sunAmt, 14.0) * 0.45;
            gl_FragColor = vec4(col, 1.0);
          }
        `
      })
    );
    this.skyDome = skyDome;
    this.backdropGroup.add(skyDome);

    const sunMesh = new THREE.Mesh(
      new THREE.CircleGeometry(7.5, 24),
      new THREE.MeshBasicMaterial({ color: 0xfff8d6, fog: false, toneMapped: false })
    );
    sunMesh.position.set(16, 22, -98);
    this.backdropGroup.add(sunMesh);

    const halo = new THREE.Mesh(
      new THREE.CircleGeometry(12.5, 24),
      new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.25, fog: false })
    );
    halo.position.set(16, 22, -99);
    this.backdropGroup.add(halo);

    const cloudMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.82,
      fog: false
    });
    this.clouds = [
      [-26, 20, -82, 1.3],
      [-6, 24, -88, 1.0],
      [24, 19, -78, 1.4]
    ].map(([cx, cy, cz, sc]) => {
      const cg = new THREE.Group();
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.5, 1.5), cloudMat);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, 1.5), cloudMat);
      b2.position.set(0.4, 0.9, 0);
      cg.add(b1, b2);
      cg.position.set(cx, cy, cz);
      cg.scale.setScalar(sc);
      this.backdropGroup.add(cg);
      return cg;
    });

    const skySilMat = new THREE.MeshBasicMaterial({ color: 0x1e293b, transparent: true, opacity: 0.62 });
    const spireSilMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.7 });
    this.skylineSilhouettes = [];
    for (let i = -7; i <= 7; i++) {
      if (i === 0) continue;
      const h = 15 + (Math.abs(i * 5) % 9) * 3.0;
      const tower = new THREE.Mesh(new THREE.BoxGeometry(6.2, h, 4.5), skySilMat);
      tower.position.set(i * 7.2, h / 2 - 1, -92);
      this.backdropGroup.add(tower);
      this.skylineSilhouettes.push(tower);
      if (Math.abs(i) % 2 === 1) {
        const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.25, 8, 6), spireSilMat);
        needle.position.set(i * 7.2, h + 3, -92);
        this.backdropGroup.add(needle);
        this.skylineSilhouettes.push(needle);
      }
    }

    this.scene.add(this.backdropGroup);
  }

  _initPool() {
    for (let i = 0; i < VISIBLE_SEGMENTS; i++) {
      const seg = this._createSegmentGroup(i);
      seg.group.position.z = -i * SEGMENT_LENGTH + SEGMENT_LENGTH * 0.5;
      this.scene.add(seg.group);
      this.segments.push(seg);
    }
  }

  _createSegmentGroup(index) {
    const group = new THREE.Group();

    const road = new THREE.Mesh(this.sharedGeos.road, this.sharedMats.road);
    road.rotation.x = -Math.PI / 2;
    road.receiveShadow = true;
    group.add(road);

    const outerGround = new THREE.Mesh(this.sharedGeos.ground, this.sharedMats.ground);
    outerGround.rotation.x = -Math.PI / 2;
    outerGround.position.y = -0.04;
    group.add(outerGround);

    const leftWalk = new THREE.Mesh(this.sharedGeos.sidewalk, this.sharedMats.sidewalk);
    leftWalk.position.set(-(ROAD_WIDTH / 2 + 1.9), 0.12, 0);
    leftWalk.receiveShadow = true;
    const rightWalk = new THREE.Mesh(this.sharedGeos.sidewalk, this.sharedMats.sidewalk);
    rightWalk.position.set(ROAD_WIDTH / 2 + 1.9, 0.12, 0);
    rightWalk.receiveShadow = true;
    group.add(leftWalk, rightWalk);

    const propsGroup = new THREE.Group();
    group.add(propsGroup);

    const seg = { group, propsGroup, outerGround, index };
    this._populateSegmentProps(seg, 0);
    return seg;
  }

  _populateSegmentProps(seg, zoneIdx) {
    const { propsGroup, outerGround } = seg;
    while (propsGroup.children.length > 0) {
      propsGroup.remove(propsGroup.children[0]);
    }

    const themeId = ZONES[zoneIdx].id;

    if (themeId === 'ny_city') {
      outerGround.visible = true;
      this._buildMetroCityProps(seg, propsGroup);
    } else if (themeId === 'local_market') {
      outerGround.visible = true;
      this._buildLocalMarketProps(seg, propsGroup);
    } else {
      // Beach Road: sand + turquoise ocean replace green outer ground
      outerGround.visible = false;
      this._buildBeachRoadProps(seg, propsGroup);
    }
  }

  _buildMetroCityProps(seg, propsGroup) {
    const bMats = this.sharedMats.nyTowerMats;
    for (const side of [-1, 1]) {
      for (let zOff = -6; zOff <= 6; zOff += 12) {
        const seed = Math.abs(seg.index * 5 + zOff + side);
        const h = 16 + (seed % 5) * 4.2;
        const w = 6.2;
        const d = 10.2;
        const bx = side * (ROAD_WIDTH / 2 + 6.9);
        const mat = bMats[Math.abs(seg.index + zOff + (side > 0 ? 1 : 0)) % bMats.length];

        const b = new THREE.Mesh(this.sharedGeos.building, mat);
        b.scale.set(w, h, d);
        b.position.set(bx, h / 2, zOff);
        propsGroup.add(b);

        const cap = new THREE.Mesh(this.sharedGeos.roofCap, this.sharedMats.chromePolished);
        cap.scale.set(w, 1, d);
        cap.position.set(bx, h + 0.12, zOff);
        propsGroup.add(cap);

        if (seed % 3 !== 2) {
          const fin = new THREE.Mesh(this.sharedGeos.chromeTrimPillar, this.sharedMats.chromePolished);
          fin.scale.set(1, h, 1);
          fin.position.set(bx - side * (w / 2), h / 2, zOff + d / 2 - 0.2);
          propsGroup.add(fin);
        }

        if (seed % 2 === 0) {
          const tierH = 5.5 + (seed % 3) * 2;
          const tier = new THREE.Mesh(
            this.sharedGeos.upperTier,
            seed % 4 === 0 ? this.sharedMats.chromePolished : mat
          );
          tier.scale.set(w, tierH, d);
          tier.position.set(bx, h + tierH / 2, zOff);

          const crown = new THREE.Mesh(this.sharedGeos.chromeCrown, this.sharedMats.chromePolished);
          crown.scale.set(w, 2.8, d);
          crown.position.set(bx, h + tierH + 1.4, zOff);

          const spire = new THREE.Mesh(this.sharedGeos.spire, this.sharedMats.chromePolished);
          spire.position.set(bx, h + tierH + 5.2, zOff);
          const beacon = new THREE.Mesh(this.sharedGeos.spireBeacon, this.sharedMats.spireGlow);
          beacon.position.set(bx, h + tierH + 7.8, zOff);
          propsGroup.add(tier, crown, spire, beacon);
        } else {
          const tank = new THREE.Mesh(this.sharedGeos.waterTowerTank, this.sharedMats.woodTank);
          tank.position.set(bx - side * 1.1, h + 1.6, zOff);
          const tRoof = new THREE.Mesh(this.sharedGeos.waterTowerRoof, this.sharedMats.pole);
          tRoof.position.set(bx - side * 1.1, h + 2.55, zOff);
          propsGroup.add(tank, tRoof);
        }

        if ((seg.index + (zOff > 0 ? 1 : 0)) % 2 === 0) {
          const neonMats = [
            this.sharedMats.nyNeon1,
            this.sharedMats.nyNeon2,
            this.sharedMats.bannerHero,
            this.sharedMats.bannerPanic
          ];
          const panel = new THREE.Mesh(
            this.sharedGeos.neonPanel,
            neonMats[Math.abs(seg.index + zOff + side) % neonMats.length]
          );
          panel.position.set(bx - side * (w / 2 + 0.14), 5.6 + (seed % 2) * 3.5, zOff);
          propsGroup.add(panel);
        }
      }

      this._addStreetLight(propsGroup, side);
    }

    if (seg.index % 3 === 0) {
      this._addFaceArchBanner(
        propsGroup,
        seg.index % 2 === 0 ? this.sharedMats.bannerHero : this.sharedMats.bannerPanic
      );
    }
  }

  /**
   * Local Street Market theme: multi-story South Indian bazaar architecture,
   * striped cloth canopies on poles, glowing warm shop interiors, bazaar display stalls,
   * and warm hanging fairy-light + marigold garlands — zero UI clutter.
   */
  _buildLocalMarketProps(seg, propsGroup) {
    const shopMats = this.sharedMats.marketMats;
    const canopyMats = [this.sharedMats.awningStripeRed, this.sharedMats.awningStripeTeal];

    for (const side of [-1, 1]) {
      for (let zOff = -6; zOff <= 6; zOff += 12) {
        const seed = Math.abs(seg.index * 3 + zOff + side);
        const h = 8.4 + (seed % 3) * 1.8;
        const bx = side * (ROAD_WIDTH / 2 + 6.4);

        const shop = new THREE.Mesh(
          this.sharedGeos.building,
          shopMats[seed % shopMats.length]
        );
        shop.scale.set(5.4, h, 10.2);
        shop.position.set(bx, h / 2, zOff);
        propsGroup.add(shop);

        // Ornate roof cornice
        const cornice = new THREE.Mesh(this.sharedGeos.roofCap, this.sharedMats.awningGold);
        cornice.scale.set(5.5, 1.3, 10.4);
        cornice.position.set(bx, h + 0.14, zOff);
        propsGroup.add(cornice);

        // Striped market cloth canopy + support poles
        const canopy = new THREE.Mesh(this.sharedGeos.awning, canopyMats[seed % canopyMats.length]);
        canopy.position.set(side * (ROAD_WIDTH / 2 + 2.3), 2.78, zOff);
        canopy.rotation.z = side * 0.22;
        propsGroup.add(canopy);

        [-2.6, 2.6].forEach((pz) => {
          const cPole = new THREE.Mesh(this.sharedGeos.canopyPole, this.sharedMats.pole);
          cPole.position.set(side * (ROAD_WIDTH / 2 + 0.72), 1.25, zOff + pz);
          propsGroup.add(cPole);
        });

        // Sidewalk wooden bazaar stall table with stacked colorful goods
        const stall = new THREE.Mesh(this.sharedGeos.stallTable, this.sharedMats.woodTank);
        stall.position.set(side * (ROAD_WIDTH / 2 + 2.1), 0.52, zOff);
        const crate1 = new THREE.Mesh(this.sharedGeos.crateBox, this.sharedMats.awningGold);
        crate1.position.set(side * (ROAD_WIDTH / 2 + 2.0), 1.15, zOff - 0.65);
        const crate2 = new THREE.Mesh(this.sharedGeos.crateBox, this.sharedMats.awningRed);
        crate2.position.set(side * (ROAD_WIDTH / 2 + 2.1), 1.15, zOff + 0.65);
        propsGroup.add(stall, crate1, crate2);
      }

      this._addStreetLight(propsGroup, side);
    }

    // Swaying marigold + warm glowing fairy-light bulbs across the bazaar street
    if (seg.index % 2 === 0) {
      for (let i = 0; i < 11; i++) {
        const t = i / 10;
        const x = -ROAD_WIDTH / 2 + t * ROAD_WIDTH;
        const sag = Math.sin(t * Math.PI) * 0.75;
        const mat =
          i % 3 === 0
            ? this.sharedMats.lampGlow
            : i % 2 === 0
              ? this.sharedMats.awningGold
              : this.sharedMats.awningRed;
        const bead = new THREE.Mesh(this.sharedGeos.garlandBead, mat);
        bead.position.set(x, 4.95 - sag, 0);
        propsGroup.add(bead);
      }
    }
  }

  /**
   * Beach Road theme: reflective turquoise ocean with animated surf foam,
   * sailboats, sculpted curved coconut palm trees, chrome/glass promenade railing,
   * striped cabanas, lounge chairs, and coastal lifeguard watchtowers.
   */
  _buildBeachRoadProps(seg, propsGroup) {
    // Right side (+X): Wide golden sandy beach, surf foam shoreline, and reflective ocean
    const sandR = new THREE.Mesh(this.sharedGeos.sandStrip, this.sharedMats.sand);
    sandR.rotation.x = -Math.PI / 2;
    sandR.position.set(ROAD_WIDTH / 2 + 12.2, 0.02, 0);
    propsGroup.add(sandR);

    const ocean = new THREE.Mesh(this.sharedGeos.oceanStrip, this.sharedMats.ocean);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.set(ROAD_WIDTH / 2 + 39, -0.05, 0);
    propsGroup.add(ocean);

    const foam = new THREE.Mesh(this.sharedGeos.foamStrip, this.sharedMats.oceanFoam);
    foam.rotation.x = -Math.PI / 2;
    foam.position.set(ROAD_WIDTH / 2 + 20.6, 0.04, 0);
    propsGroup.add(foam);

    // Left side (-X): Golden coastal sand behind boardwalk
    const sandL = new THREE.Mesh(this.sharedGeos.sandStrip, this.sharedMats.sand);
    sandL.rotation.x = -Math.PI / 2;
    sandL.position.set(-(ROAD_WIDTH / 2 + 12.2), 0.02, 0);
    propsGroup.add(sandL);

    // Sleek Chrome & Glass Seaside Promenade Railing
    const topRail = new THREE.Mesh(this.sharedGeos.railBar, this.sharedMats.chromePolished);
    topRail.position.set(ROAD_WIDTH / 2 + 3.6, 0.96, 0);
    const glassPanel = new THREE.Mesh(this.sharedGeos.railGlass, this.sharedMats.glassRail);
    glassPanel.position.set(ROAD_WIDTH / 2 + 3.6, 0.56, 0);
    propsGroup.add(topRail, glassPanel);
    for (let pz = -8; pz <= 8; pz += 8) {
      const post = new THREE.Mesh(this.sharedGeos.railPost, this.sharedMats.chromePolished);
      post.position.set(ROAD_WIDTH / 2 + 3.6, 0.5, pz);
      propsGroup.add(post);
    }

    // Realistic Sculpted Coconut Palm Trees on both sides
    [-1, 1].forEach((side) => {
      for (let zOff = -6; zOff <= 6; zOff += 12) {
        const px = side * (ROAD_WIDTH / 2 + (side > 0 ? 5.3 : 3.2));
        this._addRealisticPalmTree(propsGroup, px, zOff, side);
      }
      this._addStreetLight(propsGroup, side);
    });

    // Beach Umbrellas + Lounge Chairs on golden sand
    const uMats = [this.sharedMats.awningStripeRed, this.sharedMats.awningStripeTeal, this.sharedMats.awningGold];
    const ux = ROAD_WIDTH / 2 + 9.2;
    const pole = new THREE.Mesh(this.sharedGeos.umbrellaPole, this.sharedMats.whiteRail);
    pole.position.set(ux, 1.3, 0);
    const top = new THREE.Mesh(this.sharedGeos.umbrellaTop, uMats[Math.abs(seg.index) % uMats.length]);
    top.position.set(ux, 2.48, 0);
    const lounger = new THREE.Mesh(this.sharedGeos.loungeBed, this.sharedMats.whiteRail);
    lounger.position.set(ux + 1.1, 0.22, 0.2);
    lounger.rotation.y = -0.35;
    propsGroup.add(pole, top, lounger);

    // Distant Sailboat out on the ocean every 3rd segment
    if (seg.index % 3 === 1) {
      const boatZ = (seg.index % 2 === 0 ? -4 : 5);
      const bx = ROAD_WIDTH / 2 + 29;
      const hull = new THREE.Mesh(this.sharedGeos.sailHull, this.sharedMats.whiteRail);
      hull.position.set(bx, 0.22, boatZ);
      const mast = new THREE.Mesh(this.sharedGeos.sailMast, this.sharedMats.chromePolished);
      mast.position.set(bx, 2.2, boatZ);
      const sail = new THREE.Mesh(this.sharedGeos.sailCloth, this.sharedMats.awningRed);
      sail.position.set(bx, 2.45, boatZ);
      propsGroup.add(hull, mast, sail);
    }

    // Breezy Beach Cabana / Lifeguard Shack on the left
    const shackMat = seg.index % 2 === 0 ? this.sharedMats.marketMats[1] : this.sharedMats.marketMats[0];
    const shack = new THREE.Mesh(this.sharedGeos.building, shackMat);
    shack.scale.set(4.8, 5.2, 8.2);
    shack.position.set(-(ROAD_WIDTH / 2 + 6.8), 2.6, 0);
    const roof = new THREE.Mesh(this.sharedGeos.awning, this.sharedMats.awningStripeTeal);
    roof.position.set(-(ROAD_WIDTH / 2 + 2.6), 2.85, 0);
    roof.rotation.z = -0.22;
    propsGroup.add(shack, roof);
  }

  _addRealisticPalmTree(propsGroup, x, z, side) {
    const lean = side * -0.11;
    // 3 stacked angled trunk segments for organic palm curve
    let curX = x;
    let curY = 0.8;
    for (let s = 0; s < 3; s++) {
      const segMesh = new THREE.Mesh(this.sharedGeos.palmSeg, this.sharedMats.trunk);
      const tilt = lean * (s + 1);
      segMesh.rotation.z = tilt;
      curX += Math.sin(-tilt) * 0.45;
      segMesh.position.set(curX, curY, z);
      propsGroup.add(segMesh);
      curY += 1.48;
    }

    const crownX = curX + side * 0.25;
    const crownY = curY - 0.15;

    // Cluster of green coconuts under fronds
    [
      [-0.16, -0.15, 0.12],
      [0.16, -0.18, 0.12],
      [0, -0.15, -0.16]
    ].forEach(([cx, cy, cz]) => {
      const coco = new THREE.Mesh(this.sharedGeos.coconut, this.sharedMats.coconutGreen);
      coco.position.set(crownX + cx, crownY + cy, z + cz);
      propsGroup.add(coco);
    });

    // 7 radiating arched palm fronds drooping gracefully
    const frondCount = 7;
    for (let f = 0; f < frondCount; f++) {
      const angle = (f / frondCount) * Math.PI * 2;
      const frondPivot = new THREE.Group();
      frondPivot.position.set(crownX, crownY, z);
      frondPivot.rotation.y = angle;
      const blade = new THREE.Mesh(this.sharedGeos.palmFrondBlade, this.sharedMats.palmLeaf);
      blade.position.set(0, -0.12, 1.15);
      blade.rotation.x = 0.34;
      frondPivot.add(blade);
      propsGroup.add(frondPivot);
    }
  }

  _addStreetLight(propsGroup, side) {
    const pole = new THREE.Mesh(this.sharedGeos.pole, this.sharedMats.pole);
    pole.position.set(side * (ROAD_WIDTH / 2 + 0.72), 2.45, 0);
    const arm = new THREE.Mesh(this.sharedGeos.lampArm, this.sharedMats.pole);
    arm.position.set(side * (ROAD_WIDTH / 2 + 0.35), 4.88, 0);
    const lamp = new THREE.Mesh(this.sharedGeos.lampHead, this.sharedMats.lampGlow);
    lamp.position.set(side * (ROAD_WIDTH / 2 - 0.05), 4.8, 0);
    propsGroup.add(pole, arm, lamp);
  }

  _addFaceArchBanner(propsGroup, bannerMat) {
    const leftPost = new THREE.Mesh(this.sharedGeos.archPost, this.sharedMats.awningGold);
    leftPost.position.set(-(ROAD_WIDTH / 2 + 0.45), 2.7, 0);
    const rightPost = new THREE.Mesh(this.sharedGeos.archPost, this.sharedMats.awningGold);
    rightPost.position.set(ROAD_WIDTH / 2 + 0.45, 2.7, 0);
    const topBeam = new THREE.Mesh(this.sharedGeos.archBeam, this.sharedMats.pole);
    topBeam.position.set(0, 5.65, 0);
    const banner = new THREE.Mesh(this.sharedGeos.faceBanner, bannerMat);
    banner.position.set(0, 4.95, 0.28);
    propsGroup.add(leftPost, rightPost, topBeam, banner);
  }

  reset() {
    this.currentZoneIndex = 0;
    this._applyZonePalette(0, true);
    for (let i = 0; i < this.segments.length; i++) {
      const seg = this.segments[i];
      seg.index = i;
      seg.group.position.z = -i * SEGMENT_LENGTH + SEGMENT_LENGTH * 0.5;
      this._populateSegmentProps(seg, 0);
    }
  }

  update(dt, speed, distanceMeters) {
    // Smooth consecutive cycling every 115m: Metro City -> Local Market -> Beach Road -> Metro City...
    const targetZoneIdx = Math.floor(distanceMeters / 115) % ZONES.length;
    if (targetZoneIdx !== this.currentZoneIndex) {
      this.currentZoneIndex = targetZoneIdx;
      this._applyZonePalette(targetZoneIdx, false);
    }

    const lerpAmt = Math.min(1, dt * 1.15);
    if (this.scene.background) {
      this.scene.background.lerp(this.targetSkyColor, lerpAmt);
    }
    if (this.scene.fog) {
      this.scene.fog.color.lerp(this.targetFogColor, lerpAmt);
    }
    if (this.skyUniforms) {
      const topTarget = this.topSkyColors[ZONES[this.currentZoneIndex].id] || this.topSkyColors.ny_city;
      this.skyUniforms.uTopColor.value.lerp(topTarget, lerpAmt);
      this.skyUniforms.uHorizonColor.value.lerp(this.targetFogColor, lerpAmt);
    }
    this.sharedMats.sidewalk.color.lerp(this.targetWalkTint, lerpAmt);

    // Subtle animated ocean wave & surf foam scroll on Beach Road
    if (this.textures?.oceanWater) {
      this.textures.oceanWater.offset.y -= dt * 0.28;
    }
    if (this.textures?.oceanFoam) {
      this.textures.oceanFoam.offset.y -= dt * 0.35;
      this.textures.oceanFoam.offset.x = Math.sin(performance.now() * 0.002) * 0.08;
    }

    // Hide distant skyline towers gradually when on Beach Road for clear ocean horizon
    const onBeach = ZONES[this.currentZoneIndex].id === 'beach_road';
    this.skylineSilhouettes?.forEach((s) => {
      s.visible = !onBeach;
    });

    const tNow = performance.now() * 0.00025;
    this.clouds.forEach((c, i) => {
      c.position.y += Math.sin(tNow + i) * 0.003;
    });

    let minZ = Infinity;
    for (const seg of this.segments) {
      seg.group.position.z += speed * dt;
      if (seg.group.position.z < minZ) minZ = seg.group.position.z;
    }

    for (const seg of this.segments) {
      if (seg.group.position.z > SEGMENT_LENGTH * 1.15) {
        seg.group.position.z = minZ - SEGMENT_LENGTH;
        minZ = seg.group.position.z;
        seg.index += VISIBLE_SEGMENTS;
        this._populateSegmentProps(seg, this.currentZoneIndex);
      }
    }

    return ZONES[this.currentZoneIndex];
  }

  _applyZonePalette(zoneIdx, immediate) {
    const z = ZONES[zoneIdx];
    this.targetSkyColor.setHex(z.skyColor);
    this.targetFogColor.setHex(z.fogColor);
    this.targetWalkTint.setHex(z.id === 'beach_road' ? 0xfbe5a2 : 0xffffff);
    if (immediate) {
      if (this.scene.background) this.scene.background.copy(this.targetSkyColor);
      if (this.scene.fog) this.scene.fog.color.copy(this.targetFogColor);
      this.sharedMats.sidewalk.color.copy(this.targetWalkTint);
    }
  }

  dispose() {
    this.scene.remove(this.backdropGroup);
    for (const seg of this.segments) {
      this.scene.remove(seg.group);
    }
    Object.values(this.sharedGeos).forEach((g) => g.dispose());
    Object.values(this.sharedMats).forEach((m) => {
      if (Array.isArray(m)) m.forEach((im) => im.dispose());
      else m.dispose();
    });
  }
}
