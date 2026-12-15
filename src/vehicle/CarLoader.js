import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import cfg from './car.config.json';

// Ładuje prawdziwy model GLB bolidu. Nie ma modelu zastępczego: brak pliku = czytelny błąd.
export async function loadCar(aniso = 8) {
  const draco = new DRACOLoader().setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
  const loader = new GLTFLoader().setDRACOLoader(draco).setMeshoptDecoder(MeshoptDecoder);
  let gltf;
  try { gltf = await loader.loadAsync(cfg.model); }
  catch { throw new Error(`Brak modelu ${cfg.model}. Zobacz SETUP.md, krok 2 (pobranie bolidu ze Sketchfab).`); }

  const model = gltf.scene;
  // normalizacja skali i środka (model bywa w cm albo w innych jednostkach)
  const box = new THREE.Box3().setFromObject(model), size = box.getSize(new THREE.Vector3());
  const long = Math.max(size.x, size.z);
  model.scale.multiplyScalar(cfg.targetLengthMeters / long);
  box.setFromObject(model);
  const c = box.getCenter(new THREE.Vector3());
  model.position.set(-c.x, -box.min.y, -c.z);
  const root = new THREE.Group(); root.add(model);
  model.rotation.y = THREE.MathUtils.degToRad(cfg.yawOffsetDeg);

  const wheelRe = new RegExp(cfg.wheelNamePattern, 'i'), wheels = [];
  model.traverse(o => {
    if (wheelRe.test(o.name) && !o.isScene) wheels.push(o);
    if (!o.isMesh) return;
    o.castShadow = true; o.receiveShadow = true;
    for (const m of [].concat(o.material)) {
      if (m.envMapIntensity !== undefined) m.envMapIntensity = cfg.envMapIntensity;
      for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap']) if (m[k]) m[k].anisotropy = aniso;
      if (m.map) m.map.colorSpace = THREE.SRGBColorSpace;
      if (m.transparent || /glass|visor|windshield/i.test(m.name)) { m.depthWrite = false; m.roughness = 0.05; }
      m.needsUpdate = true;
    }
  });
  console.info(`[car] ${long.toFixed(2)} m → ${cfg.targetLengthMeters} m, obiekty kół: ${wheels.map(w => w.name).join(', ') || 'nie znaleziono (zmień wheelNamePattern)'}`);
  return { root, wheels };
}
