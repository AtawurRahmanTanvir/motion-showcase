"""eleven.py: make sound effects, music and voice with the ElevenLabs API, one call at a time, safely.
Run it from inside my-film/audio.

    export ELEVENLABS_API_KEY=...          (in your shell or a .env you never commit; this script never prints it)
    python3 eleven.py sfx  sfx/land.mp3  3.0 "deep soft cinematic impact with a long warm tail, no distortion"
    python3 eleven.py music src/music.mp3 plan.json
    python3 eleven.py tts  vo/L01.mp3  <voice_id> "One line of the script."
    python3 eleven.py tts-ts vo/L01.mp3 <voice_id> "One line of the script."   (also writes L01.words.json)

Every call costs credits. Without --yes the script only prints what it would send and stops (a dry run).
Tell the person paying what it will cost, get a yes, then add --yes.

Rules it enforces, each learned from a failed call:
- one request at a time, 1 s apart. Several at once can come back as HTTP 429 ("too many requests"). (RULE OF THUMB)
- an error comes back as a small JSON body. Saved blindly with curl -o, it becomes a tiny "mp3" that will not play.
  Here the body is checked: if it starts with "{" it is an error, it is printed and nothing is written.
- 429: wait 8, 18, 28 s and retry. quota_exceeded: stop (out of credits; top up on the website).
- a music composition plan with any section under 3000 ms is refused (HTTP 422); checked before the call.
- every call is logged to eleven_usage.jsonl (what, file, bytes, the cost header if the API sends one).
"""
import sys  # noqa: E402
if {'-h', '--help'} & set(sys.argv[1:]) or len(sys.argv) < 4:   # usage instead of a traceback
    print(__doc__)
    sys.exit(2)
import base64
import json
import os
import ssl
import sys
import time
import urllib.error
import urllib.request

BASE = os.environ.get("ELEVEN_BASE", "https://api.elevenlabs.io")
YES = "--yes" in sys.argv                       # without it, nothing is sent (dry run)
sys.argv = [x for x in sys.argv if x != "--yes"]


def _ctx():
    try:
        import certifi                      # fixes CERTIFICATE_VERIFY_FAILED on some Python installs
        return ssl.create_default_context(cafile=certifi.where())
    except ImportError:
        return ssl.create_default_context()


def _key():
    k = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if not k:
        raise SystemExit("set ELEVENLABS_API_KEY first (never paste it into a prompt, a file you commit, or a log)")
    return k


def call(path, body, accept="audio/mpeg"):
    if not YES:
        print(f"dry run: would POST {path} with {json.dumps(body)[:400]}")
        raise SystemExit("dry run: nothing sent. Say what this costs, get a yes, then add --yes to spend credits.")
    data = json.dumps(body).encode()
    for attempt in range(4):
        req = urllib.request.Request(BASE + path, data=data, method="POST")
        req.add_header("xi-api-key", _key())
        req.add_header("content-type", "application/json")
        req.add_header("accept", accept)
        try:
            with urllib.request.urlopen(req, timeout=300, context=_ctx()) as r:
                content, headers = r.read(), {k.lower(): v for k, v in r.headers.items()}
        except urllib.error.HTTPError as e:
            msg = e.read()[:600].decode("utf-8", "replace")
            if e.code == 429 and attempt < 3:
                wait = 8 + 10 * attempt
                print(f"  429 too many requests: waiting {wait} s, then retrying")
                time.sleep(wait)
                continue
            if "quota_exceeded" in msg:
                raise SystemExit("ElevenLabs: out of credits (quota_exceeded). Top up or upgrade on the website.")
            raise SystemExit(f"ElevenLabs HTTP {e.code}: {msg}")
        if content[:1] == b"{" and accept == "audio/mpeg":
            raise SystemExit("ElevenLabs sent JSON instead of audio: " + content[:600].decode("utf-8", "replace"))
        time.sleep(1.0)
        return content, headers
    raise SystemExit("ElevenLabs: still 429 after 4 tries; run fewer calls at once")


def log(what, out, content, headers):
    cost = {k: v for k, v in headers.items() if "cost" in k or "char" in k}
    with open("eleven_usage.jsonl", "a") as f:
        f.write(json.dumps(dict(what=what, out=out, bytes=len(content), cost_headers=cost, t=time.time())) + "\n")


def save(out, content):
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    with open(out, "wb") as f:
        f.write(content)


def check_plan(plan):
    secs = plan["composition_plan"]["sections"]
    short = [(s["section_name"], s["duration_ms"]) for s in secs if s["duration_ms"] < 3000]
    if short:
        raise SystemExit(f"sections under 3000 ms are refused by the API: {short}. Merge them into a neighbour.")
    return sum(s["duration_ms"] for s in secs)


def main():
    mode, out = sys.argv[1], sys.argv[2]
    if mode == "sfx":
        seconds, text = float(sys.argv[3]), sys.argv[4]
        body = dict(text=text, duration_seconds=seconds, prompt_influence=0.6)
        content, h = call("/v1/sound-generation", body)
    elif mode == "music":
        plan = json.load(open(sys.argv[3]))
        total = check_plan(plan)
        print(f"plan: {len(plan['composition_plan']['sections'])} sections, {total / 1000:.2f} s")
        content, h = call("/v1/music", plan)
    elif mode in ("tts", "tts-ts"):
        voice, text = sys.argv[3], sys.argv[4]
        body = dict(text=text, model_id="eleven_multilingual_v2",
                    voice_settings=dict(stability=0.55, similarity_boost=0.8, style=0.15, use_speaker_boost=True,
                                        speed=1.0))
        if mode == "tts":
            content, h = call(f"/v1/text-to-speech/{voice}?output_format=mp3_44100_128", body)
        else:
            raw, h = call(f"/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128", body,
                          accept="application/json")
            d = json.loads(raw)
            content = base64.b64decode(d["audio_base64"])
            al, words, cur = d["alignment"], [], None
            for c, s, e in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
                if c.isspace():
                    if cur:
                        words.append(cur)
                    cur = None
                    continue
                cur = dict(w=c, start=s, end=e) if cur is None else dict(cur, w=cur["w"] + c, end=e)
            if cur:
                words.append(cur)
            os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
            json.dump(words, open(os.path.splitext(out)[0] + ".words.json", "w"), indent=1)
    else:
        raise SystemExit("mode: sfx | music | tts | tts-ts")
    save(out, content)
    log(mode, out, content, h)
    print(f"wrote {out} ({len(content)} bytes)")


if __name__ == "__main__":
    main()
