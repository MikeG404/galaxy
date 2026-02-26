import * as THREE from 'three';
import { gsap } from 'gsap';

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

let currentTarget = null;

export const setupRaycaster = (camera, controls, clickableObjects) => {
  window.addEventListener('click', (event) => {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    const intersects = raycaster.intersectObjects(clickableObjects, true);

    if (intersects.length > 0) {
      const clickedPlanet = intersects[0].object;

      if (clickedPlanet === currentTarget) return;

      currentTarget = clickedPlanet;

      const worldPos = new THREE.Vector3();
      clickedPlanet.getWorldPosition(worldPos);

      const direction = new THREE.Vector3()
        .subVectors(camera.position, worldPos)
        .normalize();

      const distance = clickedPlanet.name === "galaxy"  ? 8 : 3;
      const targetPos = new THREE.Vector3()
        .copy(worldPos)
        .add(direction.multiplyScalar(distance));

      // Phase 1 : rotation smooth vers la planète
      const startTarget = controls.target.clone();
      gsap.to(startTarget, {
        x: worldPos.x,
        y: worldPos.y,
        z: worldPos.z,
        duration: 1,
        ease: "power2.inOut",
        onUpdate: () => {
          controls.target.copy(startTarget);
          controls.update();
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
              controls.target.copy(worldPos);
              controls.update();
            }
          });
        }
      });
    }
  });
};
