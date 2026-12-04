"""Shared ffmpeg + audio helpers for every engine and tool. numpy + Pillow only (no scipy, no librosa).

ffmpeg lookup order: env FFMPEG (path to the binary) -> env FFMPEG_DIR (folder holding it) -> `ffmpeg` on PATH.
ffprobe is looked up next to ffmpeg first, then on PATH.

Stripped builds (some bundled copies have no rawvideo, tmix, fps, select, tile, ebur128) still work here:
frames go in as PNG over a pipe, blends are done in numpy, loudness is measured in numpy.
Some portable builds load their libraries relative to their own folder ("Library not loaded: libavdevice.dylib"),
so every call runs ffmpeg from its own folder with absolute paths.
"""
import io
import os
import shutil
import subprocess
import wave

import numpy as np


def ffmpeg_bin():
    ff = os.environ.get('FFMPEG')
    if not ff and os.environ.get('FFMPEG_DIR'):
        ff = os.path.join(os.environ['FFMPEG_DIR'], 'ffmpeg')
    ff = ff or shutil.which('ffmpeg')
    if not ff or not os.path.exists(ff):
        raise SystemExit('ffmpeg not found. Install it (macOS: brew install ffmpeg; Ubuntu: sudo apt install ffmpeg; '
                         'Windows: winget install ffmpeg) or set FFMPEG=/path/to/ffmpeg')
    return os.path.abspath(ff)


def ffprobe_bin():
    d = os.path.dirname(ffmpeg_bin())
    for name in ('ffprobe', 'ffprobe.exe'):
        if os.path.exists(os.path.join(d, name)):
            return os.path.join(d, name)
    p = shutil.which('ffprobe')
    return os.path.abspath(p) if p else None


def ff_env():
    d = os.path.dirname(ffmpeg_bin())
    env = dict(os.environ)
    env['DYLD_LIBRARY_PATH'] = d + (':' + env['DYLD_LIBRARY_PATH'] if env.get('DYLD_LIBRARY_PATH') else '')
    return env


def ff_cwd():
    return os.path.dirname(ffmpeg_bin())


def run_ff(args, **kw):
    """Run ffmpeg with -nostdin (inside a `while read` loop ffmpeg otherwise eats the loop's stdin and only the first
    file gets processed). All paths in args must be absolute."""
    return subprocess.run([ffmpeg_bin(), '-nostdin', '-hide_banner', *args], cwd=ff_cwd(), env=ff_env(), **kw)


def popen_ff(args, **kw):
    return subprocess.Popen([ffmpeg_bin(), '-nostdin', '-hide_banner', *args], cwd=ff_cwd(), env=ff_env(), **kw)


_caps = None


def has_filter(name):
    """True if this ffmpeg build has the filter (stripped builds miss scale's colour options, tmix, fps, ebur128...)."""
    global _caps
    if _caps is None:
        r = run_ff(['-filters'], capture_output=True, text=True)
        _caps = set(l.split()[1] for l in r.stdout.splitlines() if len(l.split()) > 2 and l.startswith(' '))
    return name in _caps


def probe_frames(path):
    """Decoded video frame count + fps + duration via ffprobe (None if ffprobe is missing)."""
    fp = ffprobe_bin()
    if not fp:
        return None
    r = subprocess.run([fp, '-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries',
                        'stream=nb_read_frames,r_frame_rate,width,height', '-of', 'default=nw=1', os.path.abspath(path)],
                       capture_output=True, text=True, cwd=ff_cwd(), env=ff_env())
    out = dict(l.split('=', 1) for l in r.stdout.split() if '=' in l)
    a = subprocess.run([fp, '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=duration', '-of', 'default=nw=1:nk=1',
                        os.path.abspath(path)], capture_output=True, text=True, cwd=ff_cwd(), env=ff_env()).stdout.strip()
    out['audio_duration'] = a or None
    return out


# ---------------------------------------------------------------- audio in numpy

def read_audio(path, sr=48000, ch=2):
    """Any audio/video file -> float32 array (n, ch) in -1..1 at sr. WAV files that Python's wave module can read are
    read directly; everything else is decoded by ffmpeg. The WAV ffmpeg writes starts with a LIST chunk, so the data
    is found by searching for the 'data' chunk (a fixed 44-byte header skip reads the wrong bytes and clicks)."""
    path = os.path.abspath(path)
    if path.lower().endswith('.wav'):
        try:
            w = wave.open(path)
            if w.getsampwidth() == 2 and w.getframerate() == sr:
                a = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32).reshape(-1, w.getnchannels()) / 32768
                return a if a.shape[1] == ch else np.repeat(a.mean(1, keepdims=True), ch, 1)
        except wave.Error:
            pass
    raw = run_ff(['-v', 'error', '-i', path, '-ac', str(ch), '-ar', str(sr), '-c:a', 'pcm_s16le', '-f', 'wav', '-'],
                 capture_output=True, check=True).stdout
    di = raw.find(b'data')
    return np.frombuffer(raw[di + 8:], '<i2').astype(np.float32).reshape(-1, ch) / 32768


def write_wav(path, a, sr=48000):
    a = np.asarray(a, np.float32)
    if a.ndim == 1:
        a = a[:, None]
    w = wave.open(path, 'wb')
    w.setnchannels(a.shape[1]); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes((np.clip(a, -1, 1) * 32767).astype('<i2').tobytes()); w.close()


def fft_filter(x, sr, gain_fn):
    """Zero-phase filter by FFT: gain_fn(freqs) -> gain per bin. Works on (n,) or (n, ch)."""
    one = x.ndim == 1
    x = x[:, None] if one else x
    F = np.fft.rfftfreq(len(x), 1 / sr); g = gain_fn(F)
    y = np.stack([np.fft.irfft(np.fft.rfft(x[:, c]) * g, len(x)) for c in range(x.shape[1])], 1).astype(np.float32)
    return y[:, 0] if one else y


def lufs(x, sr=48000):
    """Integrated loudness, BS.1770-style (K-weighting approximated by FFT: high-pass ~60 Hz + +4 dB shelf above ~1.5 kHz,
    400 ms blocks, 75 % overlap, absolute gate -70, relative gate -10). Agrees with ffmpeg's ebur128 within ~0.5 LU on
    music and effects (RULE OF THUMB: check with tools/loudness.py when your ffmpeg has ebur128)."""
    x = x if x.ndim == 2 else x[:, None]
    k = fft_filter(x, sr, lambda F: (1 / np.sqrt(1 + (60 / np.maximum(F, 1)) ** 4)) *
                   (1 + (10 ** (4 / 20) - 1) / (1 + (1500 / np.maximum(F, 1)) ** 2)))
    b = int(.4 * sr); h = b // 4
    if len(k) < b:
        return -70.0
    z = np.array([(k[i:i + b] ** 2).mean(0).sum() for i in range(0, len(k) - b + 1, h)])
    l = -.691 + 10 * np.log10(z + 1e-12)
    z = z[l > -70]
    if not len(z):
        return -70.0
    rel = -.691 + 10 * np.log10(z.mean()) - 10
    z = z[(-.691 + 10 * np.log10(z + 1e-12)) > rel]
    return float(-.691 + 10 * np.log10(z.mean()))


def true_peak_db(x, os_factor=4):
    """Approximate true peak (dBTP) by 4x FFT oversampling."""
    x = x if x.ndim == 2 else x[:, None]
    n = len(x)
    up = np.stack([np.fft.irfft(np.fft.rfft(x[:, c]), n * os_factor) * os_factor for c in range(x.shape[1])], 1)
    return float(20 * np.log10(np.abs(up).max() + 1e-12))


def png_bytes(img, level=1):
    """PIL image -> PNG bytes for an image2pipe (compress_level 1: fast, still lossless)."""
    b = io.BytesIO(); img.save(b, 'PNG', compress_level=level); return b.getvalue()
