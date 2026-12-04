#!/usr/bin/env python3
"""Measure the bundled examples and verify every encode; not a model-quality benchmark."""
import argparse
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import platform
import shutil
import statistics
import subprocess
import sys
import tempfile
import time

ROOT = Path(__file__).resolve().parents[1]
CASES = ('signal-tool', 'architecture-studio', 'coastal-stay')


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def version(command):
    result = subprocess.run(command, capture_output=True, text=True)
    return result.stdout.strip().splitlines()[0] if result.returncode == 0 and result.stdout.strip() else None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True, help='Destination JSON; media stays in temporary storage.')
    parser.add_argument('--width', type=int, default=960)
    parser.add_argument('--repeats', type=int, default=3)
    args = parser.parse_args()
    if args.width < 64 or args.width > 7680 or args.width % 2:
        parser.error('--width must be an even integer between 64 and 7680.')
    if not 1 <= args.repeats <= 10: parser.error('--repeats must be between 1 and 10.')
    try:
        import PIL
        import fontTools
        if not shutil.which('ffmpeg') or not shutil.which('ffprobe'):
            raise ValueError('ffmpeg and ffprobe must be on PATH.')
        hardware = {'architecture': platform.machine()}
        if platform.system() == 'Darwin':
            hardware['cpu'] = version(['sysctl', '-n', 'machdep.cpu.brand_string'])
            memory = version(['sysctl', '-n', 'hw.memsize'])
            if memory and memory.isdigit(): hardware['memory_gib'] = int(memory)/(1024**3)
        evidence = {
            'schema_version': 1,
            'measured_at_utc': datetime.now(timezone.utc).isoformat(),
            'scope': 'Bundled renderer on three authored plans. No AI generation, no skill-vs-prompt comparison, no human preference evaluation.',
            'environment': {'python': platform.python_version(), 'pillow': PIL.__version__, 'fonttools': fontTools.__version__,
                            'os': platform.system(), 'os_version': platform.mac_ver()[0] if platform.system() == 'Darwin' else platform.release(),
                            'hardware': hardware, 'ffmpeg': version(['ffmpeg', '-version'])},
            'method': {'width': args.width, 'repeats_per_case': args.repeats,
                       'timed_operation': 'Fresh Python render.py process: font/plan checks, review artifacts and MP4 encoding. Media verification is excluded from timing.',
                       'order': 'Sequential; rotate case order by one position each repetition.',
                       'cache': 'No OS cache flush or dedicated machine isolation; normal background applications may affect timing.'},
            'source_sha256': {p: digest(ROOT/p) for p in ['scripts/render.py', 'scripts/validate_plan.py', 'scripts/verify.py', 'assets/fonts/Archivo.ttf']},
            'plan_sha256': {case: digest(ROOT/'examples'/(case+'.json')) for case in CASES},
            'runs': [], 'summary': [], 'all_verified': False
        }
        with tempfile.TemporaryDirectory(prefix='kinetic-benchmark-') as temporary:
            for repeat in range(args.repeats):
                shift = repeat % len(CASES)
                for case in CASES[shift:]+CASES[:shift]:
                    plan = ROOT/'examples'/(case+'.json')
                    out = Path(temporary)/(case+'-'+str(repeat+1))
                    command = [sys.executable, str(ROOT/'scripts/render.py'), str(plan), '--out', str(out), '--width', str(args.width)]
                    start = time.perf_counter()
                    rendered = subprocess.run(command, capture_output=True, text=True)
                    elapsed = time.perf_counter()-start
                    if rendered.returncode:
                        raise ValueError('Render failed for '+case+': '+rendered.stderr[-600:].replace(temporary, '<temporary>').replace(str(ROOT), '<skill>'))
                    verified = subprocess.run([sys.executable, str(ROOT/'scripts/verify.py'), str(out/'film.mp4'), '--plan', str(plan), '--width', str(args.width)], capture_output=True, text=True)
                    media = json.loads(verified.stdout)
                    source = json.loads((out/'render-report.json').read_text())
                    passed = verified.returncode == 0 and media.get('valid') is True and source['raw_loop_identical'] is True
                    evidence['runs'].append({'case': case, 'repeat': repeat+1, 'wall_seconds': round(elapsed, 4),
                                             'source_loop_identical': source['raw_loop_identical'], 'source_warnings': source['warnings'],
                                             'media': media, 'verified': passed})
                    print(case+f' repeat {repeat+1}: {elapsed:.3f}s, '+('verified' if passed else 'FAILED'), flush=True)
            for case in CASES:
                runs = [r for r in evidence['runs'] if r['case'] == case]
                times = [r['wall_seconds'] for r in runs]
                sizes = [r['media']['bytes'] for r in runs]
                evidence['summary'].append({'case': case, 'runs': len(runs), 'median_wall_seconds': round(statistics.median(times), 4),
                                            'min_wall_seconds': min(times), 'max_wall_seconds': max(times),
                                            'min_bytes': min(sizes), 'max_bytes': max(sizes),
                                            'duration_seconds': runs[0]['media']['duration'], 'frames': runs[0]['media']['frames'],
                                            'width': runs[0]['media']['width'], 'height': runs[0]['media']['height'],
                                            'all_verified': all(r['verified'] for r in runs)})
        evidence['all_verified'] = all(r['verified'] for r in evidence['runs'])
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(json.dumps(evidence, indent=2)+'\n', encoding='utf-8')
        print('Saved '+str(args.output))
        return 0 if evidence['all_verified'] else 1
    except (OSError, ValueError, ImportError, KeyError, subprocess.SubprocessError) as exc:
        print('ERROR: '+str(exc), file=sys.stderr)
        return 1


if __name__ == '__main__': raise SystemExit(main())
