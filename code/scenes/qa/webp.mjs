// qa/webp.mjs: PNG or JPG to WebP with sharp (some ffmpeg builds have no WebP encoder).
//   node qa/webp.mjs <in> <out.webp> [--width 1600] [--quality 78]
import sharp from 'sharp';
const [src, out] = process.argv.slice(2);
const opt = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? +process.argv[i + 1] : d; };
if (!src || !out) { console.error('usage: node qa/webp.mjs <in> <out.webp> [--width 1600] [--quality 78]'); process.exit(2); }
const info = await sharp(src).resize({ width: opt('--width', 1600), withoutEnlargement: true }).webp({ quality: opt('--quality', 78) }).toFile(out);
console.log(`${out} ${info.width}x${info.height} ${(info.size / 1024).toFixed(1)} KB`);
