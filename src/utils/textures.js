import * as THREE from 'three';

const textureLoader = new THREE.TextureLoader();

export const starParticleTexture = textureLoader.load("./star_04.png");
export const marsTexture = textureLoader.load("./2k_mars.jpg");
export const venusTexture = textureLoader.load("./2k_venus_surface.jpg");

starParticleTexture.colorSpace = THREE.SRGBColorSpace;
marsTexture.colorSpace = THREE.SRGBColorSpace;
venusTexture.colorSpace = THREE.SRGBColorSpace;
