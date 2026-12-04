#!/usr/bin/env python3
"""
Synthesize the small library of meme-video sound effects with numpy (no downloads, no licences).

  python3 sfx.py list
  python3 sfx.py gen --names boom,click,whoosh --outdir /some/dir      -> /some/dir/boom.wav ...

Add your own: write a function returning a float numpy array (mono, SR=44100) and register it in SOUNDS.
Real recorded SFX sound better — if you have files, pass them yourself with ctx.voice.add(file, t).
"""
import argparse, os, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(7)

def t_(d): return np.linspace(0, d, int(SR * d), endpoint=False)
def env(n, attack=0.005, decay=6.0):
    t = np.arange(n) / SR; a = np.minimum(1, t / max(attack, 1e-4)); return a * np.exp(-decay * t)
def lp(x, k):  # one-pole low-pass, k in (0,1): smaller = darker
    y = np.zeros_like(x); s = 0.0
    for i, v in enumerate(x): s += k * (v - s); y[i] = s
    return y
def norm(x, peak=0.9): m = np.max(np.abs(x)) or 1; return x / m * peak

def click():
    t = t_(0.09); x = np.sin(2*np.pi*1900*t) * env(len(t), 0.001, 70) + rng.normal(0, .25, len(t)) * env(len(t), 0.001, 120)
    return norm(x, .8)
def tick():
    t = t_(0.05); return norm(np.sin(2*np.pi*1200*t) * env(len(t), 0.0005, 90), .6)
def pop():
    t = t_(0.14); f = 700 - 4200 * t; x = np.sin(2*np.pi*np.cumsum(np.maximum(f, 120))/SR) * env(len(t), 0.001, 28); return norm(x, .85)
def whoosh():
    t = t_(0.7); n = rng.normal(0, 1, len(t)); x = np.zeros_like(n); chunk = 512
    for i in range(0, len(n), chunk):
        k = 0.03 + 0.55 * np.sin(np.pi * min(1, (i / len(n)))) ** 2
        x[i:i+chunk] = lp(n[i:i+chunk], k)
    return norm(x * np.sin(np.pi * t / 0.7) ** 1.5, .8)
def boom():
    t = t_(1.8); f = 95 * np.exp(-1.6 * t) + 28; x = np.sin(2*np.pi*np.cumsum(f)/SR) * env(len(t), 0.002, 2.3)
    n = lp(rng.normal(0, 1, len(t)), 0.08) * env(len(t), 0.001, 3.2) * 1.2; return norm(np.tanh(1.8 * (x + n)), .95)
def gunshot():
    t = t_(0.9); n = rng.normal(0, 1, len(t)) * env(len(t), 0.0005, 18); body = lp(rng.normal(0, 1, len(t)), 0.15) * env(len(t), 0.001, 5)
    thump = np.sin(2*np.pi*np.cumsum(140*np.exp(-9*t)+40)/SR) * env(len(t), 0.001, 7)
    echo = np.roll(lp(rng.normal(0, 1, len(t)), 0.05) * env(len(t), 0.001, 4), int(0.09*SR)) * 0.25
    return norm(np.tanh(1.5 * (n * .8 + body * .8 + thump * 1.2 + echo)), .95)
def ding():
    t = t_(1.2); x = (np.sin(2*np.pi*1318*t) + .4*np.sin(2*np.pi*2637*t) + .2*np.sin(2*np.pi*3951*t)) * env(len(t), 0.002, 3.5); return norm(x, .7)
def sting():  # comic "dun-dun" low stinger
    out = np.zeros(int(SR * 1.2))
    for start, f in ((0.0, 196), (0.32, 147)):
        t = t_(0.8); x = (np.sign(np.sin(2*np.pi*f*t)) * .35 + np.sin(2*np.pi*f*t)) * env(len(t), 0.004, 3.2); i = int(start * SR); out[i:i+len(x)] += x
    return norm(out, .8)
def thud():
    t = t_(0.4); x = np.sin(2*np.pi*np.cumsum(90*np.exp(-12*t)+45)/SR) * env(len(t), 0.001, 12) + lp(rng.normal(0,1,len(t)), 0.1) * env(len(t), 0.001, 30) * .6; return norm(x, .9)
def buzzer():
    t = t_(0.55); x = np.sign(np.sin(2*np.pi*110*t)) * .5 + np.sign(np.sin(2*np.pi*117*t)) * .5; return norm(x * np.minimum(1, (0.55 - t) * 20), .55)
def tada():
    out = np.zeros(int(SR * 1.4))
    for start, f in ((0.0, 523), (0.13, 659), (0.26, 784), (0.42, 1047)):
        t = t_(0.9); x = (np.sin(2*np.pi*f*t) + .5*np.sin(2*np.pi*2*f*t)) * env(len(t), 0.003, 3.0); i = int(start * SR); out[i:i+len(x)] += x
    return norm(out, .7)

def rimshot():  # ba-dum-tss
    out = np.zeros(int(SR * 1.3))
    def hit(start, kind):
        d = 0.25 if kind != 'crash' else 0.8; t = t_(d); i = int(start * SR)
        if kind == 'kick': x = np.sin(2*np.pi*np.cumsum(140*np.exp(-18*t)+50)/SR) * env(len(t), 0.001, 14)
        elif kind == 'snare': x = lp(rng.normal(0,1,len(t)), 0.6) * env(len(t), 0.001, 22) * .8 + np.sin(2*np.pi*190*t) * env(len(t), 0.001, 25) * .4
        else: n = rng.normal(0,1,len(t)); x = (n - lp(n, 0.25)) * env(len(t), 0.001, 4.5) * .7
        out[i:i+len(x)] += x
    hit(0.0, 'kick'); hit(0.2, 'snare'); hit(0.42, 'crash')
    return norm(out, .85)

SOUNDS = dict(rimshot=rimshot, click=click, tick=tick, pop=pop, whoosh=whoosh, boom=boom, gunshot=gunshot, ding=ding, sting=sting, thud=thud, buzzer=buzzer, tada=tada)

def write_wav(path, x):
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); sub = ap.add_subparsers(dest='cmd', required=True)
    sub.add_parser('list'); g = sub.add_parser('gen'); g.add_argument('--names', required=True); g.add_argument('--outdir', required=True)
    a = ap.parse_args()
    if a.cmd == 'list': print(' '.join(SOUNDS))
    else:
        os.makedirs(a.outdir, exist_ok=True)
        for n in a.names.split(','):
            if n not in SOUNDS: raise SystemExit(f'unknown sfx "{n}". Available: {" ".join(SOUNDS)}')
            write_wav(os.path.join(a.outdir, n + '.wav'), SOUNDS[n]()); print('sfx', n)
