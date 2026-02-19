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
const venusTexture = textureLoader.load("./2k_venus_surface.jpg");

starParticleTexture.colorSpace = THREE.SRGBColorSpace;
marsTexture.colorSpace = THREE.SRGBColorSpace;
venusTexture.colorSpace = THREE.SRGBColorSpace;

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
  positions[i] = (Math.random() - 0.5) * 200
}

particlesGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

const particles = new THREE.Points(particlesGeometry, particlesMaterial)
scene.add(particles)

/**
 * PLANETS
 */
const sphereGeometry = new THREE.SphereGeometry(1, 32, 32);

const marsMaterial = new THREE.MeshBasicMaterial({ map: marsTexture, transparent: true });
const venusMaterial = new THREE.MeshBasicMaterial({ map: venusTexture, transparent: true });

const mars = new THREE.Mesh(sphereGeometry, marsMaterial);
mars.name = 'mars';

const venus = new THREE.Mesh(sphereGeometry, venusMaterial);
venus.name = 'venus';

mars.position.set(21, 0, -21);
venus.position.set(3, 0, -10);

// Tableau contenant uniquement les objets cliquables (les planètes)
const clickableObjects = [mars, venus];

// gui.add(venus.position, "x").min(0).max(100).step(0.001);
// gui.add(venus.position, "z").min(-100).max(0).step(0.001);
// gui.add(venus.position, "y").min(-100).max(100).step(0.001);

scene.add(mars, venus)

// Renderer setup
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

/**
 * CONTROLS
 */
const orbitControl = new OrbitControls(camera, renderer.domElement);

/**
 * HANDLE CLICK — Raycasting
 *
 * Le Raycaster envoie un rayon invisible depuis la caméra à travers la position
 * de la souris dans le monde 3D. S'il touche un objet, on récupère l'intersection.
 *
 * Étapes clés :
 *  1. Convertir les coordonnées pixel de la souris en coordonnées normalisées (-1 à +1)
 *  2. Lancer le rayon depuis la caméra dans la direction de la souris
 *  3. Tester les intersections UNIQUEMENT avec les objets cliquables (pas les particules)
 *  4. Réagir au clic (ici : log + préparation pour ton animation)
 */

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener('click', (event) => {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);

  const intersects = raycaster.intersectObjects(clickableObjects);

  if (intersects.length > 0) {
    const clickedPlanet = intersects[0].object;

    camera.position.set(
      clickedPlanet.position.x,
      clickedPlanet.position.y + 2,
      clickedPlanet.position.z + 3
    )

    orbitControl.target.copy(clickedPlanet.position)
    orbitControl.update()
  }
});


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