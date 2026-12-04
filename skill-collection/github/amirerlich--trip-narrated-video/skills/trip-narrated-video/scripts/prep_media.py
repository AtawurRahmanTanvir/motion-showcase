#!/usr/bin/env python3
"""Usage: prep_media.py PHOTO_DIR [--clip VIDEO_FILE]
Run inside the project folder. Produces:
  assets/img/NN.jpg   photos in chronological order, EXIF rotation baked in, long side <= 2560px
  dims.json           {index: [w, h]}
  order.txt           index -> source file (the index used in trip.json "images")
  sheets/sN.jpg       12-up contact sheets (4x3, row-major, NO labels: ffmpeg often lacks drawtext)
  assets/clip.mp4     optional: the video transcoded to 1920x1080 / 30 fps, audio removed
Duplicates (same shot saved twice) are NOT removed: look at the sheets and simply do not use them."""
import glob, json, os, re, subprocess, sys
src = sys.argv[1]
files = sorted(glob.glob(os.path.join(src, '*.[jJ][pP][gG]')) + glob.glob(os.path.join(src, '*.[jJ][pP][eE][gG]')) + glob.glob(os.path.join(src, '*.[pP][nN][gG]')))
def key(f):
    m = re.search(r'(\d{8})[_-]?(\d{6})', os.path.basename(f))
    return (m.group(1) + m.group(2)) if m else 'z' + f
files = sorted(files, key=key)
os.makedirs('assets/img', exist_ok=True); os.makedirs('sheets', exist_ok=True)
dims = {}
for i, f in enumerate(files):
    out = f'assets/img/{i:02d}.jpg'
    vf = "scale='if(gt(iw,ih),min(2560,iw),-2)':'if(gt(iw,ih),-2,min(2560,ih))'"
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-vf', vf, '-q:v', '3', out], capture_output=True, text=True)
    if r.returncode: print('FAILED', f, r.stderr[:120]); continue
    p = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'json', out], capture_output=True, text=True)
    s = json.loads(p.stdout)['streams'][0]; dims[i] = (s['width'], s['height'])
json.dump(dims, open('dims.json', 'w'))
open('order.txt', 'w').write('\n'.join(f'{i} {os.path.basename(f)}' for i, f in enumerate(files)))
for si in range(0, len(files), 12):
    chunk = [f'assets/img/{i:02d}.jpg' for i in range(si, min(si + 12, len(files)))]
    cmd = ['ffmpeg', '-v', 'error', '-y']
    for c in chunk: cmd += ['-i', c]
    fl = ''.join(f'[{i}:v]scale=480:300:force_original_aspect_ratio=decrease,pad=480:300:(ow-iw)/2:(oh-ih)/2:color=black[v{i}];' for i in range(len(chunk)))
    fl += ''.join(f'[v{i}]' for i in range(len(chunk))) + f'xstack=inputs={len(chunk)}:layout=' + '|'.join(f'{(i % 4) * 480}_{(i // 4) * 300}' for i in range(len(chunk))) + '[o]'
    subprocess.run(cmd + ['-filter_complex', fl, '-map', '[o]', '-frames:v', '1', f'sheets/s{si // 12}.jpg'], capture_output=True)
if '--clip' in sys.argv:
    clip = sys.argv[sys.argv.index('--clip') + 1]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', clip, '-an', '-vf', 'fps=30,scale=1920:1080', '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', 'assets/clip.mp4'])
print(len(files), 'photos prepared; sheets in sheets/ (tile index = sheet*12 + row*4 + col)')
