import * as THREE from 'three';

/**
 * Generates crisp, lightweight procedural Canvas textures once at startup.
 * Zero network fetches, tiny memory footprint (mobile-safe), big visual upgrade!
 */
export class ProceduralTextures {
  static createAll(maxAnisotropy = 4) {
    const map = {
      road: this.makeRoadTexture(),
      roadRoughness: this.makeRoadRoughnessTexture(),
      sidewalk: this.makeSidewalkTexture(),
      building1: this.makeNYGlassTowerTexture('#0f2942', '#38bdf8', '#fde047'),
      building2: this.makeNYGlassTowerTexture('#1e1b4b', '#818cf8', '#f472b6'),
      building3: this.makeNYBrickTowerTexture('#7c2d12', '#d6d3d1'),
      building4: this.makeNYArtDecoTexture('#cbd5e1', '#1e293b'),
      buildingChrome: this.makeNYChromeTowerTexture(),
      cityEnvEquirect: this.makeCityEnvEquirectTexture(),
      nyNeonBoard1: this.makeTimesSquareTexture('#ff006e', '#ffbe0b', 'TIMES SQ - NO LOVE', '24/7 HEARTBREAK ESCAPE'),
      nyNeonBoard2: this.makeTimesSquareTexture('#00b4d8', '#ffffff', 'BROADWAY EXPRESS', 'SINGLE PASANGA LIVE'),
      signMarket: this.makeSignTexture('#e63946', '#ffb703', 'FRESH JUICE & CHAAT'),
      signCollege: this.makeSignTexture('#1d3557', '#ffd166', 'ENGINEERING COLLEGE RD'),
      signWedding: this.makeSignTexture('#9d0208', '#ffbe0b', 'SHUBHA KALYANA MANDAPAM'),
      busSide: this.makeBusSideTexture(),
      busFront: this.makeBusFrontTexture(),
      busRear: this.makeBusRearTexture(),
      autoFront: this.makeAutoFrontTexture(),
      blobShadow: this.makeBlobShadowTexture(),
      shirtBack: this.makeFaceEmblemTexture({
        bgHex: '#162447',
        ringHex: '#ffb703',
        topText: 'SINGLE KING',
        bottomText: 'THE GREAT ESCAPE',
        imgUrl: '/assets/memes/smug-blue.jpg'
      }),
      bannerPanic: this.makeFaceBannerTexture({
        bgHex: '#9d0208',
        accentHex: '#ffb703',
        headline: 'DEI! AVALA PAARU!',
        subline: 'EX SQUAD ALERT - RUN FASTER',
        imgUrl: '/assets/memes/headphones-vibe.webp',
        crop: { sx: 0.26, sy: 0.20, sw: 0.58, sh: 0.40 }
      }),
      bannerHero: this.makeFaceBannerTexture({
        bgHex: '#0f172a',
        accentHex: '#00d2ff',
        headline: 'NO LOVE. ONLY FREEDOM.',
        subline: 'SPONSORED BY SINGLE PASANGA',
        imgUrl: '/assets/memes/headphones-vibe.webp',
        crop: { sx: 0.16, sy: 0.20, sw: 0.72, sh: 0.50 }
      }),
      hazardStripe: this.makeHazardTexture(),
      slideBanner: this.makeSignTexture('#be123c', '#fde047', 'SLIDE! CHAI & COOL BAR'),
      marketShop: this.makeMarketBuildingTexture('#e76f51', '#ffe8d6', 'SRI MURUGAN BAZAAR'),
      marketShop2: this.makeMarketBuildingTexture('#0f766e', '#fef3c7', 'FILTER COFFEE & CHAAT'),
      marketAwningStripe: this.makeStripedCanopyTexture('#e63946', '#fffbeb'),
      marketAwningTeal: this.makeStripedCanopyTexture('#0096c7', '#ffbe0b'),
      oceanWater: this.makeOceanTexture(),
      oceanFoam: this.makeOceanFoamTexture(),
      beachSand: this.makeSandTexture(),
      beachVolleyNet: this.makeVolleyNetTexture(),
      beachBallTex: this.makeBeachBallTexture(),
      coconutSign: this.makeSignTexture('#14532d', '#fde047', 'FRESH ELANEER - CHILLED'),
      heroFaceNavy: this.makeHeroFaceTexture('/assets/memes/hero-navy.webp', { sx: 0.27, sy: 0.28, sw: 0.45, sh: 0.42 }),
      heroFaceSmug: this.makeHeroFaceTexture('/assets/memes/smug-blue.jpg', { sx: 0.12, sy: 0.16, sw: 0.72, sh: 0.68 }),
      heroFaceVibe: this.makeHeroFaceTexture('/assets/memes/headphones-vibe.webp', { sx: 0.42, sy: 0.25, sw: 0.26, sh: 0.24 }),
      denimPants: this.makeDenimTexture(),
      angryGirlFace: this.makeAngryGirlFaceTexture(),
      kurtiCrimson: this.makeFabricPatternTexture('#e63946', '#ffd166', 'floral'),
      kurtiMagenta: this.makeFabricPatternTexture('#ff006e', '#fde047', 'diamond'),
      kurtiRoyal: this.makeFabricPatternTexture('#7209b7', '#00d2ff', 'stripe'),
      kurtiAmber: this.makeFabricPatternTexture('#fb8500', '#fffbeb', 'floral'),
      kurtiTeal: this.makeFabricPatternTexture('#0096c7', '#ffbe0b', 'diamond'),
      sareeSilk: this.makeFabricPatternTexture('#9d0208', '#fbbf24', 'saree')
    };

    // Apply anisotropic filtering so road, buildings, and signs look razor-sharp on mobile screens
    Object.values(map).forEach((tex) => {
      if (tex && tex.isTexture) {
        tex.anisotropy = maxAnisotropy;
      }
    });
    return map;
  }

  static makeRoadTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext('2d');

    // Deep jet-black highway asphalt base so distant road stays rich black
    const grad = ctx.createLinearGradient(0, 0, 256, 0);
    grad.addColorStop(0, '#050609');
    grad.addColorStop(0.5, '#090b12');
    grad.addColorStop(1, '#050609');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 512);

    // Subtle fine dark aggregate sheen
    for (let i = 0; i < 1200; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 512;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.22)';
      ctx.fillRect(x, y, 2, 3);
    }

    // Polished dark tire lane tracks
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    [52, 128, 204].forEach((lx) => {
      ctx.fillRect(lx - 15, 0, 30, 512);
    });

    // Crisp luminous golden outer edge lines + subtle white inner pin-stripe
    ctx.fillStyle = '#facc15';
    ctx.fillRect(5, 0, 6, 512);
    ctx.fillRect(245, 0, 6, 512);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillRect(14, 0, 2, 512);
    ctx.fillRect(240, 0, 2, 512);

    // Crisp dashed white lane dividers
    ctx.fillStyle = '#f8fafc';
    for (let y = 14; y < 512; y += 64) {
      ctx.fillRect(88, y, 5, 36);
      ctx.fillRect(163, y, 5, 36);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  static makeRoadRoughnessTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext('2d');

    // Low roughness base (dark gray = glossy mirror-like asphalt!)
    ctx.fillStyle = '#383838';
    ctx.fillRect(0, 0, 128, 256);

    // Extra-glossy wet reflection streaks along tire lanes
    for (let i = 0; i < 48; i++) {
      const x = Math.random() * 128;
      const y = Math.random() * 256;
      const rx = 8 + Math.random() * 18;
      const ry = 20 + Math.random() * 48;
      const g = ctx.createRadialGradient(x, y, 2, x, y, ry);
      g.addColorStop(0, 'rgba(8, 8, 8, 0.85)');
      g.addColorStop(1, 'rgba(56, 56, 56, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 2);
    return tex;
  }

  static makeSidewalkTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#d6c3a5';
    ctx.fillRect(0, 0, 128, 256);

    // Interlocking paver lines
    ctx.strokeStyle = 'rgba(80,60,40,0.22)';
    ctx.lineWidth = 2;
    for (let y = 0; y < 256; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(128, y);
      ctx.stroke();
      const offset = (y / 32) % 2 === 0 ? 0 : 16;
      for (let x = offset; x < 128; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 32);
        ctx.stroke();
      }
    }

    // Black/yellow painted curb edge
    for (let y = 0; y < 256; y += 32) {
      ctx.fillStyle = (y / 32) % 2 === 0 ? '#facc15' : '#18181b';
      ctx.fillRect(0, y, 10, 32);
      ctx.fillRect(118, y, 10, 32);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 4);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  static makeBuildingTexture(wallHex, trimHex, shopTitle) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, 256, 256);

    // Horizontal trim bands
    ctx.fillStyle = trimHex;
    ctx.fillRect(0, 0, 256, 16);
    ctx.fillRect(0, 126, 256, 10);

    // Upper floor lit windows
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) {
        const wx = 26 + col * 74;
        const wy = 32 + row * 46;
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(wx - 3, wy - 3, 56, 36);
        ctx.fillStyle = (row + col) % 2 === 0 ? '#fef08a' : '#bae6fd';
        ctx.fillRect(wx, wy, 50, 30);
        // Window grille
        ctx.fillStyle = '#334155';
        ctx.fillRect(wx + 24, wy, 2, 30);
      }
    }

    // Ground floor shop shutter & colorful signboard
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(18, 150, 220, 26);
    ctx.fillStyle = '#ffb703';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(shopTitle, 128, 163);

    // Metal rolling shutter ribs
    ctx.fillStyle = '#64748b';
    ctx.fillRect(28, 182, 200, 74);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (let y = 188; y < 256; y += 8) {
      ctx.fillRect(28, y, 200, 3);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  static makeSignTexture(bgHex, textHex, label) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = textHex;
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 112);

    ctx.fillStyle = textHex;
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 256, 66);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  static makeBusSideTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');

    // Glossy pearl-cream upper & metallic crimson-red lower coach body
    const upperGrad = ctx.createLinearGradient(0, 0, 0, 132);
    upperGrad.addColorStop(0, '#ffffff');
    upperGrad.addColorStop(1, '#f1ebd8');
    ctx.fillStyle = upperGrad;
    ctx.fillRect(0, 0, 512, 132);

    const lowerGrad = ctx.createLinearGradient(0, 132, 0, 256);
    lowerGrad.addColorStop(0, '#dc2626');
    lowerGrad.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = lowerGrad;
    ctx.fillRect(0, 132, 512, 124);

    // Racing metallic gold & dark chrome beltline stripes
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(0, 120, 512, 10);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 130, 512, 8);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 138, 512, 3);

    // Panoramic tinted glass windows with angled sky reflections
    const winGrad = ctx.createLinearGradient(0, 20, 0, 112);
    winGrad.addColorStop(0, '#7dd3fc');
    winGrad.addColorStop(0.4, '#0f172a');
    winGrad.addColorStop(1, '#020617');

    for (let x = 16; x < 485; x += 68) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x, 18, 62, 94);
      ctx.fillStyle = winGrad;
      ctx.fillRect(x + 3, 21, 56, 88);
      // Sleek aluminum pillar + diagonal glare
      ctx.fillStyle = '#64748b';
      ctx.fillRect(x + 29, 21, 3, 88);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.moveTo(x + 5, 22);
      ctx.lineTo(x + 24, 22);
      ctx.lineTo(x + 12, 108);
      ctx.lineTo(x + 3, 108);
      ctx.fill();
    }

    // Folding pneumatic glass doors
    [18, 434].forEach((dx) => {
      ctx.fillStyle = '#450a0a';
      ctx.fillRect(dx, 140, 52, 114);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(dx + 5, 146, 19, 62);
      ctx.fillRect(dx + 28, 146, 19, 62);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(dx + 25, 140, 2, 114);
    });

    // Side livery badge & amber marker lights
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('METRO SUPERFAST - 47A', 256, 182);

    ctx.fillStyle = '#f97316';
    [95, 210, 310, 410].forEach((mx) => ctx.fillRect(mx, 228, 12, 6));

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  static makeBusFrontTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#f8f4e3';
    ctx.fillRect(0, 0, 256, 148);
    const redGrad = ctx.createLinearGradient(0, 148, 0, 256);
    redGrad.addColorStop(0, '#dc2626');
    redGrad.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = redGrad;
    ctx.fillRect(0, 148, 256, 108);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(0, 138, 256, 12);

    // Digital LED destination board
    ctx.fillStyle = '#020617';
    ctx.fillRect(22, 10, 212, 30);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.strokeRect(22, 10, 212, 30);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('47A  BROADWAY EXPRESS', 128, 30);

    // Panoramic tinted windshield + dual wipers + decorative marigold garland inside
    const g = ctx.createLinearGradient(0, 44, 0, 134);
    g.addColorStop(0, '#7dd3fc');
    g.addColorStop(0.45, '#1e3a5f');
    g.addColorStop(1, '#090d16');
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(14, 42, 228, 94);
    ctx.fillStyle = g;
    ctx.fillRect(20, 48, 104, 82);
    ctx.fillRect(132, 48, 104, 82);

    // Garland beads across top of windshield
    for (let x = 28; x <= 228; x += 20) {
      ctx.fillStyle = x % 40 === 0 ? '#f97316' : '#facc15';
      ctx.beginPath();
      ctx.arc(x, 54 + Math.sin(x * 0.05) * 4, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wipers
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(42, 128);
    ctx.lineTo(96, 86);
    ctx.moveTo(154, 128);
    ctx.lineTo(208, 86);
    ctx.stroke();

    // Brushed chrome radiator grille
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(66, 160, 124, 46);
    ctx.fillStyle = '#e2e8f0';
    for (let y = 166; y <= 200; y += 8) {
      ctx.fillRect(72, y, 112, 4);
    }

    // Yellow plate
    ctx.fillStyle = '#facc15';
    ctx.fillRect(82, 220, 92, 22);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('TN 01 N 4209', 128, 235);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  static makeBusRearTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#f8f4e3';
    ctx.fillRect(0, 0, 256, 136);
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(0, 136, 256, 120);
    ctx.fillStyle = '#ffb703';
    ctx.fillRect(0, 130, 256, 12);

    // Rear window
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(36, 36, 184, 72);
    ctx.fillStyle = '#334155';
    ctx.fillRect(42, 42, 172, 60);

    // Classic Indian highway painted slogan
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SOUND HORN â€¢ OK TATA', 128, 172);

    // Tail lights
    [28, 228].forEach((tx) => {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(tx - 14, 188, 28, 16);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(tx - 14, 206, 28, 10);
    });

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  static makeAutoFrontTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    // Classic auto-rickshaw yellow & black lower body
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, 256, 185);
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 185, 256, 71);

    // Classic racing decal & sticker
    ctx.fillStyle = '#18181b';
    ctx.fillRect(86, 8, 84, 26);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.strokeRect(86, 8, 84, 26);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SINGLE KING', 128, 25);

    // Chrome racing stripes flanking headlight
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(92, 42, 72, 6);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(92, 48, 72, 4);

    // Central round headlight housing
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(128, 96, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(128, 96, 25, 0, Math.PI * 2);
    ctx.fill();

    // Amber turn blinkers
    [42, 214].forEach((bx) => {
      ctx.fillStyle = '#f97316';
      ctx.fillRect(bx - 16, 86, 32, 18);
    });

    // Yellow plate
    ctx.fillStyle = '#facc15';
    ctx.fillRect(82, 204, 92, 22);
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('TN 09 G 1430', 128, 219);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  static makeBlobShadowTexture() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    grad.addColorStop(0, 'rgba(0,0,0,0.58)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    const tex = new THREE.CanvasTexture(c);
    return tex;
  }

  /**
   * Draws an engraved/printed portrait emblem for the hero's shirt back.
   * Renders immediately with stylized emblem, then composites the real photo once loaded.
   */
  static makeFaceEmblemTexture({ bgHex, ringHex, topText, bottomText, imgUrl }) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;

    const drawBase = (img) => {
      // Shirt fabric base
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, 256, 256);

      // Subtle fabric weave lines
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      for (let y = 0; y < 256; y += 6) ctx.fillRect(0, y, 256, 2);

      // Outer golden crest ring
      ctx.strokeStyle = ringHex;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(128, 126, 78, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#00d2ff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(128, 126, 86, 0, Math.PI * 2);
      ctx.stroke();

      // Circular engraved portrait cutout
      ctx.save();
      ctx.beginPath();
      ctx.arc(128, 126, 72, 0, Math.PI * 2);
      ctx.clip();
      if (img) {
        ctx.drawImage(img, 54, 48, 148, 158);
        // Subtle screen-print contrast tint so it looks printed onto the shirt
        ctx.fillStyle = 'rgba(255, 183, 3, 0.1)';
        ctx.fillRect(54, 48, 148, 158);
      } else {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(54, 48, 148, 158);
      }
      ctx.restore();

      // Bold top & bottom shirt print ribbons
      ctx.fillStyle = ringHex;
      ctx.fillRect(36, 16, 184, 26);
      ctx.fillStyle = '#111827';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(topText, 128, 29);

      ctx.fillStyle = '#111827';
      ctx.fillRect(28, 212, 200, 24);
      ctx.strokeStyle = ringHex;
      ctx.lineWidth = 2;
      ctx.strokeRect(28, 212, 200, 24);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(bottomText, 128, 224);

      tex.needsUpdate = true;
    };

    drawBase(null);
    if (imgUrl) {
      const image = new Image();
      image.onload = () => drawBase(image);
      image.src = imgUrl;
    }
    return tex;
  }

  /**
   * Builds a colorful South Indian comedy street banner/billboard featuring his real face.
   */
  static makeFaceBannerTexture({ bgHex, accentHex, headline, subline, imgUrl, crop = null }) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 192;
    const ctx = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;

    const drawBanner = (img) => {
      // Vibrant poster gradient background
      const grad = ctx.createLinearGradient(0, 0, 512, 192);
      grad.addColorStop(0, bgHex);
      grad.addColorStop(1, '#18181b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 192);

      // Decorative diagonal cinema stripes
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      for (let x = -40; x < 540; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 20, 0);
        ctx.lineTo(x - 20, 192);
        ctx.lineTo(x - 40, 192);
        ctx.fill();
      }

      // Outer glowing poster border
      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 8;
      ctx.strokeRect(6, 6, 500, 180);

      // Left portrait frame with real face
      ctx.fillStyle = accentHex;
      ctx.fillRect(18, 18, 152, 156);
      if (img) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(24, 24, 140, 144);
        ctx.clip();
        if (crop) {
          ctx.drawImage(
            img,
            img.width * crop.sx,
            img.height * crop.sy,
            img.width * crop.sw,
            img.height * crop.sh,
            24,
            24,
            140,
            144
          );
        } else {
          ctx.drawImage(img, 24, 16, 140, 160);
        }
        ctx.restore();
      } else {
        ctx.fillStyle = '#334155';
        ctx.fillRect(24, 24, 140, 144);
      }

      // Comedy headline & subline on right
      ctx.fillStyle = accentHex;
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(headline, 338, 74);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(190, 114, 296, 36);
      ctx.fillStyle = '#111827';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(subline, 338, 132);

      tex.needsUpdate = true;
    };

    drawBanner(null);
    if (imgUrl) {
      const image = new Image();
      image.onload = () => drawBanner(image);
      image.src = imgUrl;
    }
    return tex;
  }

  static makeHazardTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = '#111827';
    for (let x = -64; x < 320; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 24, 0);
      ctx.lineTo(x - 16, 64);
      ctx.lineTo(x - 40, 64);
      ctx.fill();
    }
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(88, 16, 80, 32);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('POLICE', 128, 32);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  static makeNYGlassTowerTexture(baseHex, skyReflectHex, litHex) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 256, 512);
    grad.addColorStop(0, skyReflectHex);
    grad.addColorStop(0.45, baseHex);
    grad.addColorStop(1, '#0b132b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 512);

    // Curtain-wall glass window grid with randomly lit office suites
    for (let y = 12; y < 496; y += 22) {
      for (let x = 10; x < 246; x += 24) {
        const rand = ((x * 13 + y * 7) % 19) / 19;
        if (rand > 0.72) {
          ctx.fillStyle = litHex;
        } else if (rand > 0.45) {
          ctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
        } else {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
        }
        ctx.fillRect(x, y, 18, 15);
      }
      // Horizontal floor spandrel beam
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, y + 16, 256, 5);
    }

    // Vertical metallic mullions
    ctx.fillStyle = 'rgba(226, 232, 240, 0.32)';
    for (let x = 6; x < 256; x += 24) {
      ctx.fillRect(x, 0, 3, 512);
    }

    // Diagonal glass sky reflection streak
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.beginPath();
    ctx.moveTo(0, 140);
    ctx.lineTo(256, 40);
    ctx.lineTo(256, 95);
    ctx.lineTo(0, 195);
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  static makeNYBrickTowerTexture(brickHex, stoneHex) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext('2d');

    ctx.fillStyle = brickHex;
    ctx.fillRect(0, 0, 256, 512);

    // Limestone cornices
    ctx.fillStyle = stoneHex;
    [0, 140, 280, 410].forEach((cy) => ctx.fillRect(0, cy, 256, 12));

    // Classic Manhattan multi-story lit windows
    for (let y = 24; y < 485; y += 34) {
      for (let x = 20; x < 236; x += 38) {
        ctx.fillStyle = stoneHex;
        ctx.fillRect(x - 2, y - 3, 28, 25);
        const lit = ((x + y) % 3) !== 0;
        ctx.fillStyle = lit ? '#fef08a' : '#1e293b';
        ctx.fillRect(x, y, 24, 20);
        // Window sash crossbars
        ctx.fillStyle = '#334155';
        ctx.fillRect(x + 11, y, 2, 20);
        ctx.fillRect(x, y + 9, 24, 2);
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  static makeNYArtDecoTexture(stoneHex, darkHex) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext('2d');

    ctx.fillStyle = stoneHex;
    ctx.fillRect(0, 0, 256, 512);

    // Vertical Art-Deco fluted limestone piers & recessed dark window bays
    for (let x = 18; x < 238; x += 36) {
      ctx.fillStyle = darkHex;
      ctx.fillRect(x, 12, 22, 488);
      for (let y = 20; y < 490; y += 22) {
        ctx.fillStyle = ((x + y) % 5 === 0) ? '#fde047' : '#38bdf8';
        ctx.fillRect(x + 3, y, 16, 13);
      }
    }

    // Gold Art-Deco crown band at top
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, 0, 256, 18);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  static makeTimesSquareTexture(bgHex, accentHex, title, subtitle) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 246, 118);

    ctx.fillStyle = accentHex;
    ctx.font = 'bold 21px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 128, 46);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(18, 72, 220, 32);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(subtitle, 128, 88);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  static makeNYChromeTowerTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext('2d');

    // Brushed metallic silver-chrome base
    const grad = ctx.createLinearGradient(0, 0, 256, 512);
    grad.addColorStop(0, '#f8fafc');
    grad.addColorStop(0.35, '#cbd5e1');
    grad.addColorStop(0.7, '#94a3b8');
    grad.addColorStop(1, '#e2e8f0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 512);

    // Sleek mirror-glass & polished steel window bands
    for (let y = 10; y < 500; y += 20) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(8, y, 240, 12);
      for (let x = 12; x < 240; x += 26) {
        const isLit = ((x + y) % 7) === 0;
        ctx.fillStyle = isLit ? '#fef08a' : '#38bdf8';
        ctx.fillRect(x, y + 2, 20, 8);
      }
    }

    // Bright chrome vertical fins
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    for (let x = 8; x < 256; x += 52) {
      ctx.fillRect(x, 0, 5, 512);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  static makeCityEnvEquirectTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');

    // Sky-to-ground gradient for crisp real chrome reflections
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 256);
    skyGrad.addColorStop(0, '#0ea5e9');
    skyGrad.addColorStop(0.38, '#7dd3fc');
    skyGrad.addColorStop(0.5, '#fef3c7');
    skyGrad.addColorStop(0.54, '#334155');
    skyGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 512, 256);

    // Bright sun specular hotspot + white clouds
    const sunGrad = ctx.createRadialGradient(340, 82, 4, 340, 82, 55);
    sunGrad.addColorStop(0, 'rgba(255,255,255,1)');
    sunGrad.addColorStop(0.35, 'rgba(254,240,138,0.85)');
    sunGrad.addColorStop(1, 'rgba(254,240,138,0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(280, 20, 120, 120);

    // Subtle neon city reflection streaks along horizon band
    ctx.fillStyle = 'rgba(255, 0, 110, 0.45)';
    ctx.fillRect(40, 128, 35, 16);
    ctx.fillStyle = 'rgba(0, 210, 255, 0.45)';
    ctx.fillRect(180, 126, 48, 18);
    ctx.fillStyle = 'rgba(255, 183, 3, 0.5)';
    ctx.fillRect(400, 126, 42, 18);

    const tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  static makeOceanTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 256, 0);
    grad.addColorStop(0, '#38bdf8');
    grad.addColorStop(0.25, '#0ea5e9');
    grad.addColorStop(1, '#0284c7');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Foam & wave ripples
    ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
    for (let y = 10; y < 256; y += 28) {
      ctx.fillRect(4 + (y % 12), y, 16, 14);
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    for (let y = 16; y < 256; y += 32) {
      ctx.fillRect(40 + (y % 40), y, 90, 4);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  static makeSandTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f3d58d';
    ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(180,130,60,0.14)';
      ctx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /**
   * Crops the user's actual face photo cleanly onto a skin-toned spherical-wrap texture
   * for the 3D hero head so the front face matches his real likeness.
   */
  static makeHeroFaceTexture(imgUrl, crop) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;

    const drawFace = (img) => {
      // Base fair skin tone matching CharacterLoader
      ctx.fillStyle = '#e7b997';
      ctx.fillRect(0, 0, 256, 256);

      if (img) {
        // Soft radial mask so photo edges blend smoothly into 3D cheeks/forehead
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(128, 128, 108, 118, 0, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(
          img,
          img.width * crop.sx,
          img.height * crop.sy,
          img.width * crop.sw,
          img.height * crop.sh,
          16,
          6,
          224,
          244
        );
        ctx.restore();

        // Feather edge blend around oval perimeter
        const edgeGrad = ctx.createRadialGradient(128, 128, 76, 128, 128, 122);
        edgeGrad.addColorStop(0, 'rgba(231, 185, 151, 0)');
        edgeGrad.addColorStop(1, 'rgba(231, 185, 151, 0.92)');
        ctx.fillStyle = edgeGrad;
        ctx.fillRect(0, 0, 256, 256);
      }

      tex.needsUpdate = true;
    };

    drawFace(null);
    if (imgUrl) {
      const image = new Image();
      image.onload = () => drawFace(image);
      image.src = imgUrl;
    }
    return tex;
  }

  static makeMarketBuildingTexture(wallHex, trimHex, shopTitle) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext('2d');

    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, 256, 512);

    // Ornate upper-floor balconies & carved moldings
    ctx.fillStyle = trimHex;
    [0, 155, 315].forEach((y) => ctx.fillRect(0, y, 256, 14));

    // Upper floor warm residential/shop windows with shutters & balconies
    for (let row = 0; row < 2; row++) {
      const wy = 34 + row * 150;
      for (let col = 0; col < 3; col++) {
        const wx = 22 + col * 74;
        ctx.fillStyle = '#334155';
        ctx.fillRect(wx - 4, wy - 4, 58, 74);
        ctx.fillStyle = (row + col) % 2 === 0 ? '#fef08a' : '#bae6fd';
        ctx.fillRect(wx, wy, 50, 66);
        ctx.fillStyle = '#7c2d12';
        ctx.fillRect(wx + 24, wy, 2, 66);
        ctx.fillRect(wx, wy + 32, 50, 2);
      }
      // Balcony iron railing
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(14, wy + 78, 228, 6);
      for (let rx = 20; rx < 238; rx += 16) {
        ctx.fillRect(rx, wy + 60, 4, 22);
      }
    }

    // Bright ground-floor glowing bazaar storefront & signage
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(12, 336, 232, 34);
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 338, 228, 30);
    ctx.fillStyle = '#ffb703';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(shopTitle, 128, 353);

    // Warm lit open shopfront interior glow
    const shopGrad = ctx.createLinearGradient(0, 376, 0, 512);
    shopGrad.addColorStop(0, '#fde047');
    shopGrad.addColorStop(0.45, '#f59e0b');
    shopGrad.addColorStop(1, '#78350f');
    ctx.fillStyle = shopGrad;
    ctx.fillRect(20, 376, 216, 136);

    // Hanging goods & counter silhouette inside shop
    ctx.fillStyle = 'rgba(30, 20, 10, 0.35)';
    ctx.fillRect(20, 464, 216, 48);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  static makeStripedCanopyTexture(col1, col2) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');
    for (let x = 0; x < 256; x += 32) {
      ctx.fillStyle = (x / 32) % 2 === 0 ? col1 : col2;
      ctx.fillRect(x, 0, 32, 128);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(0, 112, 256, 16);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  static makeOceanFoamTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 128, 256);

    // Soft white surf wave edge
    const grad = ctx.createLinearGradient(0, 0, 128, 0);
    grad.addColorStop(0, 'rgba(255,255,255,0.85)');
    grad.addColorStop(0.4, 'rgba(186,230,253,0.45)');
    grad.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 256);

    for (let y = 8; y < 256; y += 22) {
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.arc(16 + (y % 9), y, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  static makeVolleyNetTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 128);

    // Crisp braided white mesh squares
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.92)';
    ctx.lineWidth = 2.5;
    for (let x = 0; x <= 256; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 12);
      ctx.lineTo(x, 116);
      ctx.stroke();
    }
    for (let y = 12; y <= 116; y += 15) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }

    // Bright canvas top & bottom boundary tapes
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, 256, 14);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(0, 114, 256, 14);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  static makeBeachBallTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');
    const colors = ['#ef4444', '#ffffff', '#facc15', '#ffffff', '#0ea5e9', '#ffffff'];
    const w = 256 / colors.length;
    colors.forEach((col, idx) => {
      ctx.fillStyle = col;
      ctx.fillRect(idx * w, 0, w + 1, 128);
    });
    // White polar caps
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 256, 18);
    ctx.fillRect(0, 110, 256, 18);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  static makeDenimTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#1b2233';
    ctx.fillRect(0, 0, 128, 128);
    // Subtle denim twill grain + golden stitch seams
    for (let i = 0; i < 600; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.12)';
      ctx.fillRect(Math.random() * 128, Math.random() * 128, 2, 1);
    }
    ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
    ctx.fillRect(6, 0, 2, 128);
    ctx.fillRect(120, 0, 2, 128);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  static makeFabricPatternTexture(baseHex, accentHex, style = 'floral') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    if (style === 'saree') {
      // Rich Kanjeevaram gold zari borders + diagonal pleats
      ctx.fillStyle = accentHex;
      ctx.fillRect(0, 212, 256, 44);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, 206, 256, 6);
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      for (let x = 0; x < 256; x += 28) {
        ctx.fillRect(x, 0, 4, 206);
      }
    } else if (style === 'diamond') {
      ctx.fillStyle = accentHex;
      for (let y = 18; y < 210; y += 36) {
        for (let x = 18; x < 256; x += 36) {
          ctx.beginPath();
          ctx.moveTo(x, y - 8);
          ctx.lineTo(x + 8, y);
          ctx.lineTo(x, y + 8);
          ctx.lineTo(x - 8, y);
          ctx.fill();
        }
      }
      ctx.fillStyle = accentHex;
      ctx.fillRect(0, 224, 256, 24);
    } else if (style === 'stripe') {
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      for (let x = 12; x < 256; x += 32) {
        ctx.fillRect(x, 0, 8, 220);
      }
      ctx.fillStyle = accentHex;
      ctx.fillRect(0, 220, 256, 28);
    } else {
      // Floral / festive embroidery dots + gold hem border
      for (let y = 24; y < 206; y += 38) {
        for (let x = 24; x < 240; x += 38) {
          ctx.fillStyle = accentHex;
          ctx.beginPath();
          ctx.arc(x, y, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(x, y, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.fillStyle = accentHex;
      ctx.fillRect(0, 224, 256, 24);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  static makeAngryGirlFaceTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    // Warm skin base
    ctx.fillStyle = '#d49a73';
    ctx.fillRect(0, 0, 256, 256);

    // Subtle rosy cheeks
    ctx.fillStyle = 'rgba(230, 57, 70, 0.25)';
    ctx.beginPath();
    ctx.arc(70, 150, 22, 0, Math.PI * 2);
    ctx.arc(186, 150, 22, 0, Math.PI * 2);
    ctx.fill();

    // Red bindi dot on forehead
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(128, 86, 6, 0, Math.PI * 2);
    ctx.fill();

    // Fierce angled angry eyebrows
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(60, 96);
    ctx.lineTo(106, 114);
    ctx.moveTo(196, 96);
    ctx.lineTo(150, 114);
    ctx.stroke();

    // Expressive eyes with winged eyeliner
    [84, 172].forEach((ex) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, 126, 22, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.arc(ex, 126, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 3, 123, 3, 0, Math.PI * 2);
      ctx.fill();
    });

    // Shouting angry mouth ("RIZWAN!")
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.ellipse(128, 186, 22, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(114, 178, 28, 5);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
}
