import './style.css'
import * as THREE from 'three';
import GUI from 'lil-gui';
import { OrbitControls } from 'three/examples/jsm/Addons.js';

import { scene } from './core/scene.js';
import { camera } from './core/camera.js';
import { renderer } from './core/renderer.js';

import { particles } from './objects/particles.js';
import { generateGalaxy } from './objects/galaxy.js';
import { marsGroup, venusGroup } from './objects/planets.js';

import { setupRaycaster } from './interactions/raycaster.js';

/**
 * GUI
 */
const gui = new GUI();

/**
 * OBJECTS
 */
scene.add(particles);

const galaxy = generateGalaxy();
scene.add(galaxy);

scene.add(marsGroup, venusGroup);

/**
 * CONTROLS
 */
const orbitControl = new OrbitControls(camera, renderer.domElement);

/**
 * INTERACTIONS
 */
const clickableObjects = [marsGroup, venusGroup, galaxy];
setupRaycaster(camera, orbitControl, clickableObjects);

/**
 * ANIMATION
 */
const clock = new THREE.Timer();

const animate = () => {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);

// clickableObjects.forEach(mesh => {
//   const distance = camera.position.distanceTo(mesh.children[1].position);
//   mesh.children[1].visible = distance < 10;
// })

const worldPos = new THREE.Vector3();
clickableObjects.forEach(mesh => {
  mesh.children[1].getWorldPosition(worldPos);
  const distance = camera.position.distanceTo(worldPos);

  mesh.children[1].visible = distance <= 15;
})


};

animate();
