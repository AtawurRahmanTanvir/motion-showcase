"""Análise local dos proxies (sem cota): uma amostra a cada 0,25s de tempo real.

  nitidez   variância do Laplaciano (640px, cinza) — foco
  cam       movimento global da câmera (mediana do optical flow, px/s em 320px)
  gx, gy    componentes do movimento global (gy forte + perda de foco = "câmera baixando")
  jitter    mudança brusca do movimento global entre amostras — tremor
  mov       movimento médio da cena (vida)
  luma      brilho médio; clip_hi / clip_lo = % estourado / esmagado
  rostos    rostos detectados (Haar frontal + perfil; aproximado)
Saída: decupagem/analise/amostras.csv, resumo.csv e cenas.json (cortes de câmera dentro de cada arquivo).
Uso: analise.py <projeto> [processos=6]
"""
import json, os, subprocess, sys
from multiprocessing import Pool

import cv2
import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from comum import ffmpeg, gravar_csv, inventario, pasta

STEP = 0.25
HAAR = cv2.data.haarcascades


def cenas(path):
    from scenedetect import ContentDetector, detect
    try:
        return [round(s[0].get_seconds(), 3) for s in detect(path, ContentDetector(threshold=27), show_progress=False)[1:]]
    except Exception:
        return []


def nivel_audio(path):
    out = subprocess.run([ffmpeg(), "-hide_banner", "-i", path, "-af", "volumedetect", "-vn", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    g = lambda k: next((float(l.split(":")[1].split()[0]) for l in out.splitlines() if k in l), float("nan"))
    return g("mean_volume"), g("max_volume")


def analisa(args):
    clipe, proxy, cache = args
    if os.path.exists(cache):
        return json.load(open(cache))
    cap = cv2.VideoCapture(proxy)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    every = max(1, round(fps * STEP))
    front = cv2.CascadeClassifier(HAAR + "haarcascade_frontalface_default.xml")
    prof = cv2.CascadeClassifier(HAAR + "haarcascade_profileface.xml")
    rows, want_next, cur, i = [], False, None, 0
    while cap.grab():
        if i % every == 0 or want_next:
            _, frame = cap.retrieve()
            h, w = frame.shape[:2]
            esc = 640 / max(h, w)
            g = cv2.cvtColor(cv2.resize(frame, (round(w * esc), round(h * esc)), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
            small = cv2.resize(g, (g.shape[1] // 2, g.shape[0] // 2), interpolation=cv2.INTER_AREA)
            if want_next:
                flow = cv2.calcOpticalFlowFarneback(cur["small"], small, None, 0.5, 3, 15, 3, 5, 1.2, 0)
                gx, gy = np.median(flow[..., 0]), np.median(flow[..., 1])
                cur["row"].update(mov=float(np.linalg.norm(flow, axis=2).mean() * fps),
                                  cam=float(np.hypot(gx, gy) * fps), gx=float(gx * fps), gy=float(gy * fps))
                want_next = False
            if i % every == 0:
                eq = cv2.equalizeHist(g)  # log é lavado: equaliza antes de procurar rostos
                f = list(front.detectMultiScale(eq, 1.15, 5, minSize=(24, 24))) + list(prof.detectMultiScale(eq, 1.15, 5, minSize=(24, 24)))
                row = dict(clipe=clipe, t=round(i / fps, 3), nitidez=float(cv2.Laplacian(g, cv2.CV_64F).var()),
                           luma=float(g.mean()), clip_hi=float((g > 245).mean() * 100), clip_lo=float((g < 12).mean() * 100),
                           rostos=len(f), rosto_area=float(max([a * b for (_, _, a, b) in f] or [0]) / g.size * 100),
                           mov=0.0, cam=0.0, gx=0.0, gy=0.0)
                rows.append(row)
                cur, want_next = dict(small=small, row=row), True
        i += 1
    cap.release()
    gx = np.array([r["gx"] for r in rows] or [0]); gy = np.array([r["gy"] for r in rows] or [0])
    for r, j in zip(rows, np.hypot(np.diff(gx, prepend=gx[:1]), np.diff(gy, prepend=gy[:1]))):
        r["jitter"] = float(j)
    res = dict(clipe=clipe, fps=fps, amostras=rows, cenas=cenas(proxy), audio=nivel_audio(proxy))
    json.dump(res, open(cache, "w"))
    return res


def score(rows, ref):
    """0-100 por amostra; ref = percentis globais (log) de nitidez."""
    lo, hi = ref
    for r in rows:
        sharp = np.clip((np.log1p(r["nitidez"]) - lo) / max(hi - lo, 1e-9), 0, 1)
        expo = 1 - min(1, abs(r["luma"] - 110) / 90) - min(0.5, (r["clip_hi"] + r["clip_lo"]) / 20)
        shake = np.clip(r["jitter"] / 400, 0, 1)
        life = np.clip(r["mov"] / 150, 0, 1) * (1 - shake)
        face = min(1, r["rostos"] / 3) * 0.6 + min(1, r["rosto_area"] / 4) * 0.4
        s = 100 * (0.35 * sharp + 0.15 * max(0, expo) + 0.25 * face + 0.10 * life + 0.15 * (1 - shake))
        r["sharp_rel"] = round(float(sharp), 3)
        r["score"] = round(float(s * (0.4 if shake > 0.7 or sharp < 0.15 or expo < 0.2 else 1)), 1)


if __name__ == "__main__":
    projeto = os.path.abspath(sys.argv[1])
    procs = int(sys.argv[2]) if len(sys.argv) > 2 else 6
    inv = inventario(projeto)
    tarefas = [(c, pasta(projeto, "proxies", c + ".mp4"), pasta(projeto, "analise", "cache", c + ".json"))
               for c in inv if os.path.exists(pasta(projeto, "proxies", c + ".mp4"))]
    with Pool(procs) as pool:
        res = pool.map(analisa, tarefas)
    todas = [r for x in res for r in x["amostras"]]
    if not todas:
        raise SystemExit("Nenhuma amostra disponível: verifique o inventário e os proxies.")
    ls = np.log1p([r["nitidez"] for r in todas])
    ref = (float(np.percentile(ls, 5)), float(np.percentile(ls, 95)))
    resumo = []
    for x in res:
        score(x["amostras"], ref)
        sc = [r["score"] for r in x["amostras"]] or [0]
        resumo.append(dict(clipe=x["clipe"], fps=round(x["fps"], 3), amostras=len(x["amostras"]),
                           score_med=round(float(np.mean(sc)), 1), score_max=round(float(np.max(sc)), 1),
                           jitter_med=round(float(np.median([r["jitter"] for r in x["amostras"]] or [0])), 1),
                           rostos_med=round(float(np.mean([r["rostos"] for r in x["amostras"]] or [0])), 2),
                           audio_mean_db=x["audio"][0], audio_peak_db=x["audio"][1], cenas=len(x["cenas"])))
    gravar_csv(pasta(projeto, "analise", "amostras.csv"), todas)
    gravar_csv(pasta(projeto, "analise", "resumo.csv"), resumo)
    json.dump({x["clipe"]: x["cenas"] for x in res}, open(pasta(projeto, "analise", "cenas.json"), "w"))
    json.dump(dict(nitidez_log_p5=ref[0], nitidez_log_p95=ref[1]), open(pasta(projeto, "analise", "ref.json"), "w"))
    print(len(res), "clipes,", len(todas), "amostras")
