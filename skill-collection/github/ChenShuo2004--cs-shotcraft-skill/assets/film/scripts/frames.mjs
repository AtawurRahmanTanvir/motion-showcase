// Batch key-frame export for eyeballing the cut: one bundle, one browser,
// many stills — far faster than calling `remotion still` in a loop.
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';

const frames = process.argv.slice(2).map(Number);
const id = process.env.COMP ?? 'Film';
const scale = Number(process.env.SCALE ?? 0.5);

const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const composition = await selectComposition({ serveUrl, id });

for (const frame of frames) {
  const output = path.resolve(`out/frames/${id}-${String(frame).padStart(4, '0')}.png`);
  await renderStill({ composition, serveUrl, output, frame, overwrite: true, scale });
  console.log('ok', frame);
}
process.exit(0);
