import * as THREE from 'three';
import { starParticleTexture } from '../utils/textures.js';

const particlesGeometry = new THREE.BufferGeometry();
const particlesMaterial = new THREE.PointsMaterial({
  color: "white",
  map: starParticleTexture,
  transparent: true,
  alphaTest: 0.0001,
  depthTest: true
});

const count = 3000;
const positions = new Float32Array(count * 3);

for (let i = 0; i < count * 3; i++) {
  positions[i] = (Math.random() - 0.5) * 200;
}

particlesGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

export const particles = new THREE.Points(particlesGeometry, particlesMaterial);
