#!/usr/bin/env python3
"""Usage: ELEVEN_API_KEY=... tts.py [trip.json] [--voice VOICE_ID] [--only c03,c05]
Writes assets/vo/<chapter id>.mp3 for each chapter (skips existing files; delete one to regenerate it).
Spoken text = chapter["tts"] if present, else chapter["narration"]. Put phonetic respellings in "tts"
(e.g. Kerið -> Kerith) and keep correct spellings on screen. The key is read from the environment only."""
import json, os, sys, urllib.request
cfgp = next((a for a in sys.argv[1:] if a.endswith('.json')), 'trip.json')
voice = sys.argv[sys.argv.index('--voice') + 1] if '--voice' in sys.argv else 'JBFqnCBsd6RMkjVDRZzb'  # George, British, premade (works on the free plan)
only = sys.argv[sys.argv.index('--only') + 1].split(',') if '--only' in sys.argv else None
key = os.environ.get('ELEVEN_API_KEY') or sys.exit('Set ELEVEN_API_KEY in the environment (never paste it into files).')
os.makedirs('assets/vo', exist_ok=True)
cfg = json.load(open(cfgp))
for c in cfg['chapters']:
    if only and c['id'] not in only: continue
    out = f"assets/vo/{c['id']}.mp3"
    if os.path.exists(out) and os.path.getsize(out) > 5000: continue
    body = json.dumps({"text": c.get('tts') or c['narration'], "model_id": "eleven_multilingual_v2",
                       "voice_settings": {"stability": 0.55, "similarity_boost": 0.75, "style": 0.15, "speed": 0.92}}).encode()
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128", data=body,
                                 headers={"xi-api-key": key, "Content-Type": "application/json"})
    try:
        open(out, 'wb').write(urllib.request.urlopen(req, timeout=180).read()); print('ok', c['id'])
    except Exception as e:
        print('ERROR', c['id'], getattr(e, 'code', e), getattr(e, 'read', lambda: b'')()[:200]); break
