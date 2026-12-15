import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

export async function createEnvironment(engine) {
  const { scene, renderer } = engine;
  const hdr = await new RGBELoader().loadAsync('/hdri/sky.hdr');
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(hdr).texture;
  scene.environment = env;
  scene.background = env;
  scene.backgroundBlurriness = 0.05;
  scene.environmentIntensity = 0.55;       // ulewa = przyciemnione niebo
  scene.fog = new THREE.FogExp2(0x7d8790, 0.0042); // ograniczona widoczność

  const sun = new THREE.DirectionalLight(0xcfd8e0, 1.1); // słabe, rozproszone światło
  sun.castShadow = true;
  const s = sun.shadow; s.mapSize.set(engine.q.shadow, engine.q.shadow);
  Object.assign(s.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 300 });
  s.bias = -0.0002; s.normalBias = 0.05;
  scene.add(sun, sun.target);
  return {
    update(p) { sun.position.set(p.x + 60, p.y + 120, p.z + 40); sun.target.position.copy(p); sun.target.updateMatrixWorld(); },
  };
}
