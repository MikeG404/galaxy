import './style.css'
import * as THREE from 'three';
import { gsap } from "gsap";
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

const particles = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particles);

/**
 * GALAXY
 */
const galaxyParameter = {};
galaxyParameter.count = 100000
galaxyParameter.size = 0.01
galaxyParameter.radius = 5
galaxyParameter.branches = 3
galaxyParameter.spin = 1
galaxyParameter.randomness = 0.2
galaxyParameter.randomnessPow = 3
galaxyParameter.insideColor = '#ff6030'
galaxyParameter.outsideColor = '#1b3984'

let geometry = null;
let pos = null;
let galaxy = null;

const generateGalaxy = () => {
  geometry = new THREE.BufferGeometry();
  pos = new Float32Array(galaxyParameter.count * 3)
  const colors = new Float32Array(galaxyParameter.count * 3)

  const colorInside = new THREE.Color(galaxyParameter.insideColor)
  const colorOutside = new THREE.Color(galaxyParameter.outsideColor)

  for (let i = 0; i < galaxyParameter.count; i++) {
    const i3 = i * 3;

    const radius = Math.random() * galaxyParameter.radius;
    const spinAngle = radius * galaxyParameter.spin;
    const branchAngle = (i % galaxyParameter.branches) / galaxyParameter.branches * Math.PI * 2;

    const randomX = Math.pow(Math.random(), galaxyParameter.randomnessPow) * (Math.random() < 0.5 ? 1 : - 1) * galaxyParameter.randomness * radius
    const randomY = Math.pow(Math.random(), galaxyParameter.randomnessPow) * (Math.random() < 0.5 ? 1 : - 1) * galaxyParameter.randomness * radius
    const randomZ = Math.pow(Math.random(), galaxyParameter.randomnessPow) * (Math.random() < 0.5 ? 1 : - 1) * galaxyParameter.randomness * radius

    pos[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX
    pos[i3 + 1] = randomY
    pos[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ

    // Color gradient
    const mixedColor = colorInside.clone()
    mixedColor.lerp(colorOutside, radius / galaxyParameter.radius)

    colors[i3] = mixedColor.r
    colors[i3 + 1] = mixedColor.g
    colors[i3 + 2] = mixedColor.b
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: galaxyParameter.size,
    sizeAttenuation: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true
  })

  galaxy = new THREE.Points(geometry, material)
  scene.add(galaxy)
};

generateGalaxy();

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
const clickableObjects = [mars, venus, galaxy];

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

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener('click', (event) => {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);

  const intersects = raycaster.intersectObjects(clickableObjects);

  if (intersects.length > 0) {
    const clickedPlanet = intersects[0].object;

    const direction = new THREE.Vector3()
      .subVectors(camera.position, clickedPlanet.position)
      .normalize();

    const distance = 3;
    const targetPos = new THREE.Vector3()
      .copy(clickedPlanet.position)
      .add(direction.multiplyScalar(distance));

    // Phase 1 : rotation smooth vers la planète
    const startTarget = orbitControl.target.clone();
    gsap.to(startTarget, {
      x: clickedPlanet.position.x,
      y: clickedPlanet.position.y,
      z: clickedPlanet.position.z,
      duration: 1,
      ease: "power2.inOut",
      onUpdate: () => {
        orbitControl.target.copy(startTarget);
        orbitControl.update();
      },
      onComplete: () => {
        // Phase 2 : déplacement vers la planète
        gsap.to(camera.position, {
          x: targetPos.x,
          y: targetPos.y,
          z: targetPos.z,
          duration: 1.5,
          ease: "power2.out",
          onUpdate: () => {
            orbitControl.target.copy(clickedPlanet.position);
            orbitControl.update();
          }
        })
      }
    })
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