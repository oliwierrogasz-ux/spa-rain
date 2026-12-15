import * as THREE from 'three';
// Tryby: 0 za autem, 1 kokpit, 2 z przodu. Kolejne (boczna, TV) dodawać jako nowe wpisy w MODES.
const MODES = [
  { off: new THREE.Vector3(0, 2.1, -7.5), look: new THREE.Vector3(0, 1.0, 6), fov: 62 },
  { off: new THREE.Vector3(0, 0.95, 0.4), look: new THREE.Vector3(0, 0.9, 20), fov: 80 },
  { off: new THREE.Vector3(0, 0.9, 5.2), look: new THREE.Vector3(0, 0.7, -4), fov: 62 },
];
const tmp = new THREE.Vector3(), look = new THREE.Vector3(), cur = new THREE.Vector3();
export function updateCamera(camera, carRoot, mode, dt, speedKmh) {
  const m = MODES[mode];
  tmp.copy(m.off).applyMatrix4(carRoot.matrixWorld);
  cur.lerp(tmp, mode === 1 ? 1 : 1 - Math.exp(-dt * 8));
  camera.position.copy(cur);
  look.copy(m.look).applyMatrix4(carRoot.matrixWorld);
  camera.lookAt(look);
  const fov = m.fov + Math.min(14, speedKmh / 25);
  if (Math.abs(camera.fov - fov) > 0.05) { camera.fov = fov; camera.updateProjectionMatrix(); }
}
