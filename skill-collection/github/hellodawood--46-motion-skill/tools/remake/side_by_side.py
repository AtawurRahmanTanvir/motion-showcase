"""side_by_side.py OUT.mp4 --fps 30 [--layout side|stacked] [--ratio 2] [--audio audio/mix.wav]
                 [--ref ref/full] [--ours frames] [--labels "original,remake"]
Frame-locked comparison video. Our frame n is shown next to reference frame n // ratio.
  side    : 1920x1080, reference LEFT, ours RIGHT, labelled. The version people share.
  stacked : 1920x2160, reference TOP, ours BOTTOM, each full width with its frame number. The sync check:
            any drift shows as an element that is not in the same column in both halves.
--audio : YOUR mix (never the reference's audio). It is padded or cut to the exact video length; no -shortest,
          because -shortest with AAC dropped the last frames of a film.
ffmpeg: set FFMPEG=/path/to/ffmpeg if it is not on PATH (portable builds run from their own folder)."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 2:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import glob, io, os, shutil, subprocess, sys
from fractions import Fraction
from PIL import Image, ImageDraw, ImageFont

a = sys.argv[1:]
def opt(k, dflt=None): return a[a.index(k) + 1] if k in a else dflt
out = os.path.abspath(a[0]); fps = opt('--fps', '30'); R = int(opt('--ratio', 1)); lay = opt('--layout', 'side')
RD, OD = opt('--ref', 'ref/full'), opt('--ours', 'frames'); labels = opt('--labels', 'original,remake').split(',')
FF = os.environ.get('FFMPEG') or shutil.which('ffmpeg')
if not FF: raise SystemExit('ffmpeg not found: set FFMPEG=/path/to/ffmpeg')
FF = os.path.abspath(FF); CWD = os.path.dirname(FF); ENV = dict(os.environ, DYLD_LIBRARY_PATH=CWD)
ours = sorted(glob.glob(os.path.join(OD, 'f*.*'))); n = len(ours)
def ref(k):
    m = [p for w in (4, 5, 6) for p in glob.glob(os.path.join(RD, f'f{k:0{w}d}.*'))][:1]
    return Image.open(m[0]).convert('RGB') if m else Image.new('RGB', (1920, 1080), (40, 40, 40))
font = None
for f in ('/System/Library/Fonts/Supplemental/Arial Bold.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 'C:/Windows/Fonts/arialbd.ttf'):
    if os.path.exists(f): font = ImageFont.truetype(f, 26); break
font = font or ImageFont.load_default()
def tag(d, x, y, t):
    b = d.textbbox((0, 0), t, font=font); d.rounded_rectangle([x, y, x + b[2] - b[0] + 28, y + b[3] - b[1] + 20], 12, fill=(15, 20, 25))
    d.text((x + 14, y + 8 - b[1]), t, fill='white', font=font)
tmp = out + '.video.mp4'
p = subprocess.Popen([FF, '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', fps, '-vcodec', 'png', '-i', '-', '-c:v', 'libx264',
                      '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', tmp], stdin=subprocess.PIPE, cwd=CWD, env=ENV)
for i, f in enumerate(ours):
    A, B = ref(i // R), Image.open(f).convert('RGB')
    if lay == 'stacked':
        c = Image.new('RGB', (1920, 2160)); c.paste(A.resize((1920, 1080), Image.LANCZOS), (0, 0)); c.paste(B.resize((1920, 1080), Image.LANCZOS), (0, 1080))
        d = ImageDraw.Draw(c); tag(d, 16, 16, f'{labels[0]}  f{i // R}'); tag(d, 16, 1096, f'{labels[1]}  f{i}')
    else:
        c = Image.new('RGB', (1920, 1080), (242, 243, 245)); d = ImageDraw.Draw(c); W, P, Y = 912, 513, (1080 - 513) // 2 + 24
        for k, im in enumerate((A, B)):
            x = 32 + k * (W + 32); m = Image.new('L', (W, P), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, W - 1, P - 1], 16, fill=255)
            c.paste(im.resize((W, P), Image.LANCZOS), (x, Y), m); tag(d, x, Y - 66, labels[k])
    b = io.BytesIO(); c.save(b, 'PNG', compress_level=1); p.stdin.write(b.getvalue())
p.stdin.close()
if p.wait(): raise SystemExit('ffmpeg encode failed')
dur = f'{n / float(Fraction(fps)):.6f}'
if opt('--audio'):
    subprocess.run([FF, '-v', 'error', '-y', '-i', tmp, '-i', os.path.abspath(opt('--audio')), '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
                    '-af', 'apad', '-t', dur, '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out], cwd=CWD, env=ENV, check=True)
    os.remove(tmp)
else: os.replace(tmp, out)
print(f'wrote {out}: {n} frames at {fps} fps = {dur} s ({lay}). Check the count: ffprobe -v error -count_frames '
      f'-select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "{out}"')
