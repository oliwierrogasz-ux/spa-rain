// Buduje oś toru Spa z OpenStreetMap (Overpass) + wysokości (Open-Meteo) -> public/track/spa.json
import { mkdir, writeFile } from 'node:fs/promises';
const BBOX = '50.420,5.945,50.455,5.995';
const q = `[out:json][timeout:60];way["highway"="raceway"](${BBOX});out geom;`;
const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: 'data=' + encodeURIComponent(q) });
if (!r.ok) throw new Error('Overpass HTTP ' + r.status);
const ways = (await r.json()).elements.filter(w => w.geometry && !w.tags?.service && !/pit/i.test(JSON.stringify(w.tags)));
if (!ways.length) throw new Error('Brak torów w OSM dla BBOX — sprawdź bounding box.');
const lat0 = 50.4372, lon0 = 5.9714, R = 6371000, rad = Math.PI / 180;
const prj = p => ({ x: (p.lon - lon0) * rad * R * Math.cos(lat0 * rad), z: -(p.lat - lat0) * rad * R, lat: p.lat, lon: p.lon });
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// łączenie odcinków w pętlę (zachłannie po końcach)
let segs = ways.map(w => w.geometry.map(prj));
let line = segs.shift();
while (segs.length) {
  let best = null;
  for (let i = 0; i < segs.length; i++) for (const rev of [false, true]) {
    const s = rev ? [...segs[i]].reverse() : segs[i], d = dist(line.at(-1), s[0]);
    if (!best || d < best.d) best = { i, s, d };
  }
  if (best.d > 40) break; segs.splice(best.i, 1); line = line.concat(best.s);
}
// resampling co ~4 m
const pts = [line[0]]; let acc = 0;
for (let i = 1; i < line.length; i++) { acc += dist(line[i - 1], line[i]); if (acc >= 4) { pts.push(line[i]); acc = 0; } }
// wysokości
const el = [];
for (let i = 0; i < pts.length; i += 100) {
  const c = pts.slice(i, i + 100);
  const u = `https://api.open-meteo.com/v1/elevation?latitude=${c.map(p => p.lat.toFixed(6)).join(',')}&longitude=${c.map(p => p.lon.toFixed(6)).join(',')}`;
  const j = await (await fetch(u)).json(); el.push(...j.elevation);
}
const sm = el.map((_, i) => { let s = 0, n = 0; for (let k = -6; k <= 6; k++) { s += el[(i + k + el.length) % el.length]; n++; } return s / n; });
const min = Math.min(...sm);
const out = { width: 14, closed: dist(pts[0], pts.at(-1)) < 60, points: pts.map((p, i) => ({ x: +p.x.toFixed(2), y: +(sm[i] - min).toFixed(2), z: +p.z.toFixed(2) })) };
await mkdir('public/track', { recursive: true });
await writeFile('public/track/spa.json', JSON.stringify(out));
console.log(`Zapisano ${out.points.length} punktów, zamknięta pętla: ${out.closed}`);
