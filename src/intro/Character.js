/**
 * Character.js — Realistic Anime-Style Procedural Character
 * 
 * A highly detailed character built from Three.js primitives with:
 * - Realistic human proportions with anime influence
 * - Detailed face: eyes with reflections, nose, mouth, jawline
 * - Layered hair with volume and spikes
 * - Hoodie with realistic folds, strings, hood
 * - Fitted jeans with proper leg shape
 * - Detailed sneakers
 * - Matte PBR standard materials
 */
import * as THREE from 'three';

export class Character {
  constructor() {
    this.group = new THREE.Group();
    this.walkSpeed = 3.5;
    this.walkAmplitude = 0.45;
    this.isWalking = true;
    this.walkProgress = 0;
    this.allMaterials = [];
    this.hoodieStrings = [];
    this.pendant = null;

    // ====== MATERIALS ======
    // Skin — warm peachy tone with realistic standard shading
    this.skinMat = new THREE.MeshStandardMaterial({
      color: 0xE8B896,
      roughness: 0.6,
      metalness: 0.05,
      transparent: true, opacity: 1.0,
    });
    this.allMaterials.push(this.skinMat);

    // Skin shadow areas (cheekbones, nose tip)
    this.skinShadowMat = new THREE.MeshStandardMaterial({
      color: 0xD39C75,
      roughness: 0.75,
      metalness: 0.05,
      transparent: true, opacity: 1.0,
    });
    this.allMaterials.push(this.skinShadowMat);

    // Hair — deep dark grey with specular highlights
    this.hairMat = new THREE.MeshStandardMaterial({
      color: 0x18181E,
      roughness: 0.45,
      metalness: 0.05,
      transparent: true, opacity: 1.0,
    });
    this.allMaterials.push(this.hairMat);

    // Hair highlight
    this.hairHighlightMat = new THREE.MeshStandardMaterial({
      color: 0x2A2A38,
      roughness: 0.35,
      metalness: 0.1,
      transparent: true, opacity: 1.0,
    });
    this.allMaterials.push(this.hairHighlightMat);

    // Hoodie — high-quality slate matte cotton
    this.hoodieMat = new THREE.MeshStandardMaterial({
      color: 0x25252F,
      roughness: 0.85,
      metalness: 0.02,
      transparent: true, opacity: 1.0,
    });
    this.allMaterials.push(this.hoodieMat);

    // Hoodie inner/shadow
    this.hoodieInnerMat = new THREE.MeshStandardMaterial({
      color: 0x1A1A22,
      roughness: 0.9,
      metalness: 0.02,
      transparent: true, opacity: 1.0,
    });
    this.allMaterials.push(this.hoodieInnerMat);

    // Jeans — dark indigo denim
    this.jeansMat = new THREE.MeshStandardMaterial({
      color: 0x1F2B45,
      roughness: 0.9,
      metalness: 0.0,
      transparent: true, opacity: 1.0,
    });
    this.allMaterials.push(this.jeansMat);

    // Shoes — leather parts
    this.shoesMat = new THREE.MeshStandardMaterial({
      color: 0x1E1E22,
      roughness: 0.45,
      metalness: 0.1,
      transparent: true, opacity: 1.0,
    });
    this.allMaterials.push(this.shoesMat);

    // Shoe sole
    this.soleMat = new THREE.MeshStandardMaterial({
      color: 0xEAEAEA,
      roughness: 0.6,
      metalness: 0.0,
      transparent: true, opacity: 1.0,
    });
    this.allMaterials.push(this.soleMat);

    // Eye white
    this.eyeWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xFAFAFA, roughness: 0.2, metalness: 0.0, transparent: true, opacity: 1.0,
    });
    this.allMaterials.push(this.eyeWhiteMat);

    // Iris
    this.irisMat = new THREE.MeshStandardMaterial({
      color: 0x3E241E, roughness: 0.3, metalness: 0.0, transparent: true, opacity: 1.0,
    });
    this.allMaterials.push(this.irisMat);

    // Pupil
    this.pupilMat = new THREE.MeshStandardMaterial({
      color: 0x0A0A0A, roughness: 0.9, metalness: 0.0, transparent: true, opacity: 1.0,
    });
    this.allMaterials.push(this.pupilMat);

    // Eye highlight
    this.highlightMat = new THREE.MeshStandardMaterial({
      color: 0xFFFFFF, roughness: 0.05, metalness: 0.9, transparent: true, opacity: 1.0,
    });
    this.allMaterials.push(this.highlightMat);

    // Eyebrow
    this.browMat = new THREE.MeshStandardMaterial({
      color: 0x18181E, roughness: 0.8, metalness: 0.0, transparent: true, opacity: 1.0,
    });
    this.allMaterials.push(this.browMat);

    // Lip
    this.lipMat = new THREE.MeshStandardMaterial({
      color: 0xD89184, roughness: 0.35, metalness: 0.0, transparent: true, opacity: 1.0,
    });
    this.allMaterials.push(this.lipMat);

    // Outline (disabled / legacy outline material support)
    this.outlineMat = new THREE.MeshBasicMaterial({
      color: 0x000000, side: THREE.BackSide,
      transparent: true, opacity: 0.0,
    });
    this.allMaterials.push(this.outlineMat);

    // Hoodie string
    this.stringMat = new THREE.MeshStandardMaterial({
      color: 0xEAEAEA, roughness: 0.8, metalness: 0.0, transparent: true, opacity: 1.0,
    });
    this.allMaterials.push(this.stringMat);

    // Accessories metal (silver/gold)
    this.metalMat = new THREE.MeshStandardMaterial({
      color: 0xDDDDDD,
      roughness: 0.15,
      metalness: 0.9,
      transparent: true, opacity: 1.0,
    });
    this.allMaterials.push(this.metalMat);

    this._buildBody();
    this.group.position.set(0, 0, -12); // Snappy starting position
    this.group.scale.setScalar(0.55);
  }

  _outline(mesh, s = 1.04) {
    // Outlines disabled for realistic shading
  }

  // ====================================================
  // BUILD THE FULL BODY
  // ====================================================
  _buildBody() {
    this._buildHead();
    this._buildNeck();
    this._buildTorso();
    this._buildArms();
    this._buildLegs();
    this._buildShoes();
  }

  // ------ HEAD ------
  _buildHead() {
    const hg = new THREE.Group();

    // Skull — slightly elongated sphere
    const skullGeo = new THREE.SphereGeometry(0.29, 32, 24);
    skullGeo.scale(1.0, 1.12, 0.95);
    const skull = new THREE.Mesh(skullGeo, this.skinMat);
    skull.castShadow = true;
    this._outline(skull, 1.025);
    hg.add(skull);

    // Jaw — gives a defined chin
    const jawGeo = new THREE.SphereGeometry(0.22, 20, 14);
    jawGeo.scale(0.9, 0.55, 0.82);
    const jaw = new THREE.Mesh(jawGeo, this.skinMat);
    jaw.position.set(0, -0.22, 0.04);
    hg.add(jaw);

    // Cheekbones
    const cheekGeo = new THREE.SphereGeometry(0.08, 10, 8);
    cheekGeo.scale(1, 0.7, 0.6);
    [-1, 1].forEach(side => {
      const cheek = new THREE.Mesh(cheekGeo, this.skinShadowMat);
      cheek.position.set(side * 0.18, -0.06, 0.18);
      hg.add(cheek);
    });

    // Nose bridge + tip
    const noseBridgeGeo = new THREE.CapsuleGeometry(0.025, 0.08, 4, 6);
    const noseBridge = new THREE.Mesh(noseBridgeGeo, this.skinMat);
    noseBridge.position.set(0, 0.0, 0.27);
    noseBridge.rotation.x = 0.15;
    hg.add(noseBridge);

    const noseTipGeo = new THREE.SphereGeometry(0.035, 10, 8);
    noseTipGeo.scale(0.9, 0.7, 1.1);
    const noseTip = new THREE.Mesh(noseTipGeo, this.skinShadowMat);
    noseTip.position.set(0, -0.06, 0.28);
    hg.add(noseTip);

    // Nostrils
    const nostrilGeo = new THREE.SphereGeometry(0.015, 6, 4);
    [-1, 1].forEach(side => {
      const nostril = new THREE.Mesh(nostrilGeo, this.skinShadowMat);
      nostril.position.set(side * 0.025, -0.075, 0.27);
      hg.add(nostril);
    });

    // EYES
    this._buildEye(hg, -0.105, 0.02, 0.23, false);
    this._buildEye(hg, 0.105, 0.02, 0.23, true);

    // Eyebrows
    this._buildEyebrow(hg, -0.105, 0.11, 0.25, false);
    this._buildEyebrow(hg, 0.105, 0.11, 0.25, true);

    // Upper eyelids (adds depth)
    const lidGeo = new THREE.SphereGeometry(0.06, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.4);
    lidGeo.scale(1.2, 0.5, 0.5);
    [-1, 1].forEach((side, i) => {
      const lid = new THREE.Mesh(lidGeo, this.skinShadowMat);
      lid.position.set(side * 0.105, 0.05, 0.24);
      lid.rotation.x = -0.15;
      hg.add(lid);
    });

    // Mouth
    const mouthGeo = new THREE.TorusGeometry(0.035, 0.01, 6, 14, Math.PI);
    const mouth = new THREE.Mesh(mouthGeo, this.lipMat);
    mouth.position.set(0, -0.13, 0.265);
    mouth.rotation.z = Math.PI;
    mouth.rotation.x = 0.05;
    hg.add(mouth);

    // Lower lip
    const lowerLipGeo = new THREE.SphereGeometry(0.035, 10, 6);
    lowerLipGeo.scale(1.2, 0.4, 0.5);
    const lowerLip = new THREE.Mesh(lowerLipGeo, this.lipMat);
    lowerLip.position.set(0, -0.15, 0.26);
    hg.add(lowerLip);

    // Ears
    const earGeo = new THREE.SphereGeometry(0.055, 10, 8);
    earGeo.scale(0.45, 1.0, 0.7);
    [-1, 1].forEach(side => {
      const ear = new THREE.Mesh(earGeo, this.skinMat);
      ear.position.set(side * 0.27, -0.02, 0.0);
      hg.add(ear);
      // Inner ear
      const innerGeo = new THREE.SphereGeometry(0.03, 6, 4);
      innerGeo.scale(0.3, 0.8, 0.5);
      const inner = new THREE.Mesh(innerGeo, this.skinShadowMat);
      inner.position.set(side * 0.28, -0.02, 0.02);
      hg.add(inner);
    });

    // HAIR
    this._buildHair(hg);

    this.head = hg;
    this.head.position.y = 2.85;
    this.group.add(this.head);
  }

  _buildEye(parent, x, y, z, isRight) {
    const eg = new THREE.Group();

    // Sclera (eye white) — horizontal oval
    const wGeo = new THREE.SphereGeometry(0.05, 16, 12);
    wGeo.scale(1.35, 1.05, 0.45);
    const white = new THREE.Mesh(wGeo, this.eyeWhiteMat);
    eg.add(white);

    // Iris — large for expressiveness
    const iGeo = new THREE.CircleGeometry(0.038, 20);
    const iris = new THREE.Mesh(iGeo, this.irisMat);
    iris.position.set(0, -0.003, 0.022);
    eg.add(iris);

    // Pupil
    const pGeo = new THREE.CircleGeometry(0.018, 16);
    const pupil = new THREE.Mesh(pGeo, this.pupilMat);
    pupil.position.set(0, -0.003, 0.023);
    eg.add(pupil);

    // Primary highlight (large)
    const h1Geo = new THREE.CircleGeometry(0.011, 10);
    const h1 = new THREE.Mesh(h1Geo, this.highlightMat);
    h1.position.set(isRight ? -0.013 : 0.013, 0.01, 0.024);
    eg.add(h1);

    // Secondary highlight (small)
    const h2Geo = new THREE.CircleGeometry(0.006, 8);
    const h2 = new THREE.Mesh(h2Geo, this.highlightMat);
    h2.position.set(isRight ? 0.008 : -0.008, -0.012, 0.024);
    eg.add(h2);

    // Eye outline ring
    const ringGeo = new THREE.RingGeometry(0.048, 0.055, 20);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x1a1a1a, transparent: true, opacity: 0.4, side: THREE.DoubleSide
    });
    this.allMaterials.push(ringMat);
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.z = 0.019;
    ring.scale.set(1.35, 1.05, 1);
    eg.add(ring);

    // Eyelash/eyeliner curve (expressive details above the eye)
    const lashGeo = new THREE.CapsuleGeometry(0.007, 0.08, 4, 8);
    const lash = new THREE.Mesh(lashGeo, this.browMat);
    lash.position.set(0, 0.05, 0.03);
    lash.rotation.z = Math.PI / 2 + (isRight ? 0.15 : -0.15);
    eg.add(lash);

    eg.position.set(x, y, z);
    parent.add(eg);
  }

  _buildEyebrow(parent, x, y, z, isRight) {
    const browGeo = new THREE.CapsuleGeometry(0.015, 0.07, 4, 8);
    browGeo.scale(1, 1, 0.5);
    const brow = new THREE.Mesh(browGeo, this.browMat);
    brow.position.set(x, y, z);
    brow.rotation.z = isRight ? -Math.PI / 2 + 0.15 : Math.PI / 2 - 0.15;
    brow.rotation.y = isRight ? 0.1 : -0.1;
    parent.add(brow);
  }

  _buildHair(headGroup) {
    const hg = new THREE.Group();

    // Main hair volume (top of head)
    const topGeo = new THREE.SphereGeometry(0.32, 20, 16);
    topGeo.scale(1.08, 0.85, 1.02);
    const top = new THREE.Mesh(topGeo, this.hairMat);
    top.position.set(0, 0.10, -0.02);
    this._outline(top, 1.025);
    hg.add(top);

    // Hair volume sides — gives width
    const sideVolGeo = new THREE.SphereGeometry(0.28, 14, 10);
    sideVolGeo.scale(1.15, 0.8, 0.9);
    const sideVol = new THREE.Mesh(sideVolGeo, this.hairMat);
    sideVol.position.set(0, 0.04, -0.03);
    hg.add(sideVol);

    // Back hair — volume flowing down
    const backGeo = new THREE.SphereGeometry(0.28, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.65);
    backGeo.scale(1.05, 1.15, 0.92);
    const back = new THREE.Mesh(backGeo, this.hairMat);
    back.position.set(0, 0.0, -0.08);
    back.rotation.x = Math.PI;
    hg.add(back);

    // Bangs — swept to the right, layered
    const bangConfigs = [
      { x: -0.16, y: 0.13, z: 0.22, rz: 0.15, rx: 0.28, len: 0.16, rad: 0.045 },
      { x: -0.08, y: 0.15, z: 0.24, rz: 0.08, rx: 0.22, len: 0.18, rad: 0.048 },
      { x: 0.0,   y: 0.16, z: 0.25, rz: 0.0,  rx: 0.25, len: 0.17, rad: 0.05 },
      { x: 0.08,  y: 0.15, z: 0.24, rz: -0.1, rx: 0.23, len: 0.19, rad: 0.046 },
      { x: 0.15,  y: 0.13, z: 0.22, rz: -0.18, rx: 0.28, len: 0.2, rad: 0.044 },
      { x: 0.21,  y: 0.10, z: 0.18, rz: -0.25, rx: 0.32, len: 0.22, rad: 0.04 },
      { x: -0.22, y: 0.10, z: 0.17, rz: 0.22,  rx: 0.30, len: 0.14, rad: 0.038 },
    ];

    bangConfigs.forEach(b => {
      const geo = new THREE.CapsuleGeometry(b.rad, b.len, 5, 10);
      const bang = new THREE.Mesh(geo, this.hairMat);
      bang.position.set(b.x, b.y, b.z);
      bang.rotation.set(b.rx, 0, b.rz);
      hg.add(bang);
    });

    // Side strands — framing the face (increased count and definition for boy style haircut)
    [{ side: -1, count: 5 }, { side: 1, count: 5 }].forEach(({ side, count }) => {
      for (let i = 0; i < count; i++) {
        const geo = new THREE.CapsuleGeometry(0.03 + i * 0.003, 0.14 + i * 0.04, 4, 8);
        const strand = new THREE.Mesh(geo, this.hairMat);
        strand.position.set(
          side * (0.26 + i * 0.015),
          -0.03 - i * 0.05,
          0.04 - i * 0.01
        );
        strand.rotation.z = side * (0.12 + i * 0.04);
        strand.rotation.x = 0.05;
        hg.add(strand);
      }
    });

    // Top spikes (anime boy accents)
    const spikes = [
      { x: 0, y: 0.34, z: -0.04, rx: -0.25, rz: 0, h: 0.10 },
      { x: -0.08, y: 0.33, z: -0.06, rx: -0.2, rz: 0.12, h: 0.09 },
      { x: 0.10, y: 0.33, z: -0.05, rx: -0.22, rz: -0.15, h: 0.11 },
      { x: -0.04, y: 0.34, z: 0.01, rx: -0.1, rz: 0.08, h: 0.08 },
      { x: 0.05, y: 0.34, z: -0.08, rx: -0.3, rz: -0.05, h: 0.10 },
      { x: -0.14, y: 0.30, z: -0.08, rx: -0.3, rz: 0.2, h: 0.08 },
      { x: 0.16, y: 0.30, z: -0.06, rx: -0.25, rz: -0.22, h: 0.09 },
    ];

    spikes.forEach(s => {
      const geo = new THREE.ConeGeometry(0.035, s.h, 6);
      const spike = new THREE.Mesh(geo, this.hairHighlightMat);
      spike.position.set(s.x, s.y, s.z);
      spike.rotation.set(s.rx, 0, s.rz);
      hg.add(spike);
    });

    headGroup.add(hg);
  }

  // ------ NECK ------
  _buildNeck() {
    const neckGeo = new THREE.CylinderGeometry(0.09, 0.11, 0.20, 12);
    const neck = new THREE.Mesh(neckGeo, this.skinMat);
    neck.position.y = 2.56;
    this.group.add(neck);

    // Adam's apple subtle detail
    const adamGeo = new THREE.SphereGeometry(0.025, 6, 4);
    const adam = new THREE.Mesh(adamGeo, this.skinMat);
    adam.position.set(0, 2.52, 0.09);
    this.group.add(adam);

    // Crew-neck shirt collar peeking out of the hoodie neckline
    const tShirtCollarGeo = new THREE.TorusGeometry(0.142, 0.018, 6, 24);
    const tShirtCollarMat = new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      roughness: 0.9,
      metalness: 0.0,
      transparent: true, opacity: 1.0
    });
    this.allMaterials.push(tShirtCollarMat);
    const tShirtCollar = new THREE.Mesh(tShirtCollarGeo, tShirtCollarMat);
    tShirtCollar.position.set(0, 2.45, 0.08);
    tShirtCollar.rotation.x = Math.PI / 2 + 0.2; // tilted down in front
    this.group.add(tShirtCollar);

    // Silver necklace chain (torus around neck)
    const neckChainGeo = new THREE.TorusGeometry(0.12, 0.008, 6, 24);
    const neckChain = new THREE.Mesh(neckChainGeo, this.metalMat);
    neckChain.position.set(0, 2.50, 0.02);
    neckChain.rotation.x = Math.PI / 2 + 0.2;
    this.group.add(neckChain);

    // Necklace pendant (small rectangular diamond)
    const pendantGeo = new THREE.BoxGeometry(0.015, 0.03, 0.01);
    const pendantMat = new THREE.MeshStandardMaterial({
      color: 0x00E5FF, // glowing cyan pendant
      emissive: 0x00A0C0,
      roughness: 0.1,
      metalness: 0.5,
      transparent: true, opacity: 1.0,
    });
    this.allMaterials.push(pendantMat);
    this.pendant = new THREE.Mesh(pendantGeo, pendantMat);
    this.pendant.position.set(0, -0.11, 0.05); // positioned hanging on the chain in front
    neckChain.add(this.pendant);

    // --- Accessory: Headphone set resting around the neck ---
    const hpGroup = new THREE.Group();
    hpGroup.position.set(0, 2.52, 0.03);
    hpGroup.rotation.x = 0.15; // tilt forward slightly

    // Headphone band (torus around neck)
    const hpBandGeo = new THREE.TorusGeometry(0.135, 0.016, 8, 24, Math.PI * 1.3);
    const hpMat = new THREE.MeshStandardMaterial({
      color: 0x22252A,
      roughness: 0.5,
      metalness: 0.2,
      transparent: true, opacity: 1.0
    });
    this.allMaterials.push(hpMat);
    const hpBand = new THREE.Mesh(hpBandGeo, hpMat);
    hpBand.rotation.z = -Math.PI * 0.65; // orient band correctly around neck
    hpGroup.add(hpBand);

    // Headphone earcups resting on shoulders
    const cupGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.06, 12);
    const cupCushionMat = new THREE.MeshStandardMaterial({ color: 0x111112, roughness: 0.8, metalness: 0.05, transparent: true, opacity: 1.0 });
    this.allMaterials.push(cupCushionMat);

    [-1, 1].forEach(side => {
      const earcupGroup = new THREE.Group();
      earcupGroup.position.set(side * 0.14, -0.04, 0.05);
      earcupGroup.rotation.z = side * 0.45;
      earcupGroup.rotation.y = -side * 0.15;

      // Earcup main outer body
      const cupBody = new THREE.Mesh(cupGeo, hpMat);
      cupBody.rotation.x = Math.PI / 2;
      earcupGroup.add(cupBody);

      // Cushion pad
      const cushionGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.02, 12);
      const cushion = new THREE.Mesh(cushionGeo, cupCushionMat);
      cushion.position.y = 0.025; // outer cushion facing neck/shoulder
      cushion.rotation.x = Math.PI / 2;
      earcupGroup.add(cushion);

      // Silver metal hinge bracket
      const bracketGeo = new THREE.BoxGeometry(0.012, 0.04, 0.035);
      const bracket = new THREE.Mesh(bracketGeo, this.metalMat);
      bracket.position.set(side * -0.02, 0, -0.03);
      earcupGroup.add(bracket);

      hpGroup.add(earcupGroup);
    });

    this.group.add(hpGroup);
  }

  // ------ TORSO (Hoodie) ------
  _buildTorso() {
    // Main torso
    const torsoGeo = new THREE.CapsuleGeometry(0.30, 0.72, 12, 18);
    torsoGeo.scale(1.0, 1.0, 0.82);
    this.torso = new THREE.Mesh(torsoGeo, this.hoodieMat);
    this.torso.position.y = 2.0;
    this.torso.castShadow = true;
    this._outline(this.torso, 1.02);
    this.group.add(this.torso);

    // Shoulders
    const shoulderGeo = new THREE.SphereGeometry(0.14, 10, 8);
    shoulderGeo.scale(1, 0.7, 0.8);
    [-1, 1].forEach(side => {
      const shoulder = new THREE.Mesh(shoulderGeo, this.hoodieMat);
      shoulder.position.set(side * 0.35, 2.30, 0);
      this.group.add(shoulder);
    });

    // Hood (collapsed behind head)
    const hoodGeo = new THREE.SphereGeometry(0.26, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55);
    const hood = new THREE.Mesh(hoodGeo, this.hoodieMat);
    hood.position.set(0, 2.75, -0.16);
    hood.rotation.x = 0.55;
    this.group.add(hood);

    // Hood inner
    const hoodInnerGeo = new THREE.SphereGeometry(0.22, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.45);
    const hoodInner = new THREE.Mesh(hoodInnerGeo, this.hoodieInnerMat);
    hoodInner.position.set(0, 2.74, -0.14);
    hoodInner.rotation.x = 0.55;
    this.group.add(hoodInner);

    // Collar/neckline
    const collarGeo = new THREE.TorusGeometry(0.14, 0.035, 8, 18, Math.PI * 1.5);
    const collar = new THREE.Mesh(collarGeo, this.hoodieInnerMat);
    collar.position.set(0, 2.42, 0.1);
    collar.rotation.x = -0.3;
    collar.rotation.y = Math.PI * 0.13;
    this.group.add(collar);

    // Hoodie pocket
    const pocketGeo = new THREE.BoxGeometry(0.38, 0.10, 0.03);
    const pocket = new THREE.Mesh(pocketGeo, this.hoodieInnerMat);
    pocket.position.set(0, 1.72, 0.25);
    this.group.add(pocket);

    // Pocket opening line
    const pocketLineGeo = new THREE.BoxGeometry(0.30, 0.005, 0.005);
    const pocketLine = new THREE.Mesh(pocketLineGeo, this.outlineMat);
    pocketLine.position.set(0, 1.77, 0.265);
    this.group.add(pocketLine);

    // Hoodie strings (using top-pivot groups to allow swing secondary animation)
    this.hoodieStrings = [];
    const strGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.22, 4);
    [-1, 1].forEach((side, i) => {
      const strGroup = new THREE.Group();
      strGroup.position.set(side * 0.06, 2.33, 0.27);

      const str = new THREE.Mesh(strGeo, this.stringMat);
      str.position.y = -0.11; // Shift cylinder down so top is at origin
      strGroup.add(str);
      this.group.add(strGroup);
      this.hoodieStrings.push(strGroup);

      // String tip (small metal cylinder)
      const tipGeo = new THREE.CylinderGeometry(0.008, 0.003, 0.03, 4);
      const tip = new THREE.Mesh(tipGeo, this.metalMat);
      tip.position.set(0, -0.23, 0); // attached at the bottom of the string
      strGroup.add(tip);
    });

    // Center seam line
    const seamGeo = new THREE.BoxGeometry(0.003, 0.6, 0.003);
    const seamMat = new THREE.MeshStandardMaterial({ color: 0x181822, roughness: 0.9, transparent: true, opacity: 0.3 });
    this.allMaterials.push(seamMat);
    const seam = new THREE.Mesh(seamGeo, seamMat);
    seam.position.set(0, 2.0, 0.26);
    this.group.add(seam);

    // Detailed metallic silver zipper line
    const zipLineGeo = new THREE.CylinderGeometry(0.004, 0.004, 0.52, 6);
    const zipLine = new THREE.Mesh(zipLineGeo, this.metalMat);
    zipLine.position.set(0, 2.02, 0.27);
    this.group.add(zipLine);

    // Zipper puller
    const zipSliderGeo = new THREE.BoxGeometry(0.015, 0.024, 0.012);
    const zipSlider = new THREE.Mesh(zipSliderGeo, this.metalMat);
    zipSlider.position.set(0, 2.22, 0.28);
    this.group.add(zipSlider);

    const zipTabGeo = new THREE.BoxGeometry(0.008, 0.03, 0.004);
    const zipTab = new THREE.Mesh(zipTabGeo, this.metalMat);
    zipTab.position.set(0, -0.015, 0.004);
    zipTab.rotation.x = 0.2;
    zipSlider.add(zipTab);
  }

  // ------ ARMS ------
  _buildArms() {
    // Upper arms (hoodie sleeves, pivoting from shoulders)
    this.leftArm = this._limb(0.11, 0.50, this.hoodieMat);
    this.leftArm.position.set(-0.45, 2.25, 0);
    this._outline(this.leftArm, 1.02);
    this.group.add(this.leftArm);

    this.rightArm = this._limb(0.11, 0.50, this.hoodieMat);
    this.rightArm.position.set(0.46, 2.25, 0);
    this._outline(this.rightArm, 1.02);
    this.group.add(this.rightArm);

    // Sleeve cuffs — ribbed bottom of hoodie sleeve
    const cuffGeo = new THREE.CylinderGeometry(0.10, 0.095, 0.06, 10);
    [-1, 1].forEach((side, i) => {
      const cuff = new THREE.Mesh(cuffGeo, this.hoodieInnerMat);
      cuff.position.set(0, -0.50, 0); // positioned at bottom of upper arm
      (i === 0 ? this.leftArm : this.rightArm).add(cuff);
    });

    // Forearms (skin, pivoting from elbows)
    this.leftForearm = this._limb(0.075, 0.42, this.skinMat);
    this.leftForearm.position.set(0, -0.50, 0); // attached at bottom of upper arm
    this.leftArm.add(this.leftForearm);

    this.rightForearm = this._limb(0.075, 0.42, this.skinMat);
    this.rightForearm.position.set(0, -0.50, 0);
    this.rightArm.add(this.rightForearm);

    // Wrists (at bottom of forearm group: -0.42)
    const wristGeo = new THREE.CylinderGeometry(0.065, 0.06, 0.04, 8);
    [this.leftForearm, this.rightForearm].forEach(fa => {
      const wrist = new THREE.Mesh(wristGeo, this.skinMat);
      wrist.position.set(0, -0.38, 0);
      fa.add(wrist);
    });

    // Smartwatch on left forearm (wrist area)
    const watchStrapGeo = new THREE.CylinderGeometry(0.072, 0.072, 0.04, 12);
    const watchStrapMat = new THREE.MeshStandardMaterial({ color: 0x1A1A1A, roughness: 0.8, metalness: 0.05, transparent: true, opacity: 1.0 });
    this.allMaterials.push(watchStrapMat);
    const watchStrap = new THREE.Mesh(watchStrapGeo, watchStrapMat);
    watchStrap.position.set(0, -0.35, 0);
    watchStrap.rotation.x = Math.PI / 2;
    this.leftForearm.add(watchStrap);

    const watchBezelGeo = new THREE.BoxGeometry(0.05, 0.055, 0.015);
    const watchBezel = new THREE.Mesh(watchBezelGeo, this.metalMat);
    watchBezel.position.set(0, 0, 0.075);
    watchStrap.add(watchBezel);

    const watchScreenGeo = new THREE.PlaneGeometry(0.042, 0.046);
    const watchScreenMat = new THREE.MeshBasicMaterial({ color: 0x00E5FF, transparent: true, opacity: 1.0 });
    this.allMaterials.push(watchScreenMat);
    const watchScreen = new THREE.Mesh(watchScreenGeo, watchScreenMat);
    watchScreen.position.z = 0.009;
    watchBezel.add(watchScreen);

    // Asymmetric Accessory: Red/rose cord bracelet on right forearm wrist area
    const braceletGeo = new THREE.TorusGeometry(0.075, 0.008, 6, 12);
    const braceletMat = new THREE.MeshStandardMaterial({ color: 0xE11D48, roughness: 0.7, metalness: 0.1, transparent: true, opacity: 1.0 });
    this.allMaterials.push(braceletMat);
    const bracelet = new THREE.Mesh(braceletGeo, braceletMat);
    bracelet.position.set(0, -0.35, 0);
    bracelet.rotation.x = Math.PI / 2;
    this.rightForearm.add(bracelet);

    // Hands — positioned at bottom of forearm (-0.42)
    const handGeo = new THREE.SphereGeometry(0.06, 10, 8);
    handGeo.scale(1.0, 0.75, 0.55);

    const leftHand = new THREE.Mesh(handGeo, this.skinMat);
    leftHand.position.set(0, -0.42, 0);
    this.leftForearm.add(leftHand);

    this.rightHand = new THREE.Mesh(handGeo.clone(), this.skinMat);
    this.rightHand.position.set(0, -0.42, 0);
    this.rightForearm.add(this.rightHand);

    // Finger suggestions (small capsules on each hand)
    [leftHand, this.rightHand].forEach(hand => {
      for (let i = 0; i < 4; i++) {
        const fGeo = new THREE.CapsuleGeometry(0.012, 0.04, 3, 4);
        const finger = new THREE.Mesh(fGeo, this.skinMat);
        finger.position.set(-0.025 + i * 0.017, -0.05, 0.01);
        finger.rotation.x = 0.2;
        hand.add(finger);
      }
      // Thumb
      const tGeo = new THREE.CapsuleGeometry(0.014, 0.03, 3, 4);
      const thumb = new THREE.Mesh(tGeo, this.skinMat);
      thumb.position.set(-0.04, -0.02, 0.025);
      thumb.rotation.z = 0.4;
      hand.add(thumb);
    });
  }

  // ------ LEGS ------
  _buildLegs() {
    // Thighs (jeans, pivoting from hips)
    this.leftThigh = this._limb(0.135, 0.58, this.jeansMat);
    this.leftThigh.position.set(-0.17, 1.15, 0);
    this._outline(this.leftThigh, 1.02);
    this.group.add(this.leftThigh);

    this.rightThigh = this._limb(0.135, 0.58, this.jeansMat);
    this.rightThigh.position.set(0.17, 1.15, 0);
    this._outline(this.rightThigh, 1.02);
    this.group.add(this.rightThigh);

    // Jeans back pocket details
    const pocketJeansGeo = new THREE.BoxGeometry(0.11, 0.11, 0.015);
    const leftPocket = new THREE.Mesh(pocketJeansGeo, this.jeansMat);
    leftPocket.position.set(-0.02, -0.15, -0.13);
    leftPocket.rotation.y = -0.05;
    this.leftThigh.add(leftPocket);

    const rightPocket = new THREE.Mesh(pocketJeansGeo, this.jeansMat);
    rightPocket.position.set(0.02, -0.15, -0.13);
    rightPocket.rotation.y = 0.05;
    this.rightThigh.add(rightPocket);

    // Shins (jeans, pivoting from knees)
    this.leftShin = this._limb(0.115, 0.52, this.jeansMat);
    this.leftShin.position.set(0, -0.58, 0); // attached at knee joint (-0.58)
    this.leftThigh.add(this.leftShin);

    this.rightShin = this._limb(0.115, 0.52, this.jeansMat);
    this.rightShin.position.set(0, -0.58, 0);
    this.rightThigh.add(this.rightShin);

    // Knee area highlight (positioned exactly at the joint -0.58)
    const kneeGeo = new THREE.SphereGeometry(0.09, 8, 6);
    kneeGeo.scale(1, 0.5, 0.6);
    [this.leftThigh, this.rightThigh].forEach(thigh => {
      const knee = new THREE.Mesh(kneeGeo, this.jeansMat);
      knee.position.set(0, -0.58, 0.08);
      thigh.add(knee);
    });
  }

  // ------ SHOES ------
  _buildShoes() {
    this.leftFoot = this._createShoe();
    this.leftFoot.position.set(0, -0.52, 0.04); // attached at shin ankle joint (-0.52)
    this.leftShin.add(this.leftFoot);

    this.rightFoot = this._createShoe();
    this.rightFoot.position.set(0, -0.52, 0.04);
    this.rightShin.add(this.rightFoot);
  }

  _createShoe() {
    const g = new THREE.Group();

    // Main body
    const bodyGeo = new THREE.BoxGeometry(0.15, 0.09, 0.30);
    const body = new THREE.Mesh(bodyGeo, this.shoesMat);
    body.position.y = -0.01;
    g.add(body);

    // Toe cap (rounded)
    const toeGeo = new THREE.SphereGeometry(0.075, 10, 8);
    toeGeo.scale(1, 0.55, 1.1);
    const toe = new THREE.Mesh(toeGeo, this.shoesMat);
    toe.position.set(0, -0.01, 0.13);
    g.add(toe);

    // Heel
    const heelGeo = new THREE.BoxGeometry(0.13, 0.06, 0.06);
    const heel = new THREE.Mesh(heelGeo, this.shoesMat);
    heel.position.set(0, -0.02, -0.13);
    g.add(heel);

    // Sole (white)
    const soleGeo = new THREE.BoxGeometry(0.16, 0.025, 0.32);
    const sole = new THREE.Mesh(soleGeo, this.soleMat);
    sole.position.set(0, -0.055, 0.0);
    g.add(sole);

    // Mid-sole stripe
    const stripeMat = new THREE.MeshStandardMaterial({
      color: 0xDDDDDD,
      roughness: 0.5,
      metalness: 0.1,
      transparent: true, opacity: 1.0,
    });
    this.allMaterials.push(stripeMat);
    const stripeGeo = new THREE.BoxGeometry(0.155, 0.015, 0.31);
    const stripe = new THREE.Mesh(stripeGeo, stripeMat);
    stripe.position.set(0, -0.04, 0.0);
    g.add(stripe);

    // Ankle collar
    const collarGeo = new THREE.CylinderGeometry(0.065, 0.075, 0.04, 10);
    const collar = new THREE.Mesh(collarGeo, this.shoesMat);
    collar.position.set(0, 0.04, -0.02);
    g.add(collar);

    // Navy panel accent on the side of the sneaker
    const accentMat = new THREE.MeshStandardMaterial({
      color: 0x1C2D5A,
      roughness: 0.6,
      metalness: 0.1,
      transparent: true, opacity: 1.0,
    });
    this.allMaterials.push(accentMat);

    const sidePanelGeo = new THREE.BoxGeometry(0.01, 0.05, 0.18);
    [-1, 1].forEach(side => {
      const panel = new THREE.Mesh(sidePanelGeo, accentMat);
      panel.position.set(side * 0.076, 0.01, -0.02);
      panel.rotation.y = side * 0.05;
      g.add(panel);
    });

    // White stripes detail on sneaker side panels
    const sideStripeGeo = new THREE.BoxGeometry(0.005, 0.012, 0.12);
    const sideStripeMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.5, metalness: 0.1, transparent: true, opacity: 1.0 });
    this.allMaterials.push(sideStripeMat);
    [-1, 1].forEach(side => {
      const stripeAccent = new THREE.Mesh(sideStripeGeo, sideStripeMat);
      stripeAccent.position.set(side * 0.082, 0.01, -0.02);
      stripeAccent.rotation.y = side * 0.05;
      stripeAccent.rotation.z = side * 0.15;
      g.add(stripeAccent);
    });

    // Sneaker tongue peeking out
    const tongueGeo = new THREE.BoxGeometry(0.08, 0.08, 0.02);
    const tongue = new THREE.Mesh(tongueGeo, this.stringMat);
    tongue.position.set(0, 0.07, 0.05);
    tongue.rotation.x = -0.3;
    g.add(tongue);

    // Laces
    const laceGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.07, 4);
    for (let i = 0; i < 3; i++) {
      const lace1 = new THREE.Mesh(laceGeo, this.stringMat);
      lace1.position.set(0, 0.04, 0.03 + i * 0.035);
      lace1.rotation.y = Math.PI / 4;
      lace1.rotation.z = Math.PI / 2;
      g.add(lace1);

      const lace2 = new THREE.Mesh(laceGeo, this.stringMat);
      lace2.position.set(0, 0.04, 0.03 + i * 0.035);
      lace2.rotation.y = -Math.PI / 4;
      lace2.rotation.z = Math.PI / 2;
      g.add(lace2);
    }

    return g;
  }

  _limb(radius, height, material) {
    const group = new THREE.Group();
    const geo = new THREE.CapsuleGeometry(radius, height, 8, 14);
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true;
    mesh.position.y = -height / 2; // Shift down so group pivot is at the top joint
    group.add(mesh);
    group.mesh = mesh;
    return group;
  }

  // ====================================================
  // PHONE
  // ====================================================
  createPhone() {
    const phoneGeo = new THREE.BoxGeometry(0.11, 0.21, 0.012);
    const phoneMat = new THREE.MeshStandardMaterial({
      color: 0x111111, roughness: 0.15, metalness: 0.95,
      transparent: true, opacity: 0,
    });
    this.allMaterials.push(phoneMat);
    this.phone = new THREE.Mesh(phoneGeo, phoneMat);

    // Screen
    const scrGeo = new THREE.PlaneGeometry(0.095, 0.185);
    const scrMat = new THREE.MeshBasicMaterial({
      color: 0xffffff, transparent: true, opacity: 0,
    });
    this.allMaterials.push(scrMat);
    this.phoneScreen = new THREE.Mesh(scrGeo, scrMat);
    this.phoneScreen.position.z = 0.007;
    this.phone.add(this.phoneScreen);

    // Camera module
    const camGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.004, 8);
    const camMat = new THREE.MeshStandardMaterial({
      color: 0x080808, roughness: 0.1, metalness: 0.95,
      transparent: true, opacity: 0,
    });
    this.allMaterials.push(camMat);
    const cam = new THREE.Mesh(camGeo, camMat);
    cam.rotation.x = Math.PI / 2;
    cam.position.set(-0.025, 0.08, -0.008);
    this.phone.add(cam);

    // Silver metallic phone edge bezel
    const bezelGeo = new THREE.BoxGeometry(0.112, 0.212, 0.01);
    const bezel = new THREE.Mesh(bezelGeo, this.metalMat);
    bezel.position.z = -0.001;
    this.phone.add(bezel);

    // Phone light
    this.phoneLight = new THREE.PointLight(0xF0E0C8, 0, 8, 2);
    this.phoneLight.position.z = 0.15;
    this.phone.add(this.phoneLight);

    // Positioned at forearm bottom (wrist area -0.35)
    this.phone.position.set(0, -0.35, 0.10);
    this.phone.rotation.x = -0.3;
    this.rightForearm.add(this.phone);

    return this.phone;
  }

  // ====================================================
  // ANIMATION
  // ====================================================
  update(dt, elapsed) {
    if (!this.isWalking) return;

    this.walkProgress += dt * this.walkSpeed;
    const t = this.walkProgress;
    const a = this.walkAmplitude;

    // Legs (opposite phase, pivoting naturally from hip joint)
    this.leftThigh.rotation.x = Math.sin(t) * a;
    this.rightThigh.rotation.x = Math.sin(t + Math.PI) * a;

    // Shins follow with delay (natural bending at knees)
    this.leftShin.rotation.x = Math.max(0, Math.sin(t - 0.5) * a * 0.75);
    this.rightShin.rotation.x = Math.max(0, Math.sin(t + Math.PI - 0.5) * a * 0.75);

    // Ankle roll (foot pitches up/down during walking for realistic roll)
    this.leftFoot.rotation.x = Math.cos(t) * 0.22 + 0.1;
    this.rightFoot.rotation.x = Math.cos(t + Math.PI) * 0.22 + 0.1;

    // Arms swing opposite to legs (pivoting naturally from shoulders)
    this.leftArm.rotation.x = Math.sin(t + Math.PI) * a * 0.5;
    this.rightArm.rotation.x = Math.sin(t) * a * 0.5;

    // Forearms follow swing with elbow flexing
    this.leftForearm.rotation.x = -0.15 - Math.max(0, Math.sin(t + Math.PI + 0.3)) * 0.35;
    this.rightForearm.rotation.x = -0.15 - Math.max(0, Math.sin(t + 0.3)) * 0.35;

    // Torso sway
    this.torso.rotation.z = Math.sin(t * 2) * 0.025;
    this.torso.rotation.y = Math.sin(t) * 0.04;

    // Head bob + look
    this.head.position.y = 2.85 + Math.abs(Math.sin(t * 2)) * 0.022;
    this.head.rotation.x = -0.04 - Math.sin(t * 2) * 0.01;
    this.head.rotation.y = -Math.sin(t) * 0.03;

    // Sway hoodie strings (natural pendulum action)
    if (this.hoodieStrings) {
      this.hoodieStrings.forEach((str, idx) => {
        const sideSign = idx === 0 ? -1 : 1;
        str.rotation.z = sideSign * 0.05 + Math.sin(t * 2) * 0.08;
        str.rotation.x = Math.cos(t * 2) * 0.12;
      });
    }

    // Sway necklace pendant
    if (this.pendant) {
      this.pendant.rotation.z = Math.sin(t * 2) * 0.18;
      this.pendant.rotation.x = Math.cos(t * 2) * 0.1;
    }

    // Whole-body bob
    this.group.position.y = Math.abs(Math.sin(t * 2)) * 0.035 - 0.55;
  }

  stopWalking() { this.isWalking = false; }

  poseReachPocket(p) {
    this.rightArm.rotation.x = THREE.MathUtils.lerp(this.rightArm.rotation.x, 0.8, p);
    this.rightArm.rotation.z = THREE.MathUtils.lerp(0, -0.2, p);
    this.rightForearm.rotation.x = THREE.MathUtils.lerp(this.rightForearm.rotation.x, -1.2, p);
  }

  poseHoldPhone(p) {
    this.rightArm.rotation.x = THREE.MathUtils.lerp(0.8, -0.5, p);
    this.rightArm.rotation.z = THREE.MathUtils.lerp(-0.2, -0.1, p);
    this.rightForearm.rotation.x = THREE.MathUtils.lerp(-1.2, -0.9, p);
    this.leftArm.rotation.x = THREE.MathUtils.lerp(this.leftArm.rotation.x, 0, p);
    this.leftForearm.rotation.x = THREE.MathUtils.lerp(this.leftForearm.rotation.x, -0.1, p);
  }

  setOpacity(v) {
    this.allMaterials.forEach(m => { m.opacity = v; });
  }

  getMesh() { return this.group; }
}
