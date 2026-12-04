// Freeze-frame jitter check: crop the same window region from consecutive
// stills and hash them. Identical hashes = the camera is actually parked.
// Windows-friendly (no bash/md5). Requires ffmpeg on PATH.
//
//   node scripts/jitter-check.mjs --crop=600:400:1150:400 460 461 462 463
//
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const cropArg = args.find((a) => a.startsWith('--crop='));
const crop = cropArg ? cropArg.slice('--crop='.length) : '600:400:1150:400';
const id = process.env.COMP ?? 'Film';
const frames = args.filter((a) => !a.startsWith('--')).map(Number);

if (!frames.length) {
  console.error('usage: node scripts/jitter-check.mjs [--crop=W:H:X:Y] 460 461 462 463');
  process.exit(1);
}

const tmp = path.resolve('out/jitter');
mkdirSync(tmp, { recursive: true });

const hashes = [];
for (const frame of frames) {
  const src = path.resolve(`out/frames/${id}-${String(frame).padStart(4, '0')}.png`);
  if (!existsSync(src)) {
    console.error(`missing still: ${src}\nrun: SCALE=1 COMP=${id} node scripts/frames.mjs ${frames.join(' ')}`);
    process.exit(1);
  }
  const dst = path.join(tmp, `${frame}.png`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-vf', `crop=${crop}`, dst], {
    stdio: 'inherit',
  });
  const hash = createHash('sha256').update(readFileSync(dst)).digest('hex').slice(0, 16);
  hashes.push({ frame, hash });
  console.log(frame, hash);
}

const unique = new Set(hashes.map((h) => h.hash));
if (unique.size !== 1) {
  console.error('FAIL: parked frames are not pixel-identical. A camera channel is drifting. See references/camera-table.md.');
  process.exit(1);
}
console.log('OK: parked window is pixel-identical');
