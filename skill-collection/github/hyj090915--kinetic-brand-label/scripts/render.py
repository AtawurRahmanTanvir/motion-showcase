#!/usr/bin/env python3
"""Render an authored JSON timeline into a silent, panoramic H.264 film."""
import argparse
from functools import lru_cache
import json
import math
from pathlib import Path
import shutil
import subprocess
import sys
import unicodedata
from validate_plan import load_plan
try:
    from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageOps, ImageStat, features
    from fontTools.ttLib import TTFont
except ImportError as exc:
    raise SystemExit('Install the skill requirements in a project virtual environment: '+str(exc))

SKILL = Path(__file__).resolve().parents[1]

def clamp(v): return max(0., min(1., v))
def easing(v, kind='smooth'):
    v = clamp(v)
    return v if kind == 'linear' else 1-(1-v)**4 if kind == 'snap' else v*v*v*(v*(v*6-15)+10)
def rgb(value): return tuple(int(value[i:i+2], 16) for i in (1, 3, 5))
def track(scene, prop, t, fallback):
    keys = scene.get('tracks', {}).get(prop)
    if not keys: return fallback
    if t <= keys[0]['at']: return keys[0]['value']
    for a, b in zip(keys, keys[1:]):
        if t <= b['at']:
            p = easing((t-a['at'])/(b['at']-a['at']), b.get('ease', 'smooth'))
            return a['value']+(b['value']-a['value'])*p
    return keys[-1]['value']

class Renderer:
    def __init__(self, plan_path, width=None, font_override=None):
        self.path = Path(plan_path).resolve()
        self.plan, self.warnings = load_plan(self.path)
        p = self.plan
        self.width = int(width or p['canvas']['width'])
        if self.width < 64 or self.width > 7680 or self.width % 2:
            raise ValueError('Export width must be even and between 64 and 7680.')
        self.height = max(64, round(self.width*p['canvas']['height']/p['canvas']['width']/2)*2)
        if self.height > 7680: raise ValueError('Proportional export height exceeds 7680.')
        self.fps = p['canvas']['fps']
        self.duration = round(sum(s['duration'] for s in p['scenes']), 8)
        self.frame_count = round(self.duration*self.fps)
        self.starts = []
        start = 0.
        for scene in p['scenes']:
            self.starts.append(start); start += scene['duration']
        font_path = str(font_override or p['font']['path'])
        if font_path.startswith('@bundled/'):
            if font_path != '@bundled/Archivo.ttf': raise ValueError('Unknown bundled font.')
            self.font_path = SKILL/'assets/fonts/Archivo.ttf'
        else:
            self.font_path = Path(font_path).expanduser()
            if not self.font_path.is_absolute(): self.font_path = self.path.parent/self.font_path
        if not self.font_path.is_file(): raise ValueError('Font not found: '+str(self.font_path))
        self.font_index = p['font'].get('index', 0)
        with TTFont(str(self.font_path), fontNumber=self.font_index) as ft:
            cmap = ft.getBestCmap() or {}
        text = ''.join(unicodedata.normalize('NFC', s['text']) for s in p['scenes'])
        missing = sorted({c for c in text if not c.isspace() and ord(c) not in cmap})
        if missing: raise ValueError('Font lacks required glyphs: '+', '.join(repr(c)+' U+%04X'%ord(c) for c in missing[:24])+'. Choose a font covering the site language; do not replace text with tofu.')
        complex_script = any(0x0590 <= ord(c) <= 0x0DFF for c in text)
        if complex_script and not features.check('raqm'):
            raise ValueError('This script needs shaping support. Use Pillow with RAQM or the project browser/SVG renderer.')
        self.palette = {k: rgb(v) for k, v in p['palette'].items()}
        self._source_size = 360

    @lru_cache(maxsize=24)
    def font(self, weight):
        f = ImageFont.truetype(str(self.font_path), self._source_size, index=self.font_index)
        try:
            axes = f.get_variation_axes()
        except (OSError, AttributeError): axes = []
        if axes:
            values = []
            for a in axes:
                name = a['name'].decode(errors='replace').lower() if isinstance(a['name'], bytes) else str(a['name']).lower()
                value = weight if 'weight' in name else self.plan['font'].get('width', a['default']) if 'width' in name else a['default']
                values.append(max(a['minimum'], min(a['maximum'], value)))
            f.set_variation_by_axes(values)
        return f

    @lru_cache(maxsize=96)
    def text_mask(self, index):
        s = self.plan['scenes'][index]
        text = unicodedata.normalize('NFC', s['text'])
        font = self.font(s.get('weight', self.plan['font'].get('weight', 760)))
        align = s.get('align', 'center')
        spacing = round(self._source_size*.18)
        dummy = Image.new('L', (1, 1)); d = ImageDraw.Draw(dummy)
        box = d.multiline_textbbox((0, 0), text, font=font, spacing=spacing, align=align)
        m = Image.new('L', (max(1, math.ceil(box[2]-box[0]+8)), max(1, math.ceil(box[3]-box[1]+8))))
        ImageDraw.Draw(m).multiline_text((4-box[0], 4-box[1]), text, font=font, fill=255, spacing=spacing, align=align)
        # One uniform scale for the entire typeset word/block. No glyph stretching.
        scale = min(self.width*s.get('max_width', .88)/m.width, self.height*s.get('size', .48)/m.height)
        return m.resize((max(1, round(m.width*scale)), max(1, round(m.height*scale))), Image.Resampling.LANCZOS)

    @lru_cache(maxsize=96)
    def outline_mask(self, index):
        m = self.text_mask(index)
        radius = max(1, round(self.width/960))
        return ImageChops.subtract(m.filter(ImageFilter.MaxFilter(radius*2+1)), m.filter(ImageFilter.MinFilter(3)))

    def paste(self, im, mask, x, y, color, align='center', opacity=1):
        m = mask
        if opacity < 1: m = m.point(lambda v: round(v*clamp(opacity)))
        xx = x if align == 'left' else x-m.width if align == 'right' else x-m.width/2
        im.paste(color, (round(xx), round(y-m.height/2)), m)

    def scene(self, index, t):
        s = self.plan['scenes'][index]
        bg, ink = rgb(s['background']) if 'background' in s else self.palette['background'], rgb(s['ink']) if 'ink' in s else self.palette['ink']
        im = Image.new('RGB', (self.width, self.height), bg)
        m = self.text_mask(index)
        outline = self.outline_mask(index) if s['kind'] in ('echo', 'outline') else None
        align = s.get('align', 'center')
        default_x = .06 if align == 'left' else .94 if align == 'right' else .5
        x = self.width*track(s, 'x', t, s.get('x', default_x))
        y = self.height*track(s, 'y', t, s.get('y', .5))
        enter = s.get('enter', 'none')
        progress = 1 if enter == 'none' else easing(t/s.get('enter_duration', .3), 'snap')
        if enter == 'rise': y += self.height*.15*(1-progress)
        if enter in ('left', 'right'): x += self.width*.15*(1-progress)*(-1 if enter == 'left' else 1)
        if enter.startswith('reveal'):
            visible = Image.new('L', m.size)
            crop = (0, 0, round(m.width*progress), m.height) if enter == 'reveal-x' else (0, 0, m.width, round(m.height*progress))
            visible.paste(m.crop(crop), (0, 0)); m = visible
            if outline is not None:
                revealed = Image.new('L', outline.size); revealed.paste(outline.crop(crop), (0, 0)); outline = revealed
        opacity = progress if enter in ('rise', 'left', 'right') else 1
        kind = s['kind']
        if kind == 'echo':
            axis, count = s.get('echo_axis', 'y'), s.get('echo_count', 3)
            gap = s.get('echo_gap', .38)*(self.height if axis == 'y' else self.width)
            drift = track(s, 'echo_drift', t, .12)*self.width
            for n in range(-(count//2), count//2+1):
                if n == 0: continue
                ex = x+n*(gap if axis == 'x' else drift)
                ey = y+n*(0 if axis == 'x' else gap)
                self.paste(im, outline, ex, ey, ink, align, .3*opacity)
        self.paste(im, outline if kind == 'outline' else m, x, y, ink, align, opacity)
        z = track(s, 'scale', t, 1.)
        if abs(z-1) > .0001:
            cw, ch = self.width/z, self.height/z
            im = im.transform(im.size, Image.Transform.EXTENT, ((self.width-cw)/2, (self.height-ch)/2, (self.width+cw)/2, (self.height+ch)/2), Image.Resampling.BICUBIC, fillcolor=bg)
        return im

    def frame(self, t):
        t = t % self.duration
        idx = max(i for i, start in enumerate(self.starts) if start <= t)
        s = self.plan['scenes'][idx]; local = t-self.starts[idx]
        im = self.scene(idx, local)
        trans, td = s.get('transition', 'cut'), s.get('transition_duration', .2)
        if idx > 0 and trans != 'cut' and local < td:
            previous = self.scene(idx-1, self.plan['scenes'][idx-1]['duration']-1/self.fps)
            progress = easing(local/td, 'snap')
            if trans == 'dissolve': im = Image.blend(previous, im, progress)
            else:
                rect = (0, 0, round(self.width*progress), self.height) if trans == 'wipe-x' else (0, 0, self.width, round(self.height*progress))
                previous.paste(im.crop(rect), (0, 0)); im = previous
        active = [a for a in self.plan.get('accents', []) if a['at'] <= t < a['at']+a['duration']]
        if any(a['type'] == 'invert' for a in active): im = ImageOps.invert(im)
        for a in active:
            if a['type'] != 'split': continue
            env = math.sin(math.pi*(t-a['at'])/a['duration'])*a.get('strength', .8)
            original = im.copy()
            # Difference from the flat field works for light or dark typography.
            field = Image.new('RGB', im.size, original.getpixel((0, 0)))
            glyph = ImageChops.difference(original, field).convert('L').point(lambda v: min(255, max(0, v-20)*2))
            colors = [self.palette.get('accent_a', self.palette['ink']), self.palette.get('accent_b', self.palette['ink'])]
            for dx, color in zip((-round(self.width*.012*env), round(self.width*.014*env)), colors):
                fringe = ImageChops.subtract(ImageChops.offset(glyph, dx, 0), glyph).point(lambda v: round(v*env))
                im.paste(color, (0, 0), fringe)
            for n, relative in enumerate((.34, .53, .69)):
                yy, hh = round(self.height*relative), max(2, round(self.height*.017))
                dx = round(self.width*(.018 if n%2 else -.024)*env)
                band = original.crop((0, yy, self.width, yy+hh)); im.paste(band, (dx, yy))
                mask = glyph.crop((0, yy, self.width, yy+hh)).point(lambda v: round(v*.8*env))
                im.paste(colors[n%2], (dx, yy), mask)
        return im

    def review(self, out):
        times = {0., self.duration-1/self.fps}
        for start, s in zip(self.starts, self.plan['scenes']):
            times.update([start+min(.1, s['duration']/4), start+s['duration']*.5, start+s['duration']-.05])
            if s.get('transition', 'cut') != 'cut': times.add(start+s.get('transition_duration', .2)*.5)
            for keys in s.get('tracks', {}).values():
                for key in keys: times.add(start+min(key['at'], s['duration']-.01))
        for a in self.plan.get('accents', []): times.add(a['at']+a['duration']*.5)
        times = sorted(max(0, min(self.duration-1/self.fps, t)) for t in times)
        thumb_w = 360; thumb_h = round(thumb_w*self.height/self.width)
        sheet = Image.new('RGB', (thumb_w*4, math.ceil(len(times)/4)*(thumb_h+26)), '#292c30')
        for i, t in enumerate(times):
            frame = self.frame(t)
            x, y = (i%4)*thumb_w, (i//4)*(thumb_h+26)
            sheet.paste(frame.resize((thumb_w, thumb_h), Image.Resampling.LANCZOS), (x, y))
            ImageDraw.Draw(sheet).text((x+8, y+thumb_h+5), f'{t:.2f}s', fill='white')
        sheet.save(out/'contact-sheet.jpg', quality=94)
        self.frame(0).save(out/'poster.jpg', quality=95)
        first, last = self.frame(0), self.frame((self.frame_count-1)/self.fps)
        first.save(out/'first.png'); last.save(out/'last.png')
        difference = ImageChops.difference(first, last)
        seam = difference.getbbox() is None
        heights = [self.text_mask(i).height for i in range(len(self.starts))]
        warnings = list(self.warnings)
        for s, height in zip(self.plan['scenes'], heights):
            lines = s['text'].count('\n')+1
            estimated = height/lines*360/self.width
            if estimated < 22: warnings.append(s['id']+f': estimated text line height {estimated:.1f}px on a 360px viewport. Shorten or recompose; do not stretch.')
        report = {'schema_version': 1, 'duration': self.duration, 'fps': self.fps, 'frames': self.frame_count,
                  'width': self.width, 'height': self.height, 'raw_loop_identical': seam,
                  'loop_mean_channel_difference': ImageStat.Stat(difference).mean,
                  'warnings': warnings, 'visual_playback_review': 'Required separately; not performed by this script.'}
        (out/'render-report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
        if not seam: raise ValueError('Loop seam differs. Inspect first.png and last.png; match first/last text, layout, camera, colors and stable poses before encoding.')
        return report

    def encode(self, out):
        exe = shutil.which('ffmpeg')
        if not exe: raise ValueError('FFmpeg not found on PATH. Install from a trusted package manager; no media was encoded.')
        target = out/'film.mp4'; temporary = out/'film.partial.mp4'
        command = [exe, '-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{self.width}x{self.height}', '-r', str(self.fps), '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(temporary)]
        with (out/'ffmpeg.log').open('w', encoding='utf-8') as log:
            proc = subprocess.Popen(command, stdin=subprocess.PIPE, stderr=log)
            try:
                for n in range(self.frame_count):
                    proc.stdin.write(self.frame(n/self.fps).tobytes())
                    if n % max(1, self.fps*4) == 0: print(f'Rendering {n}/{self.frame_count}', flush=True)
                proc.stdin.close()
                if proc.wait() != 0: raise ValueError('FFmpeg failed; see ffmpeg.log.')
            except BaseException:
                if proc.poll() is None: proc.kill(); proc.wait()
                temporary.unlink(missing_ok=True)
                raise
        temporary.replace(target)
        return target

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('plan', type=Path)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--width', type=int, help='Even review/export width; height scales proportionally.')
    parser.add_argument('--font', type=Path, help='Override font path; retains plan font weight/index settings.')
    parser.add_argument('--review-only', action='store_true', help='Write contact sheet, poster and seam proof without encoding.')
    args = parser.parse_args()
    try:
        renderer = Renderer(args.plan, args.width, args.font)
        args.out.mkdir(parents=True, exist_ok=True)
        report = renderer.review(args.out)
        if not args.review_only: renderer.encode(args.out)
        print(json.dumps({'output': str(args.out.resolve()), 'report': report}, ensure_ascii=False, indent=2))
    except (OSError, ValueError, subprocess.SubprocessError) as exc:
        print('ERROR: '+str(exc), file=sys.stderr); return 1
    return 0

if __name__ == '__main__': raise SystemExit(main())
