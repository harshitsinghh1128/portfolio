/**
 * FogSystem.js — Cinematic Fog + Dust Particles
 * 
 * Exponential fog with animated density and sparse floating particles.
 */
import * as THREE from 'three';

export class FogSystem {
  constructor(scene) {
    this.scene = scene;
    this.particles = null;
    this.particleCount = 80;

    this._createFog();
    this._createParticles();
  }

  _createFog() {
    this.scene.fog = new THREE.FogExp2(0x000000, 0.06);
  }

  _createParticles() {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(this.particleCount * 3);
    const sizes = new Float32Array(this.particleCount);
    const opacities = new Float32Array(this.particleCount);

    for (let i = 0; i < this.particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = Math.random() * 5 - 1;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 30 - 5;

      sizes[i] = Math.random() * 0.04 + 0.01;
      opacities[i] = Math.random() * 0.5 + 0.1;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.PointsMaterial({
      color: 0x888888,
      size: 0.03,
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);
  }

  update(elapsedTime) {
    if (!this.particles) return;

    const positions = this.particles.geometry.attributes.position.array;

    for (let i = 0; i < this.particleCount; i++) {
      // Gentle drift
      positions[i * 3] += Math.sin(elapsedTime * 0.3 + i) * 0.001;
      positions[i * 3 + 1] += Math.cos(elapsedTime * 0.2 + i * 0.5) * 0.0008;
      positions[i * 3 + 2] += 0.003;

      // Reset particles that drift too close
      if (positions[i * 3 + 2] > 5) {
        positions[i * 3 + 2] = -25;
        positions[i * 3] = (Math.random() - 0.5) * 20;
        positions[i * 3 + 1] = Math.random() * 5 - 1;
      }
    }

    this.particles.geometry.attributes.position.needsUpdate = true;
  }

  setDensity(density) {
    if (this.scene.fog) {
      this.scene.fog.density = density;
    }
  }

  setParticleOpacity(opacity) {
    if (this.particles) {
      this.particles.material.opacity = opacity;
    }
  }

  setFogColor(color) {
    if (this.scene.fog) {
      this.scene.fog.color.set(color);
    }
    this.scene.background = new THREE.Color(color);
  }
}
