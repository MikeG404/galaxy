import * as THREE from 'three';
import { marsTexture, venusTexture } from '../utils/textures.js';
import { createTextGeometry } from '../utils/fonts.js';

const sphereGeometry = new THREE.SphereGeometry(1, 32, 32);

const marsMaterial = new THREE.MeshBasicMaterial({ map: marsTexture, transparent: true });
const venusMaterial = new THREE.MeshBasicMaterial({ map: venusTexture, transparent: true });

const mars = new THREE.Mesh(sphereGeometry, marsMaterial);
mars.name = 'mars';

export const venus = new THREE.Mesh(sphereGeometry, venusMaterial);
venus.name = 'venus';

const marsText = createTextGeometry(mars.name)
export const venusText = createTextGeometry(venus.name)

export const marsGroup = new THREE.Group();
marsText.position.y = 1.5
marsGroup.position.set(21, 0, -21)
marsGroup.add(mars, marsText)

export const venusGroup = new THREE.Group();
venusText.position.y = 1.5
venusGroup.position.set(3, 0, -10)
venusGroup.add(venus, venusText)
