import './style.css'
import * as THREE from 'three';
import GUI from 'lil-gui';
import { OrbitControls } from 'three/examples/jsm/Addons.js';

/**
 * GUI
 */

const gui = new GUI();

/**
 * CANVA
 */
const canvas = document.querySelector("#app");

/**
 * TEXTURE LOADER
 */
const textureLoader = new THREE.TextureLoader();

const starParticleTexture = textureLoader.load("./star_04.png");
const marsTexture = textureLoader.load("./2k_mars.jpg");

starParticleTexture.colorSpace = THREE.SRGBColorSpace;
marsTexture.colorSpace = THREE.SRGBColorSpace;
/**
 * SCENE
 */
const scene = new THREE.Scene();

/**
 * CAMERA
 */
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.z = 3;

/**
 * PARTICLES
 */
const particlesGeometry = new THREE.BufferGeometry();
const particlesMaterial = new THREE.PointsMaterial({
  color: "white",
  map: starParticleTexture,
  transparent: true,
  alphaTest: 0.0001,
  depthTest: true
})

const count = 3000;
const positions = new Float32Array(count * 3);

for (let i = 0; i < count * 3; i++) {
  positions[i] = (Math.random() - 0.5) * 100
}

particlesGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

const particles = new THREE.Points(particlesGeometry, particlesMaterial)
scene.add(particles)

/**
 * PLANETS
 */


const sphereGeometry = new THREE.SphereGeometry(1, 32, 32);
const sphereMaterial = new THREE.MeshBasicMaterial({ map: marsTexture, transparent: true });

const planet1 = new THREE.Mesh(sphereGeometry, sphereMaterial);
planet1.position.set(21, 0, -21);

// gui.add(planet1.position, "x").min(0).max(100).step(0.001);
// gui.add(planet1.position, "z").min(-100).max(0).step(0.001);
// gui.add(planet1.position, "y").min(-100).max(100).step(0.001);

scene.add(planet1)

// Renderer setup
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

/**
 * CONTROLS
 */
const orbitControl = new OrbitControls(camera, renderer.domElement);
scene.add(orbitControl);


// Handle window resize
window.addEventListener('resize', () => {
  const width = window.innerWidth;
  const height = window.innerHeight;

  // Update camera
  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  // Update renderer
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// Clock for time tracking
const clock = new THREE.Timer();

// Animation loop
const animate = () => {
  requestAnimationFrame(animate);

  // Update animations here using elapsedTime

  // Render the scene
  renderer.render(scene, camera);
};

animate();