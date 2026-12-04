# Worked example — narration for one episode

A minimal, real-shaped example of the narration inputs the skill produces.

`audio/narration/scene01.txt` (UTF-8, one line per subtitle cue):

```text
สถานีรถไฟเล็ก ๆ แห่งนี้ กำลังจะถูกปิด
จนมีแมวตัวหนึ่ง ใส่หมวกนายสถานีเดินเข้ามา
```

`audio/narration/narration-plan.json`:

```json
[
  { "id": "scene01", "text": "สถานีรถไฟเล็ก ๆ แห่งนี้ กำลังจะถูกปิด\nจนมีแมวตัวหนึ่ง ใส่หมวกนายสถานีเดินเข้ามา",
    "voice": "Kore", "prompt": "Warm cinematic storytelling", "language": "th-TH" }
]
```

After `scripts/narrate_segments.py` + `scripts/make_timings.py` you get
`animation/timings.json` shaped like this (excerpt):

```json
{
 "fps": 30, "totalSeconds": 65.29, "totalFrames": 1959,
 "lead": 0.5, "gap": 0.5,
 "scenes": [
  {
   "id": 1, "take": "narration010001.wav",
   "a": 15, "b": 227, "start": 0.5, "speechEnd": 6.4,
   "lines": [
    { "text": "สถานีรถไฟเล็ก ๆ แห่งนี้ กำลังจะถูกปิด", "start": 0.52, "end": 3.43 },
    { "text": "จนมีแมวตัวหนึ่ง ใส่หมวกนายสถานีเดินเข้ามา", "start": 3.67, "end": 6.4 }
   ]
  }
 ]
}
```

The shot plan keys `SHOTS` a/b frames off `scenes[].a/b`; the subtitle pass
flattens `lines`; the audio mix ducks under `speechEnd` windows.
