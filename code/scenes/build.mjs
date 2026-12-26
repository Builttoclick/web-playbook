// build.mjs: bundles every scene's src/main.js into <scene>/main.min.js (esbuild, tree-shaken, minified) and
// prints the real weight (min + gzip -9) of each. Run `npm install` in this folder first.
//   node build.mjs            (all)        node build.mjs glass-mark city-map   (some)
import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const HERE = path.dirname(fileURLToPath(import.meta.url));

const asked = process.argv.slice(2);
const scenes = readdirSync(HERE, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !['kit', 'qa', 'node_modules'].includes(d.name) && existsSync(path.join(HERE, d.name, 'src', 'main.js')))
  .map((d) => d.name)
  .filter((n) => !asked.length || asked.includes(n));

for (const s of scenes) {
  const out = path.join(HERE, s, 'main.min.js');
  await esbuild.build({
    entryPoints: [path.join(HERE, s, 'src', 'main.js')],
    outfile: out,
    bundle: true,
    minify: true,
    format: 'esm',
    target: ['es2020', 'safari15'],
    legalComments: 'none',
    logLevel: 'warning',
  });
  const buf = readFileSync(out);
  console.log(`${s.padEnd(16)} ${(buf.length / 1024).toFixed(1).padStart(7)} KB min  ${(gzipSync(buf, { level: 9 }).length / 1024).toFixed(1).padStart(6)} KB gz`);
}
