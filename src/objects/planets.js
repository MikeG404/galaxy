import * as THREE from 'three';
import { marsTexture, venusTexture } from '../utils/textures.js';

const sphereGeometry = new THREE.SphereGeometry(1, 32, 32);

const marsMaterial = new THREE.MeshBasicMaterial({ map: marsTexture, transparent: true });
const venusMaterial = new THREE.MeshBasicMaterial({ map: venusTexture, transparent: true });

export const mars = new THREE.Mesh(sphereGeometry, marsMaterial);
mars.name = 'mars';

export const venus = new THREE.Mesh(sphereGeometry, venusMaterial);
venus.name = 'venus';

mars.position.set(21, 0, -21);
venus.position.set(3, 0, -10);
