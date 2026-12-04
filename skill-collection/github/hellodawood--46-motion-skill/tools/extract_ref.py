"""extract_ref.py REFERENCE.mp4 [--out ref] [--q 2] -- unpack a reference video for a remake.

Writes ref/full/f0000.jpg ... (0-based, EVERY frame at the reference's own frame rate, no resampling) and
ref/audio.wav (48 kHz stereo), and prints fps, frame count, size and duration. Set your page's window.FPS to the fps
printed here (often 30000/1001 = 29.97, not 30: a 30 fps page drifts a frame every 33 s against a 29.97 reference).
Refuses to pretend: below 1080p it prints a warning, because measurements from a small copy are noise. Find a better
copy (the original upload, a 4K export) before measuring anything.
--q: JPEG quality for ffmpeg's mjpeg (2 = best). Frames are full resolution."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 2:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import json
import os
import subprocess
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from ffbin import run_ff, ffprobe_bin, ff_cwd, ff_env  # noqa: E402

a = sys.argv[1:]
opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d
src = os.path.abspath(a[0]); out = os.path.abspath(opt('--out', 'ref'))
os.makedirs(os.path.join(out, 'full'), exist_ok=True)
info = {}
fp = ffprobe_bin()
if fp:
    r = subprocess.run([fp, '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate,avg_frame_rate,width,height,nb_frames,duration',
                        '-of', 'json', src], capture_output=True, text=True, cwd=ff_cwd(), env=ff_env())
    info = (json.loads(r.stdout or '{}').get('streams') or [{}])[0]
pat = os.path.join(out, 'full', 'f%04d.jpg')
# every decoded frame, no duplication or dropping (-fps_mode passthrough; older builds only know -vsync 0)
if run_ff(['-v', 'error', '-y', '-i', src, '-fps_mode', 'passthrough', '-q:v', opt('--q', '2'), '-start_number', '0', pat]).returncode != 0:
    run_ff(['-v', 'error', '-y', '-i', src, '-vsync', '0', '-q:v', opt('--q', '2'), '-start_number', '0', pat], check=True)
run_ff(['-v', 'error', '-y', '-i', src, '-vn', '-ac', '2', '-ar', '48000', '-c:a', 'pcm_s16le', os.path.join(out, 'audio.wav')])
n = len([f for f in os.listdir(os.path.join(out, 'full')) if f.endswith('.jpg')])
w, h = info.get('width'), info.get('height')
print(f"frames {n}  fps {info.get('r_frame_rate')} (avg {info.get('avg_frame_rate')})  size {w}x{h}  duration {info.get('duration')} s")
print('->', os.path.join(out, 'full'), '+ audio.wav' if os.path.exists(os.path.join(out, 'audio.wav')) else '(no audio stream)')
if h and int(h) < 1080:
    print(f'WARNING: {h}p. Below 1080p, measurements are noise. Find a better copy before measuring, or say the remake is approximate.')
if info.get('r_frame_rate') and info.get('avg_frame_rate') and info['r_frame_rate'] != info['avg_frame_rate']:
    print('NOTE: variable or unusual frame rate. Check that the frame count / duration matches the fps before timing anything.')
