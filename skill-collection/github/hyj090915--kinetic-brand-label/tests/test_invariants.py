"""Portable behavior checks; outputs stay in temporary directories."""
import copy
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'scripts'))
from validate_plan import validate
from render import Renderer
from PIL import Image, ImageChops, ImageDraw

class RenderingInvariants(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(prefix='kbl-test-')
        self.addCleanup(self.tmp.cleanup)
        self.folder = Path(self.tmp.name)
        self.plan = json.loads((ROOT/'examples/signal-tool.json').read_text())

    def renderer(self, plan=None, width=320):
        path = self.folder/'plan.json'
        path.write_text(json.dumps(plan or self.plan), encoding='utf-8')
        return Renderer(path, width=width)

    def test_examples_validate_and_match_actual_last_frame(self):
        for path in sorted((ROOT/'examples').glob('*.json')):
            with self.subTest(example=path.name):
                plan = json.loads(path.read_text())
                self.assertEqual(validate(plan)[0], [])
                r = Renderer(path, width=320)
                self.assertIsNone(ImageChops.difference(r.frame(0), r.frame((r.frame_count-1)/r.fps)).getbbox())

    def test_out_of_order_frames_are_deterministic_including_glitch(self):
        r = self.renderer()
        times = [0, 4.52, 7.8, 10.4, 15.96]
        expected = {t: r.frame(t).tobytes() for t in times}
        for t in reversed(times): self.assertEqual(r.frame(t).tobytes(), expected[t])
        self.assertNotEqual(r.frame(4.52).tobytes(), r.frame(4.0).tobytes())

    def test_long_word_keeps_native_font_aspect(self):
        p = copy.deepcopy(self.plan)
        p['scenes'] = [{'id':'long','kind':'word','text':'CONTEXTUALIZATION','duration':1}]
        p['accents'] = []
        r = self.renderer(p, width=960)
        font = r.font(p['font'].get('weight',760))
        box = ImageDraw.Draw(Image.new('L',(1,1))).textbbox((0,0),'CONTEXTUALIZATION',font=font)
        native_ratio = (box[2]-box[0]+8)/(box[3]-box[1]+8)
        mask = r.text_mask(0)
        self.assertLess(abs(mask.width/mask.height/native_ratio-1), .03)
        self.assertLessEqual(mask.width, round(960*.88))

    def test_missing_glyph_does_not_silently_render_tofu(self):
        p = copy.deepcopy(self.plan); p['scenes'][0]['text'] = '모아'
        with self.assertRaisesRegex(ValueError,'lacks required glyphs'): self.renderer(p)

    def test_missing_font_is_explicit(self):
        p = copy.deepcopy(self.plan); p['font']['path'] = 'font-that-does-not-exist.ttf'
        with self.assertRaisesRegex(ValueError,'Font not found'): self.renderer(p)

    def test_invalid_timeline_is_rejected(self):
        p = copy.deepcopy(self.plan)
        p['scenes'][0]['tracks'] = {'x':[{'at':1,'value':.5},{'at':.5,'value':.4}]}
        self.assertTrue(any('times must increase' in x for x in validate(p)[0]))
        p['scenes'][0]['duration'] = -1
        self.assertTrue(any('duration' in x for x in validate(p)[0]))

    def test_source_loop_mismatch_fails_before_encoding(self):
        p = copy.deepcopy(self.plan); p['scenes'][-1]['text'] = 'DIFFERENT'
        r = self.renderer(p)
        with self.assertRaisesRegex(ValueError,'Loop seam differs'): r.review(self.folder)
        self.assertFalse((self.folder/'film.mp4').exists())

    def test_brief_cut_can_be_shorter_than_unused_entrance_default(self):
        p = copy.deepcopy(self.plan)
        p['scenes'] = [{'id':'a','text':'TEST','kind':'word','duration':.1}, {'id':'b','text':'TEST','kind':'word','duration':.9}]
        p['accents'] = []
        self.assertEqual(validate(p)[0], [])

    @unittest.skipUnless(os.environ.get('KBL_TEST_CJK_FONT'), 'Optional local licensed CJK font not supplied')
    def test_local_cjk_font_renders_hangul(self):
        p = copy.deepcopy(self.plan)
        p['font'] = {'path':os.environ['KBL_TEST_CJK_FONT']}
        p['scenes'] = [{'id':'hangul','text':'모아 서점','kind':'word','duration':1}]
        p['accents'] = []
        r = self.renderer(p)
        bg = Image.new('RGB',r.frame(0).size,r.frame(0).getpixel((0,0)))
        self.assertIsNotNone(ImageChops.difference(r.frame(0),bg).getbbox())

    @unittest.skipUnless(shutil.which('ffmpeg') and shutil.which('ffprobe'), 'FFmpeg/ffprobe unavailable')
    def test_actual_encoded_file_and_mismatched_plan(self):
        p = copy.deepcopy(self.plan)
        p['canvas'] = {'width':320,'height':120,'fps':24}
        p['scenes'] = [
            {'id':'a','kind':'word','text':'LOOP','duration':1},
            {'id':'b','kind':'word','text':'LOOP','duration':1,'tracks':{'scale':[{'at':0,'value':1.4},{'at':.5,'value':1}]}}
        ]
        p['accents'] = []
        r = self.renderer(p); r.review(self.folder); video = r.encode(self.folder)
        command = [sys.executable,str(ROOT/'scripts/verify.py'),str(video),'--plan',str(self.folder/'plan.json')]
        result = subprocess.run(command,capture_output=True,text=True)
        self.assertEqual(result.returncode,0,result.stdout+result.stderr)
        report = json.loads(result.stdout)
        self.assertTrue(report['faststart']); self.assertTrue(report['full_decode_ok'])
        self.assertEqual(report['frames'],48)
        p['scenes'][-1]['duration'] = 2
        (self.folder/'plan.json').write_text(json.dumps(p))
        result = subprocess.run(command,capture_output=True,text=True)
        self.assertNotEqual(result.returncode,0)
        self.assertIn('Duration/frame count differs',result.stdout)

if __name__ == '__main__': unittest.main()
