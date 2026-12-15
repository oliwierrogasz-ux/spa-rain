// Pobiera HDRI i tekstury PBR z Poly Haven (CC0) przez API api.polyhaven.com
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const RES = '2k'; // zmień na '4k' dla jeszcze lepszej jakości (większe pliki)
// UWAGA: identyfikatory tekstur sprawdź na polyhaven.com/textures (skrypt zgłosi błąd, jeśli ID nie istnieje).
const HDRI = { id: 'quarry_cloudy', out: 'public/hdri/sky.hdr' };
const TEXTURES = [
  { id: 'asphalt_02', dir: 'public/textures/asphalt' },
  { id: 'forrest_ground_01', dir: 'public/textures/grass' },
];
const MAPS = { Diffuse: 'diff', nor_gl: 'nor', Rough: 'rough', AO: 'ao' };

async function api(id) {
  const r = await fetch(`https://api.polyhaven.com/files/${id}`);
  if (!r.ok) throw new Error(`Poly Haven: brak zasobu "${id}" (HTTP ${r.status}). Wyszukaj ID na polyhaven.com.`);
  return r.json();
}
async function save(url, file) {
  const r = await fetch(url); if (!r.ok) throw new Error(`${url} -> ${r.status}`);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, Buffer.from(await r.arrayBuffer()));
  console.log('  ok', file);
}
try {
  console.log('HDRI', HDRI.id);
  const h = await api(HDRI.id);
  await save((h.hdri[RES] || h.hdri['1k']).hdr.url, HDRI.out);
  for (const t of TEXTURES) {
    console.log('Tekstura', t.id);
    const f = await api(t.id);
    for (const [key, name] of Object.entries(MAPS)) {
      const m = f[key]?.[RES]?.jpg; if (m) await save(m.url, `${t.dir}/${name}.jpg`);
    }
  }
  console.log('\nGotowe. Teraz pobierz bolid ze Sketchfab (SETUP.md, krok 2).');
} catch (e) { console.error('\nBŁĄD:', e.message); process.exit(1); }
