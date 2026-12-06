import * as THREE from 'three';
import { CHARACTER_SKINS } from './constants.js';

/**
 * Replaceable CharacterLoader.
 *
 * Technical honesty note:
 * A 2D photograph cannot be converted locally into a rigged photorealistic 3D model
 * without external photogrammetry/AI 3D pipelines. Therefore, this loader:
 * 1) Supports loading an external rigged `.glb` model via GLTFLoader when provided.
 * 2) Builds a smooth, anatomically proportioned organic 3D human hero using
 *    sculpted capsules, tapered cylinders, and rounded spheres (no blocky boxes)
 *    styled after the reference photos (navy collared shirt with engraved face emblem,
 *    silver chain, black rectangular glasses, wavy dark hair, moustache, wristwatch).
 */
export class CharacterLoader {
  static async loadPlayerCharacter(skinId = 'navy_classic', textures = null, customGlbUrl = null) {
    if (customGlbUrl) {
      try {
        const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
        const loader = new GLTFLoader();
        const gltf = await loader.loadAsync(customGlbUrl);
        const root = gltf.scene;
        root.traverse((obj) => {
          if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
        });
        return {
          root,
          rig: null,
          mixer: gltf.animations?.length ? new THREE.AnimationMixer(root) : null,
          animations: gltf.animations || [],
          isExternalModel: true
        };
      } catch (err) {
        console.warn('[CharacterLoader] External GLB load failed, using procedural hero:', err);
      }
    }

    return this.buildProceduralHero(skinId, textures);
  }

  static buildProceduralHero(skinId = 'navy_classic', textures = null) {
    const skin = CHARACTER_SKINS.find((s) => s.id === skinId) || CHARACTER_SKINS[0];
    const root = new THREE.Group();

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe7b997, roughness: 0.56 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x141317, roughness: 0.85 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: skin.shirtColor, roughness: 0.58 });
    const cuffMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65 });
    const pantsMat = new THREE.MeshStandardMaterial({
      color: textures?.denimPants ? 0xffffff : skin.pantsColor,
      map: textures?.denimPants || null,
      roughness: 0.72
    });
    const shoeMainMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.42, metalness: 0.15 });
    const shoeSoleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
    const shoeAccentMat = new THREE.MeshStandardMaterial({ color: 0x00d2ff, emissive: 0x004466, roughness: 0.35 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0e0e11, roughness: 0.18, metalness: 0.45 });
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      roughness: 0.06,
      metalness: 0.45,
      envMapIntensity: 1.5,
      transparent: true,
      opacity: 0.4
    });
    const silverMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.08,
      metalness: 0.96,
      envMapIntensity: 1.65
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      roughness: 0.18,
      metalness: 0.92,
      envMapIntensity: 1.5
    });

    // Pelvis / Hips root (y = 0.88)
    const hipsPivot = new THREE.Group();
    hipsPivot.position.y = 0.88;
    root.add(hipsPivot);

    // Rounded anatomical pelvis + belt
    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.2, 0.16, 14), pantsMat);
    pelvis.scale.set(1.12, 1, 0.72);
    pelvis.position.y = 0.02;
    hipsPivot.add(pelvis);

    const belt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.195, 0.195, 0.055, 14),
      new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4 })
    );
    belt.scale.set(1.13, 1, 0.74);
    belt.position.y = 0.09;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.04), goldMat);
    buckle.position.set(0, 0.09, -0.145);
    hipsPivot.add(belt, buckle);

    // Spine / Torso Pivot
    const torsoPivot = new THREE.Group();
    torsoPivot.position.y = 0.1;
    hipsPivot.add(torsoPivot);

    // Sculpted human torso (V-tapered ribcage + natural chest + waist)
    const waistMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.185, 0.26, 14), shirtMat);
    waistMesh.scale.set(1.12, 1, 0.68);
    waistMesh.position.y = 0.13;
    waistMesh.castShadow = true;

    const chestMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.21, 0.36, 16), shirtMat);
    chestMesh.scale.set(1.16, 1, 0.68);
    chestMesh.position.y = 0.42;
    chestMesh.castShadow = true;

    // Rounded upper shoulder yoke
    const shoulderCap = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.34, 8, 14), shirtMat);
    shoulderCap.rotation.z = Math.PI / 2;
    shoulderCap.scale.set(0.95, 1, 0.85);
    shoulderCap.position.y = 0.55;
    shoulderCap.castShadow = true;

    torsoPivot.add(waistMesh, chestMesh, shoulderCap);

    // Engraved Real-Face Emblem on BACK (+Z) & smaller front crest on FRONT (-Z)
    if (textures?.shirtBack) {
      const backPrintMat = new THREE.MeshStandardMaterial({
        map: textures.shirtBack,
        roughness: 0.55
      });
      // Slight cylinder-curved back print patch so it wraps naturally onto the shirt!
      const backPrint = new THREE.Mesh(
        new THREE.CylinderGeometry(0.245, 0.23, 0.36, 12, 1, true, -0.58, 1.16),
        backPrintMat
      );
      backPrint.scale.set(1.16, 1, 0.7);
      backPrint.position.set(0, 0.37, 0.004);
      torsoPivot.add(backPrint);

      const frontCrest = new THREE.Mesh(new THREE.CircleGeometry(0.075, 16), backPrintMat);
      frontCrest.rotation.y = Math.PI;
      frontCrest.position.set(0.13, 0.44, -0.165);
      torsoPivot.add(frontCrest);
    }

    // Folded shirt collar + open V-neck skin + silver chain
    const collarRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.025, 8, 16),
      shirtMat
    );
    collarRim.rotation.x = Math.PI / 2 + 0.15;
    collarRim.position.set(0, 0.61, 0.01);
    const chestSkin = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), skinMat);
    chestSkin.scale.set(0.9, 1.25, 0.7);
    chestSkin.position.set(0, 0.54, -0.105);
    torsoPivot.add(collarRim, chestSkin);

    let chainMesh = null;
    if (skin.hasChain) {
      chainMesh = new THREE.Mesh(
        new THREE.TorusGeometry(0.115, 0.014, 8, 22, Math.PI * 1.12),
        silverMat
      );
      chainMesh.position.set(0, 0.49, -0.155);
      chainMesh.rotation.z = Math.PI * 0.94;
      torsoPivot.add(chainMesh);
    }

    // Smooth cylindrical anatomical neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 0.15, 12), skinMat);
    neck.position.set(0, 0.66, 0);
    torsoPivot.add(neck);

    // Sculpted Realistic Human Head
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.87, 0);
    torsoPivot.add(headGroup);

    // Smooth oval cranium + tapered jawline/chin
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.165, 18, 16), skinMat);
    cranium.scale.set(0.92, 1.12, 1.02);
    cranium.castShadow = true;

    const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), skinMat);
    jaw.scale.set(0.88, 1.02, 0.96);
    jaw.position.set(0, -0.075, -0.02);
    headGroup.add(cranium, jaw);

    // Sculpted Ears
    const earGeo = new THREE.SphereGeometry(0.042, 8, 8);
    const leftEar = new THREE.Mesh(earGeo, skinMat);
    leftEar.scale.set(0.45, 1.25, 0.75);
    leftEar.position.set(-0.152, -0.01, 0.01);
    const rightEar = leftEar.clone();
    rightEar.position.x = 0.152;
    headGroup.add(leftEar, rightEar);

    // Sculpted volumetric wavy hair (overlapping organic spheres)
    const hairGroup = new THREE.Group();
    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.172, 16, 12), hairMat);
    hairCrown.scale.set(0.96, 0.82, 1.06);
    hairCrown.position.set(0, 0.085, 0.015);
    const hairFrontL = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), hairMat);
    hairFrontL.scale.set(1.1, 0.72, 0.95);
    hairFrontL.position.set(-0.055, 0.155, -0.075);
    const hairFrontR = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), hairMat);
    hairFrontR.scale.set(1.1, 0.75, 0.95);
    hairFrontR.position.set(0.055, 0.16, -0.065);
    const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), hairMat);
    hairBack.scale.set(0.92, 1.0, 0.72);
    hairBack.position.set(0, 0.01, 0.095);
    hairGroup.add(hairCrown, hairFrontL, hairFrontR, hairBack);
    headGroup.add(hairGroup);

    // Sculpted facial likeness: curved photo-mapped front face cap + subtle 3D nose & glasses
    const faceTex =
      skinId === 'blue_polo'
        ? textures?.heroFaceSmug
        : skinId === 'headphone_vibe'
          ? textures?.heroFaceVibe
          : textures?.heroFaceNavy;

    if (faceTex) {
      const faceMat = new THREE.MeshStandardMaterial({
        map: faceTex,
        roughness: 0.52,
        metalness: 0.02
      });
      // Centered on -Z (phi = 1.5 * PI), wrapping smoothly across forehead, eyes, moustache & chin
      const faceCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.168, 22, 18, Math.PI * 1.18, Math.PI * 0.64, Math.PI * 0.22, Math.PI * 0.64),
        faceMat
      );
      faceCap.scale.set(0.93, 1.13, 1.03);
      headGroup.add(faceCap);
    } else {
      const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
      const pupilMat = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.25 });
      const lipMat = new THREE.MeshStandardMaterial({ color: 0xc97b6d, roughness: 0.55 });
      [-0.062, 0.062].forEach((ex) => {
        const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.048, 4, 6), hairMat);
        brow.rotation.z = Math.PI / 2;
        brow.position.set(ex, 0.062, -0.155);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), eyeWhiteMat);
        eye.scale.set(1.15, 0.85, 0.55);
        eye.position.set(ex, 0.025, -0.155);
        const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), pupilMat);
        pupil.position.set(ex, 0.025, -0.165);
        headGroup.add(brow, eye, pupil);
      });
      const stache = new THREE.Mesh(new THREE.CapsuleGeometry(0.01, 0.095, 4, 8), hairMat);
      stache.rotation.z = Math.PI / 2;
      stache.position.set(0, -0.068, -0.168);
      const mouth = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.055, 4, 8), lipMat);
      mouth.rotation.z = Math.PI / 2;
      mouth.position.set(0, -0.098, -0.158);
      headGroup.add(stache, mouth);
    }

    // Subtle 3D nose contour for depth
    const nose = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.036, 5, 8), skinMat);
    nose.rotation.x = 0.25;
    nose.position.set(0, -0.015, -0.169);
    headGroup.add(nose);

    // Sleek black rectangular glasses
    if (skin.hasGlasses) {
      const glassGroup = new THREE.Group();
      glassGroup.position.set(0, 0.025, -0.174);
      const leftRim = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.068, 0.014), frameMat);
      leftRim.position.set(-0.066, 0, 0);
      const rightRim = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.068, 0.014), frameMat);
      rightRim.position.set(0.066, 0, 0);
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.014, 0.014), frameMat);
      const leftLens = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.05, 0.018), lensMat);
      leftLens.position.set(-0.066, 0, 0);
      const rightLens = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.05, 0.018), lensMat);
      rightLens.position.set(0.066, 0, 0);
      glassGroup.add(leftRim, rightRim, bridge, leftLens, rightLens);
      headGroup.add(glassGroup);
    }

    if (skin.hasHeadphones) {
      const hpMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.02, 8, 18, Math.PI), hpMat);
      band.position.set(0, 0.08, 0);
      const cupGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.045, 12);
      const leftCup = new THREE.Mesh(cupGeo, hpMat);
      leftCup.rotation.z = Math.PI / 2;
      leftCup.position.set(-0.185, 0.01, 0);
      const rightCup = leftCup.clone();
      rightCup.position.x = 0.185;
      headGroup.add(band, leftCup, rightCup);
    }

    // Smooth organic articulated Arms (rounded shoulder -> tapered sleeve -> elbow sphere -> tapered forearm -> hand)
    const buildArm = (side, withWatch) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.305, 0.54, 0);

      const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 10), shirtMat);
      shoulder.add(deltoid);

      const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.062, 0.25, 10), shirtMat);
      upperArm.position.y = -0.13;
      upperArm.castShadow = true;
      const sleeveCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.045, 10), cuffMat);
      sleeveCuff.position.y = -0.24;
      shoulder.add(upperArm, sleeveCuff);

      const elbow = new THREE.Group();
      elbow.position.y = -0.28;
      shoulder.add(elbow);

      const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), skinMat);
      elbow.add(elbowJoint);

      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.045, 0.24, 10), skinMat);
      forearm.position.y = -0.12;
      forearm.castShadow = true;
      elbow.add(forearm);

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.054, 10, 10), skinMat);
      hand.scale.set(0.85, 1.35, 0.68);
      hand.position.y = -0.265;
      elbow.add(hand);

      if (withWatch) {
        const watch = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.04, 10), goldMat);
        watch.position.y = -0.21;
        elbow.add(watch);
      }

      torsoPivot.add(shoulder);
      return { shoulder, elbow };
    };

    const leftArm = buildArm(-1, true);
    const rightArm = buildArm(1, false);

    // Smooth organic articulated Legs (rounded hip -> muscular thigh -> knee sphere -> tapered calf -> sleek sneaker)
    const buildLeg = (side) => {
      const hip = new THREE.Group();
      hip.position.set(side * 0.125, 0, 0);

      const hipJoint = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), pantsMat);
      hip.add(hipJoint);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.096, 0.074, 0.39, 12), pantsMat);
      thigh.position.y = -0.2;
      thigh.castShadow = true;
      hip.add(thigh);

      const knee = new THREE.Group();
      knee.position.y = -0.4;
      hip.add(knee);

      const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.074, 10, 10), pantsMat);
      knee.add(kneeJoint);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.056, 0.35, 12), pantsMat);
      shin.position.y = -0.18;
      shin.castShadow = true;
      knee.add(shin);

      // Sleek rounded athletic sneaker
      const shoeGroup = new THREE.Group();
      shoeGroup.position.set(0, -0.39, -0.04);
      const shoeUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.14, 6, 10), shoeMainMat);
      shoeUpper.rotation.x = Math.PI / 2;
      shoeUpper.scale.set(1.08, 1, 0.85);
      shoeUpper.position.y = 0.025;

      const shoeSole = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.15, 6, 10), shoeSoleMat);
      shoeSole.rotation.x = Math.PI / 2;
      shoeSole.scale.set(1.12, 1, 0.42);
      shoeSole.position.y = -0.025;

      const shoeAccent = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.012, 6, 12), shoeAccentMat);
      shoeAccent.rotation.y = Math.PI / 2;
      shoeAccent.position.set(0, 0.025, 0.02);

      shoeGroup.add(shoeUpper, shoeSole, shoeAccent);
      knee.add(shoeGroup);

      hipsPivot.add(hip);
      return { hip, knee };
    };

    const leftLeg = buildLeg(-1);
    const rightLeg = buildLeg(1);

    return {
      root,
      rig: {
        hipsPivot,
        torsoPivot,
        headGroup,
        hairGroup,
        chainMesh,
        leftShoulder: leftArm.shoulder,
        leftElbow: leftArm.elbow,
        rightShoulder: rightArm.shoulder,
        rightElbow: rightArm.elbow,
        leftHip: leftLeg.hip,
        leftKnee: leftLeg.knee,
        rightHip: rightLeg.hip,
        rightKnee: rightLeg.knee
      },
      mixer: null,
      animations: [],
      isExternalModel: false
    };
  }
}
