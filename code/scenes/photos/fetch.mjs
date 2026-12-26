// photos/fetch.mjs: downloads the sample photos the corridor and depth-photo scenes use, from Wikimedia Commons,
// and writes the WebP sizes the pages ask for (480 and 800 wide, plus 1280 for city-towers). The photos are
// CC BY-SA, so they are NOT in this repository: each person fetches them. Credits: photos/README.md.
//   npm install && node photos/fetch.mjs
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const thumb = (hash, file) => `https://thumb.wikimedia.org/wikipedia/commons/thumb/${hash[0]}/${hash}/${file}/1920px-${file}`;

const PHOTOS = [
  ['bricklayer-j1', thumb('ca', 'Bricklayer_J1.jpg')],
  ['bricklayer-j2', thumb('47', 'Bricklayer_J2.jpg')],
  ['bricklayer-j3', thumb('ad', 'Bricklayer_J3.jpg')],
  ['bricklayer-j4', thumb('db', 'Bricklayer_J4.jpg')],
  ['rebar-workers-j1', thumb('ce', 'Rebar_workers_J1.jpg')],
  ['rebar-worker-j2', thumb('34', 'Rebar_worker_J2.jpg')],
  ['rebar-worker-j1', thumb('fd', 'Rebar_worker_J1.jpg')],
  ['formwork-479', thumb('4e', 'Formwork_%28479%29.jpg')],
  ['brazil-formwork', thumb('d3', 'Brazil_Formwork.JPG')],
  ['city-towers', thumb('fb', 'Efificios_en_Asunci%C3%B3n_Paraguay.jpg'), [480, 800, 1280]],
];

for (const [slug, url, widths = [480, 800]] of PHOTOS) {
  // Wikimedia asks automated clients for a descriptive User-Agent
  const res = await fetch(url, { headers: { 'User-Agent': 'web-playbook-scene-samples/1.0 (sample photo fetch)' } });
  if (!res.ok) { console.error(`${slug}: HTTP ${res.status}`); process.exitCode = 1; continue; }
  const buf = Buffer.from(await res.arrayBuffer());
  for (const w of widths) {
    // the corridor frames are 4:3; city-towers keeps its own ratio (the depth map must match it)
    const pipe = sharp(buf).resize(slug === 'city-towers' ? { width: w } : { width: w, height: Math.round(w * 0.75), fit: 'cover' });
    const out = path.join(HERE, `${slug}-${w}.webp`);
    const info = await pipe.webp({ quality: w > 800 ? 80 : 68 }).toFile(out);
    console.log(`${path.basename(out).padEnd(26)} ${info.width}x${info.height} ${(info.size / 1024).toFixed(1)} KB`);
  }
  await new Promise((r) => setTimeout(r, 400));   // be gentle with the thumbnail servers
}
console.log('\nNext, for depth-photo: node depth-photo/depth.mjs photos/city-towers-1280.webp photos/city-towers-depth.webp');
writeFileSync(path.join(HERE, '.fetched'), new Date().toISOString() + '\n');
