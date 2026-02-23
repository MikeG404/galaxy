import * as THREE from 'three';
import { createTextGeometry } from '../utils/fonts.js';

export const galaxyParameter = {
  count: 100000,
  size: 0.01,
  radius: 5,
  branches: 3,
  spin: 1,
  randomness: 0.2,
  randomnessPow: 3,
  insideColor: '#ff6030',
  outsideColor: '#1b3984',
};

export const generateGalaxy = () => {
  const geometry = new THREE.BufferGeometry();
  const pos = new Float32Array(galaxyParameter.count * 3);
  const colors = new Float32Array(galaxyParameter.count * 3);

  const colorInside = new THREE.Color(galaxyParameter.insideColor);
  const colorOutside = new THREE.Color(galaxyParameter.outsideColor);

  for (let i = 0; i < galaxyParameter.count; i++) {
    const i3 = i * 3;

    const radius = Math.random() * galaxyParameter.radius;
    const spinAngle = radius * galaxyParameter.spin;
    const branchAngle = (i % galaxyParameter.branches) / galaxyParameter.branches * Math.PI * 2;

    const randomX = Math.pow(Math.random(), galaxyParameter.randomnessPow) * (Math.random() < 0.5 ? 1 : -1) * galaxyParameter.randomness * radius;
    const randomY = Math.pow(Math.random(), galaxyParameter.randomnessPow) * (Math.random() < 0.5 ? 1 : -1) * galaxyParameter.randomness * radius;
    const randomZ = Math.pow(Math.random(), galaxyParameter.randomnessPow) * (Math.random() < 0.5 ? 1 : -1) * galaxyParameter.randomness * radius;

    pos[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX;
    pos[i3 + 1] = randomY;
    pos[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;

    const mixedColor = colorInside.clone();
    mixedColor.lerp(colorOutside, radius / galaxyParameter.radius);

    colors[i3] = mixedColor.r;
    colors[i3 + 1] = mixedColor.g;
    colors[i3 + 2] = mixedColor.b;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: galaxyParameter.size,
    sizeAttenuation: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
  });

  const galaxy = new THREE.Points(geometry, material);
  galaxy.name = "galaxy"

  const galaxyText = createTextGeometry(galaxy.name);
  galaxyText.position.y = 3;

  const galaxyGroup = new THREE.Group();
  galaxyGroup.position.set(-10, -5, -20);
  galaxyGroup.add(galaxy, galaxyText);

  return galaxyGroup;
};
