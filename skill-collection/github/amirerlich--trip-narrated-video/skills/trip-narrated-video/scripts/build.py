import json, subprocess, sys
dims = {int(k): v for k, v in json.load(open('dims.json')).items()}
def adur(cid):
    return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'assets/vo/{cid}.mp3'],capture_output=True,text=True).stdout)

cfg = json.load(open(sys.argv[1] if len(sys.argv) > 1 else 'trip.json'))
CH = [(c['id'], c['place'], c['date'], c['images'], c.get('lead', 0.6)) for c in cfg['chapters']]
import re
SUBS = {c['id']: c['subs'] for c in cfg['chapters'] if c.get('subs')}
SUB_DIR = cfg.get('subs_dir', 'rtl'); SUB_LANG = cfg.get('subs_lang', 'he')
def silences(cid):
    r = subprocess.run(['ffmpeg','-i',f'assets/vo/{cid}.mp3','-af','silencedetect=noise=-32dB:d=0.16','-f','null','-'],capture_output=True,text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', r)]
    en = [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', r)]
    return [ (a+b)/2 for a,b in zip(st,en) ]
def cue_times(cid, a):
    frags = SUBS[cid]
    tot = sum(len(f[0]) for f in frags)
    sil = silences(cid)
    bounds = [0.0]; acc = 0
    for f in frags[:-1]:
        acc += len(f[0]); b = acc/tot*a
        near = [x for x in sil if abs(x-b) < 1.6 and x > bounds[-1]+0.8]
        if near: b = min(near, key=lambda x: abs(x-b))
        bounds.append(b)
    bounds.append(a)
    return [(bounds[i], bounds[i+1]) for i in range(len(frags))]
sub_html, srt = [], []
def srt_t(x):
    h=int(x//3600); m=int(x%3600//60); sec=x%60
    return f"{h:02d}:{m:02d}:{int(sec):02d},{int(round((sec-int(sec))*1000)):03d}"
OV = 0.9      # crossfade overlap
TAIL = 0.6
VIDEO_LEN = float(cfg.get('video', {}).get('len', 12.0))
VIDEO_SRC = cfg.get('video', {}).get('src', 'assets/clip.mp4')
MUSIC = cfg.get('music', 'assets/music.mp3'); MUSIC_VOL = cfg.get('music_volume', 0.13)

slides_html, tl_js, audio_html, label_html = [], [], [], []
t = 0.0
n = 0
KB = [  # (scale0, scale1, x0, x1, y0, y1) in percent of frame
 (1.00, 1.10, 0, -2, 0, 0), (1.10, 1.00, 2, 0, 0, 0), (1.00, 1.09, 0, 0, 0, -2.5),
 (1.09, 1.00, -2, 0, 1.5, 0), (1.02, 1.10, 2, -1.5, 0, 0), (1.10, 1.02, 0, 0, -2, 1),
]
for ci, (cid, place, date, imgs, lead) in enumerate(CH):
    a = adur(cid)
    span = lead + a + TAIL
    cs, ce = t, t + span
    audio_html.append(f'<audio id="vo-{cid}" src="assets/vo/{cid}.mp3" data-start="{cs+lead:.2f}" data-duration="{a:.2f}" data-track-index="2" data-volume="1"></audio>')
    pieces = []
    for (b0, b1), (_, he) in (zip(cue_times(cid, a), SUBS[cid]) if cid in SUBS else []):
        if len(he) > 72 and ',' in he:
            mid = len(he) / 2
            cuts = [i for i, ch in enumerate(he) if ch == ',']
            c = min(cuts, key=lambda i: abs(i - mid))
            p1, p2 = he[:c].strip(), he[c+1:].strip()
            bm = b0 + (b1 - b0) * len(p1) / (len(p1) + len(p2))
            pieces += [((b0, bm), p1), ((bm, b1), p2)]
        else:
            pieces.append(((b0, b1), he))
    for k, ((b0, b1), he) in enumerate(pieces):
        cs0 = cs + lead + b0 - 0.05
        cd = (b1 - b0) + 0.1
        cid2 = f'{cid}-{k}'
        sub_html.append(f'<div id="sub-{cid2}" class="sub" data-start="{cs0:.2f}" data-duration="{cd:.2f}" data-track-index="7"><div class="sub-in" id="sub-{cid2}-in" dir="{SUB_DIR}" lang="{SUB_LANG}">{he}</div></div>')
        tl_js.append(f'tl.fromTo("#sub-{cid2}-in", {{opacity:0, y:8}}, {{opacity:1, y:0, duration:0.25, ease:"power1.out"}}, {cs0:.2f});')
        tl_js.append(f'tl.to("#sub-{cid2}-in", {{opacity:0, duration:0.2}}, {cs0 + cd - 0.22:.2f});')
        srt.append((cs0, cs0 + cd, he))
    # slide timeline within chapter
    items = []
    if imgs[0] == 'V':
        items.append(('V', cs, VIDEO_LEN))
        rest = imgs[1:]
        rs = cs + VIDEO_LEN
        per = (ce - rs) / len(rest)
        for k, im in enumerate(rest): items.append((im, rs + k*per, per))
    else:
        per = span / len(imgs)
        for k, im in enumerate(imgs): items.append((im, cs + k*per, per))
    for k, (im, s, d) in enumerate(items):
        last = (ci == len(CH)-1 and k == len(items)-1)
        dur = d + (0 if last else OV)
        n += 1
        sid = f's{n:02d}'
        if im == 'V':
            slides_html.append(f'<video id="{sid}" class="clip vid" src="{VIDEO_SRC}" muted playsinline data-start="{s:.2f}" data-duration="{d+OV:.2f}" data-track-index="0"></video>')
            continue
        w, h = dims[im]; ar = w / h
        src = f'assets/img/{im:02d}.jpg'
        first = (n == 1)
        if ar > 2.2:
            mode = 'pan'
        elif 1.6 <= ar <= 2.1:
            mode = 'cover'
        else:
            mode = 'contain'
        kbv = KB[n % len(KB)]
        slides_html.append(
            f'<div id="{sid}" class="clip slide" data-start="{s:.2f}" data-duration="{dur:.2f}" data-track-index="1">'
            f'<div id="{sid}-in" class="slide-in">'
            f'<img class="bg" src="{src}" alt="" />'
            f'<div id="{sid}-kb" class="kb {mode}"><img id="{sid}-img" class="fg" src="{src}" alt="" /></div>'
            f'</div></div>')
        tl_js.append(f'tl.fromTo("#{sid}-in", {{opacity:0}}, {{opacity:1, duration:{OV}, ease:"power1.inOut"}}, {s:.2f});')
        if mode == 'pan':
            tl_js.append(f'tl.fromTo("#{sid}-img", {{xPercent:0}}, {{xPercent:-{ (ar/1.7778 - 1)/(ar/1.7778)*100:.1f}, duration:{dur:.2f}, ease:"none"}}, {s:.2f});')
        else:
            s0, s1, x0, x1, y0, y1 = kbv
            tl_js.append(f'tl.fromTo("#{sid}-kb", {{scale:{s0}, xPercent:{x0}, yPercent:{y0}}}, {{scale:{s1}, xPercent:{x1}, yPercent:{y1}, duration:{dur:.2f}, ease:"none"}}, {s:.2f});')
    # place label
    ls = cs + 1.0 if ci else cs + 4.2
    label_html.append(f'<div id="lb-{cid}" class="label" data-start="{ls:.2f}" data-duration="{min(span-1.2, 7):.2f}" data-track-index="4"><div class="lb-in" id="lb-{cid}-in"><span class="lb-place">{place}</span><span class="lb-date">{date}</span></div></div>')
    tl_js.append(f'tl.fromTo("#lb-{cid}-in", {{opacity:0, y:14}}, {{opacity:1, y:0, duration:0.8, ease:"power2.out"}}, {ls:.2f});')
    tl_js.append(f'tl.to("#lb-{cid}-in", {{opacity:0, duration:0.7}}, {ls + min(span-1.2,7) - 0.8:.2f});')
    t = ce
body_end = t
OUTRO = 5.0
total = body_end + OUTRO
# intro title on the first video
intro = (f'<div id="intro" class="clip intro" data-start="0" data-duration="5.2" data-track-index="5">'
         f'<div id="intro-in" class="intro-in"><div class="i-title">{cfg["title"]}</div><div class="i-sub">{cfg["subtitle"]}</div></div></div>')
tl_js.append('tl.fromTo("#intro-in", {opacity:0, y:20}, {opacity:1, y:0, duration:1.2, ease:"power2.out"}, 0.5);')
tl_js.append('tl.to("#intro-in", {opacity:0, duration:0.9}, 4.2);')
outro = (f'<div id="outro" class="clip outro" data-start="{body_end:.2f}" data-duration="{OUTRO:.2f}" data-track-index="6">'
         f'<div id="outro-in" class="outro-in"><div class="i-title">{cfg["title"]}</div><div class="i-sub">{cfg.get("outro_subtitle", cfg["subtitle"])}</div></div></div>')
tl_js.append(f'tl.fromTo("#outro-in", {{opacity:0}}, {{opacity:1, duration:1.4, ease:"power1.inOut"}}, {body_end:.2f});')
# last slide fade out into outro
last_sid = f's{n:02d}'
tl_js.append(f'tl.to("#{last_sid}-in", {{opacity:0, duration:1.4, ease:"power1.inOut"}}, {body_end:.2f});')
audio_html.append(f'<audio id="music" src="{MUSIC}" data-start="0" data-duration="{total:.2f}" data-track-index="3" data-volume="{MUSIC_VOL}"></audio>')

html = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1920, height=1080" />
<title>{cfg['title']}</title>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
<style>
body {{ margin:0; background:#06080c; color:#fff; font-family: system-ui, sans-serif; }}
#root {{ position:relative; width:100%; height:100%; overflow:hidden; background:#06080c; }}
.clip {{ position:absolute; inset:0; }}
.vid {{ width:100%; height:100%; object-fit:cover; }}
.slide-in {{ position:absolute; inset:0; overflow:hidden; }}
.slide-in .bg {{ position:absolute; inset:-60px; width:calc(100% + 120px); height:calc(100% + 120px); object-fit:cover; filter:blur(38px) brightness(.55) saturate(1.1); }}
.kb {{ position:absolute; inset:0; display:flex; align-items:center; justify-content:center; }}
.kb .fg {{ display:block; }}
.kb.cover .fg {{ width:100%; height:100%; object-fit:cover; }}
.kb.contain .fg {{ max-width:100%; max-height:100%; object-fit:contain; }}
.kb.pan {{ justify-content:flex-start; }}
.kb.pan .fg {{ height:100%; width:auto; max-width:none; }}
.scrim {{ position:absolute; top:auto; left:0; right:0; bottom:0; height:340px; background:linear-gradient(to top, rgba(4,6,10,.78), rgba(4,6,10,0)); pointer-events:none; }}
.scrim-top {{ position:absolute; left:0; right:0; top:0; bottom:auto; height:260px; background:linear-gradient(to bottom, rgba(4,6,10,.55), rgba(4,6,10,0)); pointer-events:none; }}
.sub {{ position:absolute; left:0; right:0; bottom:58px; top:auto; display:flex; justify-content:center; pointer-events:none; }}
.sub-in {{ max-width:1560px; text-align:center; font-size:46px; font-weight:600; line-height:1.3; padding:10px 28px 12px; border-radius:12px; background:rgba(6,8,12,.5); text-shadow:0 2px 10px rgba(0,0,0,.6); }}
.label {{ position:absolute; left:96px; top:72px; }}
.lb-in {{ display:flex; flex-direction:column; gap:6px; }}
.lb-place {{ font-size:54px; font-weight:650; letter-spacing:-0.02em; line-height:1.05; text-shadow:0 2px 18px rgba(0,0,0,.45); }}
.lb-date {{ font-size:28px; font-weight:600; color:#fff; letter-spacing:.02em; text-shadow:0 2px 14px rgba(0,0,0,.85); }}
.intro, .outro {{ display:flex; align-items:center; justify-content:center; }}
.outro {{ background:#06080c; }}
.intro-in, .outro-in {{ text-align:center; }}
.i-title {{ font-size:168px; font-weight:700; letter-spacing:-0.04em; line-height:1; text-shadow:0 4px 40px rgba(0,0,0,.5); }}
.i-sub {{ font-size:40px; font-weight:500; margin-top:18px; color:#e6eaf2; letter-spacing:.02em; text-shadow:0 2px 20px rgba(0,0,0,.6); }}
.intro::before {{ content:""; position:absolute; inset:0; background:radial-gradient(ellipse at center, rgba(4,6,10,.15), rgba(4,6,10,.55)); }}
.intro-in {{ position:relative; }}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-width="1920" data-height="1080" data-duration="{total:.2f}">
{chr(10).join(slides_html)}
<div id="scrim" class="clip scrim" data-start="0" data-duration="{body_end:.2f}" data-track-index="3"></div>
<div id="scrim-top" class="clip scrim-top" data-start="0" data-duration="{body_end:.2f}" data-track-index="3"></div>
{chr(10).join(label_html)}
{chr(10).join(sub_html)}
{intro}
{outro}
{chr(10).join(audio_html)}
</div>
<script>
const tl = gsap.timeline({{ paused: true }});
{chr(10).join(tl_js)}
window.__timelines["main"] = tl;
</script>
</body>
</html>'''
open('index.html', 'w', encoding='utf-8').write(html)
open('subtitles.srt','w',encoding='utf-8').write('\n'.join(f"{i+1}\n{srt_t(a)} --> {srt_t(b)}\n{t}\n" for i,(a,b,t) in enumerate(srt)))
print('total', round(total, 1), 's  body', round(body_end, 1), ' slides', n)
