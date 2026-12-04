"""sound_tools.py: the helpers every sound script in this skill uses. numpy only.
ffmpeg is needed only to read compressed files (mp3, m4a, ...). Pillow is needed only for the plot.

Conventions: audio is a float array shaped (samples, 2) at 48 kHz, full scale = 1.0. Times are seconds.
"""
import io
import os
import shutil
import subprocess
import wave

import numpy as np

SR = 48000


def db2lin(d):
    return 10 ** (d / 20)


def lin2db(v):
    return 20 * np.log10(max(float(v), 1e-12))


# ---------------------------------------------------------------- files
def ffmpeg_bin():
    p = os.environ.get("FFMPEG") or shutil.which("ffmpeg")
    if not p:
        raise SystemExit("ffmpeg not found. Install it (macOS: brew install ffmpeg) or set FFMPEG=/full/path/to/ffmpeg")
    return p


def _wav_to_array(fh):
    w = wave.open(fh)
    ch, sw, sr, n = w.getnchannels(), w.getsampwidth(), w.getframerate(), w.getnframes()
    raw = w.readframes(n)
    w.close()
    if sw == 2:
        x = np.frombuffer(raw, "<i2").astype(np.float64) / 32768
    elif sw == 3:
        b = np.frombuffer(raw, np.uint8).reshape(-1, 3).astype(np.int32)
        i = b[:, 0] | (b[:, 1] << 8) | (b[:, 2] << 16)
        x = np.where(i >= 1 << 23, i - (1 << 24), i).astype(np.float64) / (1 << 23)
    else:
        raise wave.Error("sample width %d" % sw)
    x = x.reshape(-1, ch)
    if ch == 1:
        x = np.repeat(x, 2, axis=1)
    return x[:, :2], sr


def load(path, sr=SR):
    """Any audio file -> float (n, 2) at `sr`. A 16/24-bit WAV at the right rate is read directly.
    Everything else goes through ffmpeg, which writes a WAV into a pipe (some stripped ffmpeg builds
    cannot write raw PCM, and the wave module handles the extra header chunks ffmpeg adds)."""
    if path.lower().endswith(".wav"):
        try:
            x, r = _wav_to_array(path)
            if r == sr:
                return x
        except wave.Error:
            pass
    ff = ffmpeg_bin()
    r = subprocess.run([ff, "-nostdin", "-v", "error", "-i", os.path.abspath(path), "-ac", "2", "-ar", str(sr),
                        "-c:a", "pcm_s16le", "-f", "wav", "-"], capture_output=True, cwd=os.path.dirname(ff) or None)
    if r.returncode:
        raise SystemExit("ffmpeg could not read %s: %s" % (path, r.stderr.decode()[-400:]))
    return _wav_to_array(io.BytesIO(r.stdout))[0]


def write_wav(path, x, sr=SR, bits=24):
    x = np.clip(np.asarray(x, np.float64), -1, 1)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    w = wave.open(path, "wb")
    w.setnchannels(x.shape[1])
    w.setframerate(sr)
    if bits == 16:
        w.setsampwidth(2)
        w.writeframes(np.round(x * 32767).astype("<i2").tobytes())
    else:
        q = np.round(x * 8388607).astype(np.int32).reshape(-1)
        b = np.empty((q.size, 3), np.uint8)
        b[:, 0], b[:, 1], b[:, 2] = q & 255, (q >> 8) & 255, (q >> 16) & 255
        w.setsampwidth(3)
        w.writeframes(b.tobytes())
    w.close()


# ---------------------------------------------------------------- filters (zero phase, FFT)
def spectral(x, gain_fn, sr=SR):
    """Multiply the spectrum of x by gain_fn(freqs). Pads 1 s so a filter tail never wraps around."""
    n = len(x)
    nf = 1 << int(np.ceil(np.log2(n + sr)))
    g = gain_fn(np.fft.rfftfreq(nf, 1 / sr))
    return np.fft.irfft(np.fft.rfft(x, nf, axis=0) * g[:, None], nf, axis=0)[:n]


def lowpass(fc, order=2):
    return lambda f: 1 / np.sqrt(1 + (f / fc) ** (2 * order))


def highpass(fc, order=2):
    return lambda f: (f / fc) ** order / np.sqrt(1 + (f / fc) ** (2 * order))


def high_shelf(fc, gain_db):
    """gain_db above fc, 0 dB below, smooth 4th-order transition."""
    return lambda f: 1 + (db2lin(gain_db) - 1) / (1 + (fc / np.maximum(f, 1.0)) ** 4)


def resample_pitch(a, factor):
    """Play a clip faster (factor > 1: higher and shorter) or slower. Linear interpolation: fine for effects."""
    if factor == 1:
        return a
    n = int(len(a) / factor)
    xs = np.linspace(0, len(a) - 1, n)
    return np.stack([np.interp(xs, np.arange(len(a)), a[:, c]) for c in range(a.shape[1])], 1)


# ---------------------------------------------------------------- placing effects
def anchor_index(a, kind, low_cut_hz=40.0):
    """'peak': loudest 10 ms of the clip (use for whooshes, risers, impacts with a swell).
    'onset': first instant the 1 ms envelope reaches 10 % of the clip's peak (use for clicks, taps, pops).
    Measured on a copy with the master's low cut applied: a sub-bass bump the master removes must not
    decide where the effect sits (one generated whoosh had its 'peak' 10 dB lower after a 35 Hz cut)."""
    m = np.abs(spectral(a, highpass(low_cut_hz)) if low_cut_hz else a).mean(1)
    if kind == "peak":
        k = max(1, int(0.010 * SR))
        return int(np.argmax(np.convolve(m, np.ones(k) / k, "same")))
    k = max(1, int(0.001 * SR))
    e = np.convolve(m, np.ones(k) / k, "same")
    return int(np.argmax(e >= 0.1 * e.max()))


def pan_gains(p):
    """Equal-power pan, p from -1 (left) to +1 (right). Unity gain in the centre."""
    th = (float(np.clip(p, -1, 1)) + 1) * np.pi / 4
    return np.cos(th) * np.sqrt(2), np.sin(th) * np.sqrt(2)


def screen_pan(x_px, width_px, limit=0.8):
    """Where the thing is on screen -> pan. Centre 0, edges +-1, clamped so nothing sits hard in one ear."""
    return float(np.clip((x_px - width_px / 2) / (width_px / 2), -limit, limit))


def place(bus, clip, t, gain_db=0.0, pan=0.0, anchor="onset", mono=True, declick_ms=4.0):
    """Add `clip` to `bus` so that its anchor lands exactly at time t. Returns the clip's start time."""
    a = np.array(clip, np.float64, copy=True)
    i_anchor = anchor_index(a, anchor) if anchor in ("peak", "onset") else 0
    start = int(round(t * SR)) - i_anchor
    if start < 0:                                   # the clip would start before the film: trim its head
        a, start = a[-start:], 0
    k = min(len(a), int(declick_ms / 1000 * SR))    # a few ms fade-in so a trimmed or hot start never clicks
    a[:k] *= np.linspace(0, 1, k)[:, None]
    gl, gr = pan_gains(pan)
    if mono:                                        # one point in space: sum to mono, then pan
        m = a.mean(1)
        a = np.stack([m * gl, m * gr], 1)
    else:                                           # wide sound: keep its own stereo and balance it
        a = a * np.array([gl, gr])[None, :]
    n = max(0, min(len(a), len(bus) - start))
    bus[start:start + n] += a[:n] * db2lin(gain_db)
    return start / SR


def gain_curve(n, points):
    """points = [(t, dB), ...]; returns a per-sample linear gain, straight lines in dB between points."""
    ts, ds = zip(*points)
    return db2lin(np.interp(np.arange(n) / SR, ts, ds))


# ---------------------------------------------------------------- one shared room
def room_ir(seconds=1.6, decay=0.4, dark_hz=3500.0, seed=5):
    """A decaying noise burst, different in left and right, low-passed so the room sounds dark.
    It is an effect applied to recorded sounds, not a sound source."""
    rng = np.random.default_rng(seed)
    n = int(seconds * SR)
    t = np.arange(n) / SR
    ir = rng.standard_normal((n, 2)) * np.exp(-t / decay)[:, None]
    ir = spectral(ir, lowpass(dark_hz))
    return ir / (np.abs(ir).sum(0).max() / 6)


def convolve(x, ir):
    n = len(x) + len(ir)
    nf = 1 << int(np.ceil(np.log2(n)))
    return np.stack([np.fft.irfft(np.fft.rfft(x[:, c], nf) * np.fft.rfft(ir[:, c], nf), nf)[:len(x)]
                     for c in range(2)], 1)


# ---------------------------------------------------------------- loudness (BS.1770-style) and true peak
def k_weight_gain(f, sr=SR):
    """Magnitude of the BS.1770 K-weighting (a +4 dB shelf above ~1.7 kHz and a high-pass near 38 Hz).
    At 48 kHz these are exactly the standard's filter coefficients."""
    def biquad(b, a):
        z = np.exp(-1j * 2 * np.pi * f / sr)
        return np.abs((b[0] + b[1] * z + b[2] * z * z) / (a[0] + a[1] * z + a[2] * z * z))
    G, fc, Q = 3.999843853973347, 1681.974450955533, 0.7071752369554196
    K = np.tan(np.pi * fc / sr)
    Vh, a0 = db2lin(G), 1 + K / Q + K * K
    Vb = Vh ** 0.4996667741545416
    s1 = biquad([(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0],
                [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0])
    fc, Q = 38.13547087602444, 0.5003270373238773
    K = np.tan(np.pi * fc / sr)
    a0 = 1 + K / Q + K * K
    s2 = biquad([1, -2, 1], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0])
    return s1 * s2


def _block_power(y, win, hop):
    b, h = int(win * SR), int(hop * SR)
    c = np.concatenate([np.zeros((1, y.shape[1])), np.cumsum(y ** 2, axis=0)])
    st = np.arange(0, max(1, len(y) - b + 1), h)
    return ((c[st + b] - c[st]) / b).sum(1), (st + b / 2) / SR


def integrated_lufs(x):
    """Integrated loudness: 400 ms blocks every 100 ms, absolute gate -70 LUFS, relative gate -10 LU."""
    z, _ = _block_power(spectral(x, k_weight_gain), 0.4, 0.1)
    z = z[-0.691 + 10 * np.log10(z + 1e-20) > -70]
    if not len(z):
        return -70.0
    rel = -0.691 + 10 * np.log10(z.mean()) - 10
    z = z[-0.691 + 10 * np.log10(z) > rel]
    return float(-0.691 + 10 * np.log10(z.mean()))


def momentary(x, hop=0.02):
    """Momentary loudness (400 ms window) every `hop` s -> (times at window centre, LUFS)."""
    z, t = _block_power(spectral(x, k_weight_gain), 0.4, hop)
    return t, -0.691 + 10 * np.log10(z + 1e-20)


def true_peak_db(x, over=4):
    """Peak of the signal upsampled 4x: catches the overs that fall between samples."""
    m = 0.0
    for c in range(x.shape[1]):
        v = x[:, c]
        for i in range(0, len(v), 1 << 16):
            seg = v[max(0, i - 64):i + (1 << 16) + 64]
            up = np.fft.irfft(np.fft.rfft(seg), len(seg) * over) * over
            m = max(m, float(np.abs(up).max()))
    return lin2db(m)


# ---------------------------------------------------------------- peak limiter (only for peaks)
def _running_min(g, w):
    n = len(g)
    gp = np.concatenate([g, np.ones((-n) % w + w)])
    blocks = gp.reshape(-1, w)
    pre = np.minimum.accumulate(blocks, axis=1).reshape(-1)
    suf = np.minimum.accumulate(blocks[:, ::-1], axis=1)[:, ::-1].reshape(-1)
    idx = np.arange(n)
    return np.minimum(suf[idx], pre[idx + w - 1])


def limiter(x, ceiling_db, look_ms=3.0, release_ms=80.0):
    """Look-ahead peak limiter. Returns (audio, share of samples it turned down)."""
    ceil = db2lin(ceiling_db)
    req = np.minimum(1.0, ceil / np.maximum(np.abs(x).max(1), 1e-12))
    if req.min() >= 1.0:
        return x, 0.0
    L = max(1, int(SR * look_ms / 1000))
    g = _running_min(req, 2 * L)
    g = np.minimum(np.convolve(np.concatenate([g, np.ones(L)]), np.ones(L) / L, "full")[L:L + len(g)], g)
    dec = 16
    gd, out, cur = g[::dec], np.empty(len(g[::dec])), 1.0
    a = np.exp(-1.0 / (release_ms / 1000 * SR / dec))
    for i, v in enumerate(gd):
        cur = v if v < cur else v + (cur - v) * a
        out[i] = cur
    g = np.minimum(g, np.interp(np.arange(len(g)), np.arange(len(g))[::dec], out))
    return np.clip(x * g[:, None], -ceil, ceil), float((g < 0.999).mean())


# ---------------------------------------------------------------- master
def master(x, target_lufs=-14.0, ceiling_dbtp=-1.0, low_cut_hz=35.0, shelf_hz=12000.0, shelf_db=-3.0,
           drive=1.1, fade_in_ms=5.0, fade_out_s=1.2, gain_db=None):
    """Low cut, gentle high shelf, soft saturation, gain to the loudness target, peaks under the ceiling.
    Pass gain_db to reuse another master's gain (for stems that must match the mix)."""
    y = spectral(x, lambda f: highpass(low_cut_hz)(f) * high_shelf(shelf_hz, shelf_db)(f))
    n = len(y)
    fade = np.ones(n)
    k = int(fade_in_ms / 1000 * SR)
    fade[:k] = np.linspace(0, 1, k)
    if fade_out_s:
        k = int(fade_out_s * SR)
        fade[-k:] = np.linspace(1, 0, k) ** 1.5
    sat = lambda v: np.tanh(v * drive) / drive  # noqa: E731
    if gain_db is not None:
        return sat(y * db2lin(gain_db)) * fade[:, None], dict(gain_db=gain_db)
    g, share = 0.0, 0.0
    for _ in range(8):
        out = sat(y * db2lin(g)) * fade[:, None]
        out, share = limiter(out, ceiling_dbtp - 0.3)
        tp, lu = true_peak_db(out), integrated_lufs(out)
        if abs(lu - target_lufs) < 0.1 and tp <= ceiling_dbtp:
            break
        g += target_lufs - lu
    return out, dict(gain_db=round(g, 2), lufs=round(lu, 2), true_peak_dbtp=round(tp, 2),
                     limiter_active_share=round(share, 4))


# ---------------------------------------------------------------- the low end (for drops and kicks)
def low_band_db(x, cutoff=150.0, hop=0.01):
    """Level of everything under `cutoff` Hz (kick and bass), every `hop` seconds, in dB."""
    lo = spectral(x.mean(1)[:, None], lowpass(cutoff, 4))[:, 0]
    h = int(hop * SR)
    k = len(lo) // h
    return 10 * np.log10((lo[:k * h] ** 2).reshape(k, h).mean(1) + 1e-12)


def kick_onsets(level_db, hop=0.01, jump_db=8.0, floor_db=-40.0):
    """Moments where the low end jumps by `jump_db` in one hop and lands above `floor_db`."""
    d = np.diff(level_db, prepend=level_db[0])
    return [i * hop for i in range(3, len(d) - 4)
            if d[i] > jump_db and level_db[i + 1] > floor_db and d[i] == d[i - 3:i + 4].max()]


def fit_grid(onsets, bpm):
    """Phase of a beat grid at `bpm` that best fits the onsets: beat k sits at phase + k * 60 / bpm.
    Fits the 8th-note grid first (so off-beat bass notes do not drag it), then picks whichever of the two
    8th positions holds more of the onsets as the beat."""
    per = 60.0 / bpm
    ts = np.asarray(onsets)
    h = per / 2
    ph8 = float((np.angle(np.mean(np.exp(2j * np.pi * ts / h))) * h / (2 * np.pi)) % h)
    on_a = np.sum(np.abs(((ts - ph8) / per + 0.5) % 1 - 0.5) * per < 0.03)
    on_b = np.sum(np.abs(((ts - ph8 - h) / per + 0.5) % 1 - 0.5) * per < 0.03)
    return ph8 if on_a >= on_b else ph8 + h


def measure_anchor(bus, t, kind, half_window=0.15):
    """Where an effect's anchor really is in a rendered bus, searched within +-half_window of time t.
    Returns (measured time, level at t minus the window's peak level in dB) for 'peak' cues; a broad swell
    whose envelope at t is within 1 dB of its top counts as on time."""
    a, b = max(0, int((t - half_window) * SR)), min(len(bus), int((t + half_window) * SR))
    m = np.abs(spectral(bus[a:b], highpass(40.0))).mean(1)     # same low cut as anchor_index
    if kind == "peak":
        k = max(1, int(0.010 * SR))
        e = 20 * np.log10(np.convolve(m, np.ones(k) / k, "same") + 1e-9)
        i = int(np.argmax(e))
        return (a + i) / SR, float(e[min(len(e) - 1, int((t - a / SR) * SR))] - e[i])
    e = np.convolve(m, np.ones(48) / 48, "same")
    lo = max(0, int((t - a / SR - 0.05) * SR))           # search from 50 ms before the planned onset
    seg = e[lo:]
    return (a + lo + int(np.argmax(seg >= 0.1 * seg.max()))) / SR, 0.0


# ---------------------------------------------------------------- loops (the end wraps to the start)
def place_loop(bus, clip, t, gain_db=0.0, anchor="onset"):
    """Like place(), for a loop: a tail that runs past the end wraps round to the start (mono, centred)."""
    a = clip.mean(1)
    s = int(round(t * SR)) - (anchor_index(clip, anchor) if anchor else 0)
    idx = (s + np.arange(len(a))) % len(bus)
    np.add.at(bus, (idx, slice(None)), (a * db2lin(gain_db))[:, None])


def convolve_loop(x, ir):
    """Circular convolution: the room's tail also wraps, so the loop point has no gap and no jump."""
    pad = np.zeros_like(x)
    pad[:min(len(ir), len(x))] = ir[:len(x)]
    return np.stack([np.fft.irfft(np.fft.rfft(x[:, c]) * np.fft.rfft(pad[:, c]), len(x)) for c in range(2)], 1)


# ---------------------------------------------------------------- voice: ducking and how far it sits over the bed
def duck_gain(voice, depth_db=-18.0, attack=0.15, release=0.4, threshold_db=-40.0, lead=0.05):
    """Per-sample gain for the music: down by depth_db while the voice speaks. It starts `lead` s before the
    first word, falls over `attack` s and recovers over `release` s after the voice stops."""
    h = int(0.01 * SR)
    k = len(voice) // h
    lev = 10 * np.log10((voice[:k * h] ** 2).mean(1).reshape(k, h).mean(1) + 1e-12)
    on = np.convolve((lev > threshold_db).astype(float), np.ones(25), "same") > 0   # bridge gaps between words
    sh = int(lead / 0.01)
    on = np.r_[on[sh:], np.zeros(sh, bool)]
    target = np.where(on, depth_db, 0.0)
    out, cur = np.empty(k), 0.0
    for i, v in enumerate(target):                    # straight lines in dB: attack down, release up
        if v < cur:
            cur = max(v, cur - abs(depth_db) * 0.01 / attack)
        else:
            cur = min(v, cur + abs(depth_db) * 0.01 / release)
        out[i] = cur
    g = np.zeros(len(voice))
    g[:k * h] = np.repeat(out, h)
    return db2lin(g)


def voice_margin(voice, bed):
    """How far the voice sits over everything else while it speaks, K-weighted, 50 ms frames.
    Returns (quietest 10 % of frames, median) in dB. Gate: the first number at least +8 dB."""
    kv, kb = spectral(voice, k_weight_gain), spectral(bed, k_weight_gain)
    h = int(0.05 * SR)
    k = len(voice) // h
    lv = 10 * np.log10((kv[:k * h] ** 2).mean(1).reshape(k, h).mean(1) + 1e-12)
    lb = 10 * np.log10((kb[:k * h] ** 2).mean(1).reshape(k, h).mean(1) + 1e-12)
    speaking = lv > lv.max() - 25
    d = lv[speaking] - lb[speaking]
    return float(np.percentile(d, 10)), float(np.median(d))
