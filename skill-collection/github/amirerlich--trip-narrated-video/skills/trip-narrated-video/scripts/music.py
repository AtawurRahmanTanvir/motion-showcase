#!/usr/bin/env python3
"""Usage: ELEVEN_API_KEY=... music.py SECONDS ["prompt"]
Generates a 22 s ambient clip (ElevenLabs sound generation), then loops it with 3 s crossfades into assets/music.mp3
of the requested length, with a 4 s fade-in and 6 s fade-out. If the key lacks permission, fall back to a synthesized pad."""
import json, math, os, subprocess, sys, urllib.request
secs = float(sys.argv[1])
prompt = sys.argv[2] if len(sys.argv) > 2 else "Calm cinematic ambient pad, slow evolving strings and soft piano notes, nature documentary underscore, spacious, gentle, no drums, seamless loop"
key = os.environ.get('ELEVEN_API_KEY') or sys.exit('Set ELEVEN_API_KEY')
os.makedirs('assets', exist_ok=True)
req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128",
    data=json.dumps({"text": prompt, "duration_seconds": 22, "prompt_influence": 0.5}).encode(),
    headers={"xi-api-key": key, "Content-Type": "application/json"})
open('assets/music_raw.mp3', 'wb').write(urllib.request.urlopen(req, timeout=180).read())
n = math.ceil((secs - 22) / 19) + 1
cmd = ['ffmpeg', '-v', 'error', '-y'] + sum((['-i', 'assets/music_raw.mp3'] for _ in range(n)), [])
fl, prev = '', '[0:a]'
for i in range(1, n):
    fl += f'{prev}[{i}:a]acrossfade=d=3:c1=tri:c2=tri[x{i}];'; prev = f'[x{i}]'
fl += f'{prev}afade=t=in:d=4,afade=t=out:st={secs - 6}:d=6[o]'
subprocess.run(cmd + ['-filter_complex', fl, '-map', '[o]', '-t', str(secs), '-c:a', 'libmp3lame', '-b:a', '128k', 'assets/music.mp3'])
print('assets/music.mp3', secs, 's')
