// depth.mjs: a depth map from ONE photo, locally and free (Depth Anything V2 Small, Apache-2.0, via
// transformers.js on the CPU; the model, about 25 MB at q8, downloads once to the Hugging Face cache).
//   npm install @huggingface/transformers sharp     (once, in code/scenes)
//   node depth-photo/depth.mjs photos/city-towers-1280.webp photos/city-towers-depth.webp [--width 1024]
// Output: grayscale, the same aspect as the photo, near = white, far = black (.webp or .png by the extension).
// The larger variants of the model (Base, Large) are CC-BY-NC: never use them for a client's site.
import { pipeline, RawImage } from '@huggingface/transformers';
import sharp from 'sharp';

const [src, out] = process.argv.slice(2);
const wi = process.argv.indexOf('--width');
const WIDTH = wi > 0 ? +process.argv[wi + 1] : 1024;
if (!src || !out) { console.error('usage: node depth.mjs <photo> <out.webp|png> [--width 1024]'); process.exit(1); }

const t0 = Date.now();
const estimate = await pipeline('depth-estimation', 'onnx-community/depth-anything-v2-small', { dtype: 'q8' });
const res = await estimate(await RawImage.read(src));
const d = res.depth;                                   // RawImage, 1 channel, model resolution
const meta = await sharp(src).metadata();
const height = Math.round(WIDTH * meta.height / meta.width);
let img = sharp(Buffer.from(d.data), { raw: { width: d.width, height: d.height, channels: 1 } })
  .resize(WIDTH, height, { fit: 'fill' })
  .normalise()                                          // stretch to the full 0..255 range
  .blur(1.2);                                           // soften the steps so the relief has no terraces
img = out.endsWith('.webp') ? img.webp({ quality: 90 }) : img.png({ compressionLevel: 9 });
await img.toFile(out);
console.log(`depth ${d.width}x${d.height} -> ${out} ${WIDTH}x${height} in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
