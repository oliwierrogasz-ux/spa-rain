import * as THREE from 'three';

const loader = new THREE.TextureLoader();
function pbr(dir, repeat, aniso) {
  const ld = (f, srgb) => { const t = loader.load(`${dir}/${f}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return { map: ld('diff', true), normalMap: ld('nor'), roughnessMap: ld('rough'), aoMap: ld('ao') };
}

// Mokry asfalt: PBR + clearcoat (film wody) + kałuże (szum w przestrzeni świata obniża roughness).
function wetAsphalt(aniso) {
  const m = new THREE.MeshPhysicalMaterial({ ...pbr('/textures/asphalt', [1, 1], aniso), color: 0x6a6f74, roughness: 0.55, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2 });
  m.onBeforeCompile = sh => {
    sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = `varying vec3 vWP;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){return .5*n(p)+.25*n(p*2.1)+.125*n(p*4.3);}\n` +
      sh.fragmentShader
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nfloat pud=smoothstep(.42,.55,fbm(vWP.xz*.09));roughnessFactor=mix(roughnessFactor*.55,.02,pud);diffuseColor.rgb*=mix(1.,.55,pud);')
        .replace('#include <clearcoat_normal_fragment_begin>', '#include <clearcoat_normal_fragment_begin>\n');
  };
  return m;
}

export async function buildTrack(scene, aniso) {
  const res = await fetch('/track/spa.json');
  if (!res.ok) throw new Error('Brak public/track/spa.json — uruchom: npm run track');
  const { points, width, closed } = await res.json();
  const n = points.length, w = width / 2;
  const pos = [], uv = [], idx = [];
  let dist = 0;
  for (let i = 0; i < n; i++) {
    const a = points[i], b = points[(i + 1) % n], p = points[(i - 1 + n) % n];
    const tx = b.x - p.x, tz = b.z - p.z, l = Math.hypot(tx, tz) || 1;
    const nx = -tz / l, nz = tx / l;
    pos.push(a.x + nx * w, a.y, a.z + nz * w, a.x - nx * w, a.y, a.z - nz * w);
    uv.push(0, dist / 6, 2.3, dist / 6);
    dist += Math.hypot(b.x - a.x, b.z - a.z);
    if (i < n - 1 || closed) { const j = (i + 1) % n; idx.push(i * 2, j * 2, i * 2 + 1, i * 2 + 1, j * 2, j * 2 + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('uv1', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const road = new THREE.Mesh(g, wetAsphalt(aniso));
  road.receiveShadow = true;
  scene.add(road);

  const gm = new THREE.MeshStandardMaterial({ ...pbr('/textures/grass', [400, 400], aniso), color: 0x4f5f45, roughness: 0.9 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), gm);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.3; ground.receiveShadow = true;
  scene.add(ground);

  // próbnik: wysokość i kierunek toru w pobliżu pozycji (okno wyszukiwania wokół ostatniego indeksu)
  let last = 0;
  const sampler = {
    points, closed,
    nearest(x, z) {
      let best = last, bd = Infinity;
      for (let k = -40; k <= 40; k++) { const i = (last + k + n) % n, d = (points[i].x - x) ** 2 + (points[i].z - z) ** 2; if (d < bd) { bd = d; best = i; } }
      last = best; return { i: best, y: points[best].y, d: Math.sqrt(bd) };
    },
    start() { const a = points[0], b = points[4]; return { x: a.x, y: a.y, z: a.z, heading: Math.atan2(b.x - a.x, b.z - a.z) }; },
  };
  return sampler;
}
