import * as THREE from 'three';
import { FontLoader, TextGeometry } from 'three/examples/jsm/Addons.js';

const loader = new FontLoader();
const font = await loader.loadAsync("./fonts/Orbitron_Regular.json");

export function createTextGeometry(text) {
    const geometry = new TextGeometry(text, {
        font: font,
        size: 0.3,
        depth: 0.02,
        curveSegments: 12
    });
    geometry.center();
    return new THREE.Mesh(geometry);
}