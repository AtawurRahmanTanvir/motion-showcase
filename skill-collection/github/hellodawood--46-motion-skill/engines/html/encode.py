"""Encode rendered frames to an H.264 MP4. Run from the film folder after a full render.

    python3 $SKILL/engines/html/encode.py [NAME]        -> NAME.mp4 (default film.mp4)

Reads frames/fNNNN.png 0..LAST in order (fps and LAST come from frames/_meta.json, which render.mjs writes, so the
MP4 always runs at the page's own fps and stale frames from a longer cut are left out). PNGs go in over a pipe
(image2pipe), so stripped ffmpeg builds work. Colour: RGB -> BT.709 limited range and tagged BT.709 (untagged HD
from a BT.601 conversion looks slightly off in players). Audio (audio/mix.wav if present) is padded or trimmed in numpy
to EXACTLY the video's length and muxed WITHOUT -shortest (-shortest with AAC dropped the last frames of the video).
After writing, ffprobe counts the decoded frames and compares them to the frame count.

Env: FPS (override), FRAMES (frames), RANGE ("300-420": only those frames, a short review clip with its own slice of
the sound), AUDIO (audio/mix.wav), EXPECT (frame count to assert), CRF (16; 20-22 for small
files), PRESET (slow), TUNE (animation for flat UI), FINISH (ui | cinema: grain/vignette/halation, see finish.py),
FFMPEG / FFMPEG_DIR, PAD (4).
"""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]):   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import glob
import json
import os
import subprocess
import sys
import tempfile
from fractions import Fraction

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'lib'))
sys.path.insert(0, HERE)
from ffbin import popen_ff, run_ff, has_filter, probe_frames, read_audio, write_wav  # noqa: E402

FILM = os.getcwd()
name = sys.argv[1] if len(sys.argv) > 1 else 'film'
fdir = os.path.join(FILM, os.environ.get('FRAMES', 'frames'))
meta = json.load(open(os.path.join(fdir, '_meta.json'))) if os.path.exists(os.path.join(fdir, '_meta.json')) else {}
fps = os.environ.get('FPS') or str(meta.get('fps') or 30)
fps_f = float(Fraction(fps))   # "30000/1001" -> 29.97
PAD = int(os.environ.get('PAD', '4'))
RANGE = os.environ.get('RANGE')   # "300-420": encode only these frames, a short review clip; the audio is offset to match
A0 = 0
if RANGE:
    A0, A1 = (int(v) for v in RANGE.split('-'))
    frames = [os.path.join(fdir, f'f{F:0{PAD}d}.png') for F in range(A0, A1 + 1)]
    missing = [f for f in frames if not os.path.exists(f)]
    if missing:
        raise SystemExit(f'{len(missing)} frame(s) missing, first: {os.path.basename(missing[0])}. Render them first.')
elif 'last' in meta:
    frames = [os.path.join(fdir, f'f{F:0{PAD}d}.png') for F in range(int(meta['last']) + 1)]
    missing = [f for f in frames if not os.path.exists(f)]
    if missing:
        raise SystemExit(f'{len(missing)} frame(s) missing, first: {os.path.basename(missing[0])}. Render them first.')
else:
    frames = sorted(glob.glob(os.path.join(fdir, 'f*.png')))
if not frames:
    raise SystemExit('no frames found: run render.mjs full first')
if os.environ.get('EXPECT') and len(frames) != int(os.environ['EXPECT']):
    raise SystemExit(f"expected {os.environ['EXPECT']} frames, found {len(frames)}")
N = len(frames)
os.makedirs(os.path.join(FILM, 'out'), exist_ok=True)
vid = os.path.join(FILM, 'out', f'{name}.video.mp4')
vf = ['-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p'] if has_filter('scale') else ['-pix_fmt', 'yuv420p']
tune = ['-tune', os.environ['TUNE']] if os.environ.get('TUNE') else []
p = popen_ff(['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', fps, '-c:v', 'png', '-i', '-', *vf,
              '-c:v', 'libx264', '-preset', os.environ.get('PRESET', 'slow'), '-crf', os.environ.get('CRF', '16'), *tune,
              '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
              '-frames:v', str(N), '-movflags', '+faststart', vid], stdin=subprocess.PIPE)
fin = os.environ.get('FINISH')
if fin:
    from PIL import Image
    from finish import finish
    from ffbin import png_bytes
for i, f in enumerate(frames):
    if fin:
        p.stdin.write(png_bytes(finish(Image.open(f), i, fin)))
    else:
        with open(f, 'rb') as fh:
            p.stdin.write(fh.read())
p.stdin.close()
if p.wait() != 0:
    raise SystemExit('ffmpeg video encode failed (see the error above)')

aud = os.path.join(FILM, os.environ.get('AUDIO', os.path.join('audio', 'mix.wav')))
out = os.path.join(FILM, f'{name}.mp4')
if os.path.exists(aud):
    SR = 48000
    a = read_audio(aud, SR)
    a = a[int(round(A0 / fps_f * SR)):]          # a RANGE clip starts its sound where its first frame sits in the film
    n = int(round(N / fps_f * SR))
    if len(a) != n:
        print(f'audio {len(a) / SR:.3f} s vs video {N / fps_f:.3f} s: {"padded" if len(a) < n else "trimmed"} to the video length')
    import numpy as np
    a = np.concatenate([a, np.zeros((max(0, n - len(a)), 2), np.float32)])[:n]
    tmp = os.path.join(tempfile.gettempdir(), f'_mux_{os.getpid()}.wav'); write_wav(tmp, a, SR)
    run_ff(['-v', 'error', '-y', '-i', vid, '-i', tmp, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k',
            '-movflags', '+faststart', out], check=True)
    os.remove(tmp); os.remove(vid)
else:
    os.replace(vid, out); aud = None
info = probe_frames(out)
got = int(info['nb_read_frames']) if info and info.get('nb_read_frames', '').isdigit() else None
print('wrote', os.path.relpath(out, FILM), f'({N} frames @ {fps} fps, audio: {os.path.relpath(aud, FILM) if aud else "none"})')
if got is not None:
    print(f'ffprobe: {got} decoded frames' + ('' if got == N else f'  MISMATCH: expected {N}'), f"| audio {info.get('audio_duration')} s")
    if got != N:
        sys.exit(1)
else:
    print('frame count NOT CHECKED (no ffprobe next to ffmpeg or on PATH)')
