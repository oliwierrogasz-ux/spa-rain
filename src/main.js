import * as THREE from 'three';
import { Engine } from './engine/Engine.js';
import { createEnvironment } from './world/Environment.js';
import { Rain } from './world/Rain.js';
import { buildTrack } from './world/Track.js';
import { loadCar } from './vehicle/CarLoader.js';
import { Dynamics } from './vehicle/Dynamics.js';
import { Input } from './vehicle/Input.js';
import { updateCamera } from './vehicle/Cameras.js';

const $ = id => document.getElementById(id);
if (/iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) $('q').value = 'MOBILE';
$('go').onclick = async () => {
  $('go').disabled = true; $('msg').textContent = 'Ładowanie zasobów…';
  try { await start($('q').value); $('menu').style.display = 'none'; $('hud').style.display = 'block'; }
  catch (e) { console.error(e); $('msg').textContent = e.message; $('go').disabled = false; }
};

async function start(level) {
  const engine = new Engine(level);
  const env = await createEnvironment(engine);
  const track = await buildTrack(engine.scene, engine.q.aniso);
  const { root: car, wheels } = await loadCar(engine.q.aniso);
  engine.scene.add(car);

  const rain = new Rain(engine.q.rain); engine.scene.add(rain.mesh);
  const dyn = new Dynamics(track.start()), input = new Input();
  let t = 0, lapT = 0, lap = 1, lastI = 0, passed = false;
  const clock = new THREE.Clock();

  engine.renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 1 / 30); t += dt; lapT += dt;
    const near = track.nearest(dyn.x, dyn.z);
    const st = dyn.step(dt, input, near.d > 8);
    dyn.y += (near.y - dyn.y) * Math.min(1, dt * 12);

    car.position.set(dyn.x, dyn.y, dyn.z);
    car.rotation.set(0, dyn.heading, 0);
    car.updateMatrixWorld(true);
    for (const w of wheels) w.rotation.x += (dyn.vz * dt) / 0.33; // obrót kół (prowizoryczna oś)

    updateCamera(engine.camera, car, input.cam, dt, st.kmh);
    rain.update(t, engine.camera.position);
    env.update(car.position);

    // okrążenia: przejście przez indeks 0
    if (near.i > track.points.length * 0.5) passed = true;
    if (passed && lastI > track.points.length * 0.9 && near.i < track.points.length * 0.1) { lap++; lapT = 0; passed = false; }
    lastI = near.i;

    $('kmh').textContent = Math.round(st.kmh);
    $('gear').textContent = st.kmh < 1 ? 'N' : st.gear;
    $('rpm').firstElementChild.style.width = Math.min(100, (st.rpm - 4500) / 90) + '%';
    $('lap').textContent = lap;
    $('time').textContent = `${Math.floor(lapT / 60)}:${(lapT % 60).toFixed(1).padStart(4, '0')}`;
    engine.render();
  });
}
