"""Optional: generate the fly-over's music and effects with ElevenLabs (paid: every call spends credits).

    python3 eleven.py music audio/plan.json audio/music.mp3          a track from a composition plan
    python3 eleven.py sfx  audio/sfx_prompts.json audio/sfx/          one effect per cue kind (lift.mp3, swoosh.mp3 ...)
    add --yes to actually call the API (without it the script only prints what it would send and stops)

Key: env ELEVEN_API_KEY (or ELEVENLABS_API_KEY). It is never printed, never written to a file in the project and never
put on a command line: it goes into a header file readable only by you (umask 077) in the temp folder, curl reads it,
and the file is deleted right after. Never commit a key; keep it in an environment variable or a .env that git ignores.
curl is used for the call because Python's urllib failed in sandboxed shells where curl worked.
Ask the human before running with --yes: it costs money.

Endpoints used (as of this skill's build; if a call returns 404 or 422, check the current ElevenLabs API docs):
  music:  POST https://api.elevenlabs.io/v1/music             {"composition_plan": {...}}
  sfx:    POST https://api.elevenlabs.io/v1/sound-generation  {"text": ..., "duration_seconds": ..., "prompt_influence": ...}

The composition plan that worked (plan.example.json): sections timed so the DROP starts exactly at 9.97 s
(intro 6.97 s + build-into-break 3.0 s, the break being the last 0.6 s of the build, "no kick in the last 0.6 s"),
then a 3.03 s drop and a 3 s outro. An earlier plan with the break as its own 0.67 s section was replaced by this one.
Measure where the drop really landed (mix.py finds it) and pass --drop if it is off."""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]):   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import json
import os
import subprocess
import sys
import tempfile

a = sys.argv[1:]
if len(a) < 3 or a[0] not in ('music', 'sfx'):
    raise SystemExit(__doc__)
YES = '--yes' in a
BASE = 'https://api.elevenlabs.io'


def call(path, body, out):
    key = os.environ.get('ELEVEN_API_KEY') or os.environ.get('ELEVENLABS_API_KEY')
    if not key:
        raise SystemExit('set ELEVEN_API_KEY in your environment (never in a file in the project)')
    old = os.umask(0o077)
    try:
        fd, hp = tempfile.mkstemp(suffix='.txt')
        with os.fdopen(fd, 'w') as f:
            f.write(f'xi-api-key: {key}\nContent-Type: application/json\nAccept: audio/mpeg\n')
    finally:
        os.umask(old)
    try:
        r = subprocess.run(['curl', '-sS', '-X', 'POST', BASE + path, '-H', f'@{hp}', '--data-binary', '@-', '-o', out, '-w', '%{http_code}'],
                           input=json.dumps(body).encode(), capture_output=True)
    finally:
        os.remove(hp)
    code = r.stdout.decode().strip()
    if code != '200':
        msg = open(out, 'rb').read(400) if os.path.exists(out) else b''
        os.path.exists(out) and os.remove(out)
        raise SystemExit(f'HTTP {code} on {path}: {msg!r}')
    print('wrote', out, os.path.getsize(out) // 1024, 'KB')


if a[0] == 'music':
    plan = json.load(open(a[1])); out = a[2]
    secs = sum(s.get('duration_ms', 0) for s in plan.get('composition_plan', {}).get('sections', [])) / 1000
    print(f'music: {secs:.1f} s from {a[1]} -> {out}')
    if not YES:
        raise SystemExit('dry run: add --yes to spend credits on this call')
    os.makedirs(os.path.dirname(out) or '.', exist_ok=True); call('/v1/music', plan, out)
else:
    items = json.load(open(a[1])); outdir = a[2]
    for it in items:
        print(f"sfx {it['kind']}: {it['duration']} s  \"{it['text']}\"")
    if not YES:
        raise SystemExit('dry run: add --yes to spend credits on these calls')
    os.makedirs(outdir, exist_ok=True)
    for it in items:
        call('/v1/sound-generation', {'text': it['text'], 'duration_seconds': it['duration'], 'prompt_influence': it.get('influence', .5)},
             os.path.join(outdir, it['kind'] + '.mp3'))
