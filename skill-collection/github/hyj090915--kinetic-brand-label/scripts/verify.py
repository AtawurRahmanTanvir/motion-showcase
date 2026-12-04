#!/usr/bin/env python3
"""Check actual media: metadata, complete decode, faststart and encoded loop endpoints."""
import argparse
from fractions import Fraction
import json
from pathlib import Path
import shutil
import struct
import subprocess
import sys
from validate_plan import load_plan

def atoms(path):
    found = {}
    with path.open('rb') as handle:
        end = path.stat().st_size
        while handle.tell()+8 <= end:
            offset = handle.tell()
            size, name = struct.unpack('>I4s', handle.read(8))
            header = 8
            if size == 1:
                data = handle.read(8)
                if len(data) != 8: break
                size = struct.unpack('>Q', data)[0]; header = 16
            if size == 0: size = end-offset
            if size < header or offset+size > end: break
            found[name.decode('ascii', errors='replace')] = offset
            handle.seek(offset+size)
    return found

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('video', type=Path)
    parser.add_argument('--plan', type=Path, required=True)
    parser.add_argument('--width', type=int, help='Expected override width used by render.py.')
    parser.add_argument('--report', type=Path, help='Optional JSON report file.')
    args = parser.parse_args()
    errors = []
    try:
        from PIL import Image, ImageChops, ImageStat
        plan, _ = load_plan(args.plan)
        for name in ('ffmpeg', 'ffprobe'):
            if not shutil.which(name): raise ValueError(name+' is not on PATH.')
        probe = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(args.video)], text=True))
        video = next(s for s in probe['streams'] if s['codec_type'] == 'video')
        width, height = video['width'], video['height']
        expected_w = args.width or plan['canvas']['width']
        expected_h = max(64, round(expected_w*plan['canvas']['height']/plan['canvas']['width']/2)*2)
        fps = float(Fraction(video['avg_frame_rate']))
        duration = float(video.get('duration', probe['format']['duration']))
        expected_duration = sum(s['duration'] for s in plan['scenes'])
        frames = int(video.get('nb_frames', round(duration*fps)))
        expected_frames = round(expected_duration*plan['canvas']['fps'])
        if (width, height) != (expected_w, expected_h): errors.append('Unexpected dimensions.')
        if abs(fps-plan['canvas']['fps']) > .001: errors.append('Unexpected frame rate.')
        if abs(duration-expected_duration) > 1/fps+.001 or frames != expected_frames: errors.append('Duration/frame count differs from the plan.')
        if video['codec_name'] != 'h264' or video['pix_fmt'] != 'yuv420p': errors.append('Expected H.264 yuv420p.')
        if any(s['codec_type'] == 'audio' for s in probe['streams']): errors.append('Unexpected audio track in silent web label.')
        decoded = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(args.video), '-f', 'null', '-'], capture_output=True, text=True)
        if decoded.returncode or decoded.stderr.strip(): errors.append('Decode reported an error: '+decoded.stderr.strip()[:500])
        positions = atoms(args.video)
        faststart = 'moov' in positions and 'mdat' in positions and positions['moov'] < positions['mdat']
        if not faststart: errors.append('moov must precede mdat for web faststart.')
        select = 'select=eq(n\\,0)+eq(n\\,'+str(frames-1)+')'
        data = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(args.video), '-vf', select, '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'])
        size = width*height*3
        if len(data) != size*2: raise ValueError('Could not decode exactly two loop endpoint frames.')
        first = Image.frombytes('RGB', (width, height), data[:size])
        last = Image.frombytes('RGB', (width, height), data[size:])
        delta = ImageStat.Stat(ImageChops.difference(first, last)).mean
        if max(delta) > 2.5: errors.append('Encoded loop endpoints differ; inspect the seam. This metric does not measure motion continuity.')
        report = {'valid': not errors, 'width': width, 'height': height, 'duration': duration, 'fps': fps,
                  'frames': frames, 'faststart': faststart, 'full_decode_ok': decoded.returncode == 0 and not decoded.stderr.strip(),
                  'encoded_loop_mean_channel_difference': delta, 'bytes': args.video.stat().st_size,
                  'errors': errors, 'limits': 'No perceptual pacing, browser autoplay, audio-policy or photosensitive-flash certification.'}
    except (OSError, ValueError, KeyError, StopIteration, ImportError, subprocess.SubprocessError) as exc:
        report = {'valid': False, 'errors': [str(exc)]}
    text = json.dumps(report, ensure_ascii=False, indent=2)
    if args.report:
        args.report.parent.mkdir(parents=True, exist_ok=True); args.report.write_text(text, encoding='utf-8')
    print(text)
    return 0 if report['valid'] else 1

if __name__ == '__main__': raise SystemExit(main())
