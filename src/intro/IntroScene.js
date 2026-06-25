/**
 * IntroScene.js — Three.js Cinematic Intro
 * 
 * Orchestrates the entire intro sequence:
 * 1. Character walks through fog toward camera
 * 2. Character stops, reaches into pocket, pulls out phone
 * 3. Phone lights up, holographic text appears
 * 4. Scroll-driven camera rise and fade out
 */
import * as THREE from 'three';
import { EffectComposer, RenderPass, BloomEffect, EffectPass, SMAAEffect } from 'postprocessing';
import { Character } from './Character.js';
import { FogSystem } from './FogSystem.js';

// Intro states
const STATE = {
  WALKING: 0,
  STOPPING: 1,
  REACHING: 2,
  PHONE_UP: 3,
  HOLOGRAM: 4,
  WAITING: 5,
  SCROLLING: 6,
};

export class IntroScene {
  constructor(canvas, onReady, onHologramReady) {
    this.canvas = canvas;
    this.onReady = onReady;
    this.onHologramReady = onHologramReady;
    this.state = STATE.WALKING;
    this.stateTime = 0;
    this.scrollProgress = 0;
    this.isDestroyed = false;

    this._init();
  }

  _init() {
    // --- Renderer ---
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.8;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // --- Scene ---
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x000000);

    // --- Camera ---
    this.camera = new THREE.PerspectiveCamera(
      35,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    this.camera.position.set(0, 1.2, 5);
    this.camera.lookAt(0, 1.2, 0);
    this.cameraBaseY = 1.2;

    // --- Ground Plane ---
    const groundGeo = new THREE.PlaneGeometry(60, 60);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x080808,
      roughness: 0.95,
      metalness: 0,
    });
    this.ground = new THREE.Mesh(groundGeo, groundMat);
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.y = -0.55;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);

    // --- Lighting ---
    // Ambient — slightly warmer for skin tones
    this.ambientLight = new THREE.AmbientLight(0x333340, 0.2);
    this.scene.add(this.ambientLight);

    // Hemisphere light — sky/ground for character readability
    this.hemiLight = new THREE.HemisphereLight(0x8899BB, 0x223344, 0.15);
    this.scene.add(this.hemiLight);

    // Key light — warm, above and slightly right
    this.keyLight = new THREE.DirectionalLight(0xF5E6D0, 0);
    this.keyLight.position.set(2, 5, 8);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.width = 1024;
    this.keyLight.shadow.mapSize.height = 1024;
    this.keyLight.shadow.camera.near = 0.1;
    this.keyLight.shadow.camera.far = 30;
    this.keyLight.shadow.camera.left = -5;
    this.keyLight.shadow.camera.right = 5;
    this.keyLight.shadow.camera.top = 5;
    this.keyLight.shadow.camera.bottom = -5;
    this.scene.add(this.keyLight);

    // Rim light — cool blue behind character for separation
    this.rimLight = new THREE.DirectionalLight(0x6688AA, 0);
    this.rimLight.position.set(-1, 3, -10);
    this.scene.add(this.rimLight);

    // Fill light — warm, from opposite side
    this.fillLight = new THREE.DirectionalLight(0xE8C8A0, 0);
    this.fillLight.position.set(-3, 2, 5);
    this.scene.add(this.fillLight);

    // --- Character ---
    this.character = new Character();
    this.scene.add(this.character.getMesh());
    this.character.createPhone();

    // --- Fog System ---
    this.fogSystem = new FogSystem(this.scene);

    // --- Post Processing ---
    this._setupPostProcessing();

    // --- Clock ---
    this.clock = new THREE.Clock();

    // --- Resize ---
    this._onResize = this._handleResize.bind(this);
    window.addEventListener('resize', this._onResize);

    // --- Start ---
    this._animate();

    // Signal ready after a brief moment
    setTimeout(() => {
      if (this.onReady) this.onReady();
    }, 500);
  }

  _setupPostProcessing() {
    this.composer = new EffectComposer(this.renderer);

    const renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(renderPass);

    // Subtle bloom
    const bloom = new BloomEffect({
      luminanceThreshold: 0.7,
      luminanceSmoothing: 0.3,
      intensity: 0.8,
      mipmapBlur: true,
    });

    // Anti-aliasing
    const smaa = new SMAAEffect();

    const effectPass = new EffectPass(this.camera, bloom, smaa);
    this.composer.addPass(effectPass);
  }

  _handleResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;

    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
  }

  _animate() {
    if (this.isDestroyed) return;

    requestAnimationFrame(() => this._animate());

    const deltaTime = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();

    this._updateState(deltaTime, elapsed);
    this.fogSystem.update(elapsed);
    this.composer.render();
  }

  _updateState(dt, elapsed) {
    this.stateTime += dt;

    switch (this.state) {
      case STATE.WALKING:
        this._stateWalking(dt, elapsed);
        break;
      case STATE.STOPPING:
        this._stateStopping(dt, elapsed);
        break;
      case STATE.REACHING:
        this._stateReaching(dt, elapsed);
        break;
      case STATE.PHONE_UP:
        this._statePhoneUp(dt, elapsed);
        break;
      case STATE.HOLOGRAM:
        this._stateHologram(dt, elapsed);
        break;
      case STATE.WAITING:
        this._stateWaiting(dt, elapsed);
        break;
      case STATE.SCROLLING:
        this._stateScrolling(dt, elapsed);
        break;
    }
  }

  _stateWalking(dt, elapsed) {
    // Character walks toward camera
    const charZ = this.character.group.position.z;
    const speed = 3.5;

    if (charZ < -2) {
      this.character.group.position.z += speed * dt;
      this.character.update(dt, elapsed);

      // Gradually reveal lighting
      const progress = THREE.MathUtils.mapLinear(charZ, -12, -2, 0, 1);
      this.keyLight.intensity = progress * 1.5;
      this.rimLight.intensity = progress * 1.0;
      this.fillLight.intensity = progress * 0.6;
      this.hemiLight.intensity = progress * 0.4;
      this.fogSystem.setDensity(0.06 - progress * 0.03);

      // Subtle fog color warm-up
      const fogColor = new THREE.Color().lerpColors(
        new THREE.Color(0x000000),
        new THREE.Color(0x0a0a0a),
        progress
      );
      this.fogSystem.setFogColor(fogColor);
    } else {
      this._changeState(STATE.STOPPING);
    }
  }

  _stateStopping(dt, elapsed) {
    // Decelerate walk
    const decelProgress = Math.min(this.stateTime / 0.5, 1);
    this.character.walkSpeed = THREE.MathUtils.lerp(3.5, 0, decelProgress);
    this.character.walkAmplitude = THREE.MathUtils.lerp(0.45, 0, decelProgress);
    this.character.update(dt, elapsed);

    // Settle limbs to neutral
    if (decelProgress > 0.5) {
      const settleP = (decelProgress - 0.5) * 2;
      this.character.leftThigh.rotation.x *= (1 - settleP);
      this.character.rightThigh.rotation.x *= (1 - settleP);
      this.character.leftArm.rotation.x *= (1 - settleP);
      this.character.rightArm.rotation.x *= (1 - settleP);
    }

    if (decelProgress >= 1) {
      this.character.stopWalking();
      this._changeState(STATE.REACHING);
    }
  }

  _stateReaching(dt, elapsed) {
    const progress = Math.min(this.stateTime / 0.6, 1);
    const eased = this._easeOutCubic(progress);
    this.character.poseReachPocket(eased);

    if (progress >= 1) {
      this._changeState(STATE.PHONE_UP);
    }
  }

  _statePhoneUp(dt, elapsed) {
    const progress = Math.min(this.stateTime / 0.8, 1);
    const eased = this._easeOutCubic(progress);
    this.character.poseHoldPhone(eased);

    // Show phone
    if (this.character.phone) {
      this.character.phone.material.opacity = eased;
      this.character.phoneScreen.material.opacity = eased;
    }

    // Phone light intensifies
    if (this.character.phoneLight) {
      this.character.phoneLight.intensity = eased * 3;
    }

    // Dim other lights
    this.keyLight.intensity = THREE.MathUtils.lerp(1.5, 0.15, eased);
    this.rimLight.intensity = THREE.MathUtils.lerp(1.0, 0.15, eased);
    this.fillLight.intensity = THREE.MathUtils.lerp(0.6, 0.05, eased);
    this.ambientLight.intensity = THREE.MathUtils.lerp(0.2, 0.04, eased);
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.4, 0.08, eased);

    if (progress >= 1) {
      this._changeState(STATE.HOLOGRAM);
    }
  }

  _stateHologram(dt, elapsed) {
    // Subtle phone glow pulsing
    if (this.character.phoneLight) {
      this.character.phoneLight.intensity = 3 + Math.sin(elapsed * 2) * 0.3;
    }

    // Screen glow
    if (this.character.phoneScreen) {
      const glowIntensity = 0.9 + Math.sin(elapsed * 3) * 0.1;
      this.character.phoneScreen.material.color.setRGB(glowIntensity, glowIntensity * 0.95, glowIntensity * 0.85);
    }

    // Trigger hologram text after short delay
    if (this.stateTime > 0.25 && !this._hologramTriggered) {
      this._hologramTriggered = true;
      if (this.onHologramReady) this.onHologramReady();
    }

    // Move to waiting after hologram settles
    if (this.stateTime > 1.5) {
      this._changeState(STATE.WAITING);
    }
  }

  _stateWaiting(dt, elapsed) {
    // Subtle idle animation
    const breathe = Math.sin(elapsed * 1.5) * 0.01;
    this.character.torso.position.y = 2.0 + breathe;
    this.character.head.position.y = 2.85 + breathe;

    // Phone glow continues
    if (this.character.phoneLight) {
      this.character.phoneLight.intensity = 3 + Math.sin(elapsed * 2) * 0.3;
    }
  }

  _stateScrolling(dt, elapsed) {
    // Controlled by scroll progress (set externally)
    // Subtle idle continues
    const breathe = Math.sin(elapsed * 1.5) * 0.01;
    this.character.torso.position.y = 2.0 + breathe;

    if (this.character.phoneLight) {
      this.character.phoneLight.intensity = (3 + Math.sin(elapsed * 2) * 0.3) * (1 - this.scrollProgress);
    }
  }

  _changeState(newState) {
    this.state = newState;
    this.stateTime = 0;
  }

  _easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  /**
   * Called by ScrollDirector to update scroll-driven transitions
   */
  setScrollProgress(progress) {
    this.scrollProgress = progress;

    if (this.state === STATE.WAITING || this.state === STATE.SCROLLING) {
      if (progress > 0) {
        this.state = STATE.SCROLLING;
      }
    }

    // Camera rises
    this.camera.position.y = this.cameraBaseY + progress * 6;
    this.camera.lookAt(0, this.cameraBaseY + progress * 2, -progress * 5);

    // Character fades out
    this.character.setOpacity(1 - progress);

    // Fog fades
    this.fogSystem.setDensity(Math.max(0, 0.03 - progress * 0.03));
    this.fogSystem.setParticleOpacity(0.3 * (1 - progress));

    // Background brightens from black to soft gradient mix
    const bgColor = new THREE.Color().lerpColors(
      new THREE.Color(0x0a0a0a),
      new THREE.Color(0xF4F8FF), // Soft pastel blue
      progress
    );
    this.fogSystem.setFogColor(bgColor);

    // Canvas fades
    this.canvas.style.opacity = 1 - progress;

    // Lights fade
    this.keyLight.intensity = 0.15 * (1 - progress);
    this.rimLight.intensity = 0.15 * (1 - progress);
    this.fillLight.intensity = 0.05 * (1 - progress);
    this.hemiLight.intensity = 0.08 * (1 - progress);

    // Renderer exposure increases for bright transition
    this.renderer.toneMappingExposure = 0.8 + progress * 1.5;
  }

  /**
   * Check if intro animation (pre-scroll) is complete
   */
  isIntroComplete() {
    return this.state >= STATE.WAITING;
  }

  destroy() {
    this.isDestroyed = true;
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
    this.composer.dispose();
    this.scene.clear();
  }
}
