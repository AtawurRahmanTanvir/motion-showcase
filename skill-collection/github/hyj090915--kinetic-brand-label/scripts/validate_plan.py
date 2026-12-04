#!/usr/bin/env python3
"""Validate a motion plan without installing rendering dependencies."""
import argparse
import json
import math
import re
from pathlib import Path

KINDS = {'word', 'stack', 'echo', 'outline'}
ENTERS = {'none', 'rise', 'left', 'right', 'reveal-x', 'reveal-y'}
TRANSITIONS = {'cut', 'wipe-x', 'wipe-y', 'dissolve'}
EASES = {'linear', 'smooth', 'snap'}
HEX = re.compile(r'^#[0-9a-fA-F]{6}$')

def number(x):
    return isinstance(x, (int, float)) and not isinstance(x, bool) and math.isfinite(x)

def contrast(a, b):
    def luminance(color):
        c = [int(color[i:i+2], 16)/255 for i in (1, 3, 5)]
        c = [v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4 for v in c]
        return sum(v*w for v, w in zip(c, (.2126, .7152, .0722)))
    hi, lo = sorted((luminance(a), luminance(b)), reverse=True)
    return (hi+.05)/(lo+.05)

def validate(plan):
    errors, warnings = [], []
    def check(ok, message):
        if not ok: errors.append(message)
    if not isinstance(plan, dict): return ['Plan must be a JSON object.'], []
    check(plan.get('schema_version') == 1, 'schema_version must be 1.')
    check(isinstance(plan.get('brand'), str) and bool(plan.get('brand', '').strip()), 'brand must be nonempty text.')
    for field in ('brief', 'direction'):
        if not isinstance(plan.get(field), dict): warnings.append(field+' is missing; document subject and creative choices.')
    canvas = plan.get('canvas', {})
    if not isinstance(canvas, dict): return errors+['canvas must be an object.'], warnings
    for key in ('width', 'height'):
        value = canvas.get(key)
        check(isinstance(value, int) and not isinstance(value, bool) and 64 <= value <= 7680 and value % 2 == 0,
              'canvas.'+key+' must be an even integer between 64 and 7680.')
    fps = canvas.get('fps')
    check(fps in (24, 25, 30, 48, 50, 60), 'canvas.fps must be 24, 25, 30, 48, 50 or 60.')
    palette = plan.get('palette', {})
    if not isinstance(palette, dict): return errors+['palette must be an object.'], warnings
    for key in ('background', 'ink'):
        check(bool(HEX.fullmatch(str(palette.get(key, '')))), 'palette.'+key+' requires #RRGGBB.')
    for key, color in palette.items():
        check(bool(HEX.fullmatch(str(color))), 'Invalid palette color: '+key)
    if all(HEX.fullmatch(str(palette.get(k, ''))) for k in ('background', 'ink')):
        check(contrast(palette['background'], palette['ink']) >= 3, 'Primary display text contrast must be at least 3:1.')
    font = plan.get('font', {})
    check(isinstance(font, dict), 'font must be an object.')
    if isinstance(font, dict):
        check(isinstance(font.get('path'), str) and bool(font.get('path')), 'font.path is required; @bundled/Archivo.ttf is a Latin demo fallback.')
        for key in ('weight', 'width'):
            if key in font: check(number(font[key]) and font[key] > 0, 'font.'+key+' must be positive.')
        if 'index' in font: check(isinstance(font['index'], int) and font['index'] >= 0, 'font.index must be a nonnegative integer.')
    scenes = plan.get('scenes')
    if not isinstance(scenes, list) or not scenes: return errors+['scenes must be a nonempty array.'], warnings
    ids, total = set(), 0.
    for i, scene in enumerate(scenes):
        tag = 'scene '+str(i+1)
        if not isinstance(scene, dict): errors.append(tag+' must be an object.'); continue
        sid = scene.get('id')
        check(isinstance(sid, str) and bool(sid) and sid not in ids, tag+' needs a unique nonempty id.')
        if isinstance(sid, str): ids.add(sid)
        duration = scene.get('duration')
        check(number(duration) and .1 <= duration <= 60, tag+' duration must be 0.1–60 seconds.')
        if not number(duration): continue
        total += duration
        check(scene.get('kind') in KINDS, tag+' has unsupported kind.')
        check(isinstance(scene.get('text'), str) and bool(scene.get('text', '').strip()), tag+' needs text.')
        if scene.get('kind') != 'stack' and '\n' in str(scene.get('text', '')):
            errors.append(tag+': multiline text requires kind=stack.')
        check(scene.get('align', 'center') in ('left', 'center', 'right'), tag+' align must be left/center/right.')
        for key, default, lo, hi in [('size', .48, .08, .9), ('max_width', .88, .1, 1), ('x', .5, 0, 1), ('y', .5, 0, 1)]:
            value = scene.get(key, default)
            check(number(value) and lo <= value <= hi, tag+'.'+key+' out of range.')
        for key in ('background', 'ink'):
            if key in scene: check(bool(HEX.fullmatch(str(scene[key]))), tag+'.'+key+' needs #RRGGBB.')
        bg, ink = scene.get('background', palette.get('background')), scene.get('ink', palette.get('ink'))
        if HEX.fullmatch(str(bg)) and HEX.fullmatch(str(ink)):
            check(contrast(bg, ink) >= 3, tag+' display text contrast below 3:1.')
        if 'weight' in scene: check(number(scene['weight']) and scene['weight'] > 0, tag+' weight must be positive.')
        enter = scene.get('enter', 'none')
        check(enter in ENTERS, tag+' unsupported entrance.')
        ed = scene.get('enter_duration', .3)
        check(number(ed) and ed > 0 and (enter == 'none' or ed <= duration), tag+' enter_duration must fit its animated scene.')
        tr = scene.get('transition', 'cut')
        check(tr in TRANSITIONS, tag+' unsupported transition.')
        td = scene.get('transition_duration', .2)
        check(number(td) and td > 0 and (tr == 'cut' or td <= duration), tag+' transition_duration must fit its animated scene.')
        if i == 0 and (enter != 'none' or tr != 'cut'):
            warnings.append('First scene should start readable for a matched loop; inspect the seam.')
        count = scene.get('echo_count', 3)
        check(isinstance(count, int) and count in (3, 5, 7), tag+' echo_count must be 3, 5 or 7.')
        check(scene.get('echo_axis', 'y') in ('x', 'y'), tag+' echo_axis must be x or y.')
        gap = scene.get('echo_gap', .38)
        check(number(gap) and .05 <= gap <= 1.5, tag+' echo_gap must be 0.05–1.5.')
        tracks = scene.get('tracks', {})
        if not isinstance(tracks, dict): errors.append(tag+' tracks must be an object.'); continue
        for prop, keys in tracks.items():
            check(prop in ('scale', 'x', 'y', 'echo_drift'), tag+' unsupported track '+prop)
            if not isinstance(keys, list) or not keys: errors.append(tag+' track '+prop+' needs keyframes.'); continue
            previous = -1.
            for key in keys:
                if not isinstance(key, dict): errors.append(tag+' keyframe must be an object.'); continue
                at, value = key.get('at'), key.get('value')
                check(number(at) and 0 <= at <= duration and at > previous, tag+' keyframe times must increase within scene duration.')
                if number(at): previous = at
                check(number(value), tag+' keyframe value must be finite.')
                if number(value):
                    bounds = (.2, 4) if prop == 'scale' else (-2, 3)
                    check(bounds[0] <= value <= bounds[1], tag+' track '+prop+' value out of range.')
                check(key.get('ease', 'smooth') in EASES, tag+' keyframe easing unsupported.')
        if duration < .75: warnings.append(tag+' is very short; use as punctuation, not essential reading.')
    check(.5 <= total <= 180, 'Total duration must be 0.5–180 seconds.')
    if fps in (24, 25, 30, 48, 50, 60):
        check(abs(total*fps-round(total*fps)) < 1e-6, 'Total duration must resolve to a whole number of frames.')
    if plan.get('loop', 'match') != 'match': errors.append('Bundled renderer supports loop=match only; use a project renderer for other loop types.')
    accents = plan.get('accents', [])
    if not isinstance(accents, list): return errors+['accents must be an array.'], warnings
    flashes, accent_time = [], 0.
    for i, a in enumerate(accents):
        if not isinstance(a, dict): errors.append('Accent must be an object.'); continue
        at, duration = a.get('at'), a.get('duration')
        check(a.get('type') in ('split', 'invert'), 'Accent type must be split or invert.')
        check(number(at) and number(duration) and 0 <= at < total and .03 <= duration <= .6 and at+duration <= total,
              'Accent '+str(i+1)+' must be a 0.03–0.6s window inside the film.')
        strength = a.get('strength', .8)
        check(number(strength) and 0 <= strength <= 1, 'Accent strength must be 0–1.')
        if number(at) and number(duration):
            accent_time += duration
            if a.get('type') == 'invert': flashes.append((at, at+duration))
            if at < .25 or at+duration > total-.4: warnings.append('Accent near loop seam; inspect first/last pose carefully.')
    flashes.sort()
    for before, after in zip(flashes, flashes[1:]):
        check(after[0]-before[1] >= 1, 'Separate full-field inversion pulses by at least one second; this is not a photosensitivity certification.')
    if accent_time > total*.1: warnings.append('Accents exceed 10% of timeline; reconsider whether they are still punctuation.')
    if len(flashes) > 2: warnings.append('More than two full-field inversions; prefer local color separation or no flashes.')
    return errors, warnings

def load_plan(path):
    with Path(path).open(encoding='utf-8') as handle: plan = json.load(handle)
    errors, warnings = validate(plan)
    if errors: raise ValueError('\n'.join(errors))
    return plan, warnings

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('plan', type=Path)
    args = parser.parse_args()
    try:
        plan = json.loads(args.plan.read_text(encoding='utf-8'))
        errors, warnings = validate(plan)
    except (OSError, ValueError, TypeError) as exc: errors, warnings = [str(exc)], []
    print(json.dumps({'valid': not errors, 'errors': errors, 'warnings': warnings}, ensure_ascii=False, indent=2))
    raise SystemExit(1 if errors else 0)
