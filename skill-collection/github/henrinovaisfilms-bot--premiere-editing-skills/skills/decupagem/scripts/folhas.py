"""Folhas de contato pequenas (≤512px) para o Claude classificar sem gastar cota.

Uso: folhas.py <projeto> clipes            1 quadro por clipe (o mais nítido dos selects), 12 por folha
     folhas.py <projeto> novos             idem, só clipes que ainda não estão em classificacao.csv (cartão novo)
     folhas.py <projeto> selects [cat]     1 quadro por select (opcional: só uma categoria)
     folhas.py <projeto> tira <clipe> [n]  n quadros espalhados pelo clipe (checar quem aparece, rotação)
Saída: decupagem/folhas/*.jpg (os caminhos são impressos).
"""
import json, os, sys

import cv2
import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from comum import config, inventario, ler_csv, pasta

TW, TH, COLS, ROWS = 128, 165, 4, 3


def quadro(projeto, clipe, t, girar):
    cap = cv2.VideoCapture(pasta(projeto, "proxies", clipe + ".mp4"))
    cap.set(cv2.CAP_PROP_POS_MSEC, t * 1000)
    ok, f = cap.read()
    cap.release()
    if not ok:
        return np.zeros((TH, TW, 3), np.uint8)
    g = round(float(girar.get(clipe, 0))) % 360  # graus do Premiere (+ = horário)
    if g == 90:
        f = cv2.rotate(f, cv2.ROTATE_90_CLOCKWISE)
    elif g == 270:
        f = cv2.rotate(f, cv2.ROTATE_90_COUNTERCLOCKWISE)
    elif g == 180:
        f = cv2.rotate(f, cv2.ROTATE_180)
    h, w = f.shape[:2]
    e = min(TW / w, (TH - 14) / h)
    f = cv2.resize(f, (max(1, round(w * e)), max(1, round(h * e))), interpolation=cv2.INTER_AREA)
    tile = np.zeros((TH, TW, 3), np.uint8)
    y, x = (TH - 14 - f.shape[0]) // 2, (TW - f.shape[1]) // 2
    tile[y:y + f.shape[0], x:x + f.shape[1]] = f
    return tile


def rotulo(tile, txt):
    cv2.putText(tile, txt[:22], (2, TH - 3), cv2.FONT_HERSHEY_SIMPLEX, 0.33, (255, 255, 255), 1, cv2.LINE_AA)
    return tile


def folhas(projeto, itens, prefixo):
    C = config(projeto)
    out, por = [], COLS * ROWS
    for k in range(0, len(itens), por):
        tiles = [rotulo(quadro(projeto, c, t, C["girar"]), lab) for c, t, lab in itens[k:k + por]]
        tiles += [np.zeros((TH, TW, 3), np.uint8)] * (por - len(tiles))
        img = np.vstack([np.hstack(tiles[r * COLS:(r + 1) * COLS]) for r in range(ROWS)])
        fn = pasta(projeto, "folhas", f"{prefixo}_{k // por:02d}.jpg")
        cv2.imwrite(fn, img, [cv2.IMWRITE_JPEG_QUALITY, 80])
        out.append(fn)
    print("\n".join(out))


if __name__ == "__main__":
    projeto, modo = os.path.abspath(sys.argv[1]), sys.argv[2]
    inv = inventario(projeto)
    sel = ler_csv(pasta(projeto, "selects.csv"))
    if modo in ("clipes", "novos"):
        ja = {r["clipe"] for r in ler_csv(pasta(projeto, "classificacao.csv"))} if modo == "novos" else set()
        inv = {c: r for c, r in inv.items() if c not in ja}
        melhor = {}
        for s in sel:
            if s["clipe"] not in melhor or float(s["score"]) > melhor[s["clipe"]][1]:
                melhor[s["clipe"]] = (float(s["melhor_t"]), float(s["score"]))
        itens = [(c, melhor.get(c, (float(inv[c]["duracao_s"]) / 2, 0))[0],
                  f"{c}{' *' if c not in melhor else ''}{' 120' if float(inv[c]['fps']) >= 50 else ''}") for c in inv
                 if os.path.exists(pasta(projeto, "proxies", c + ".mp4"))]
        folhas(projeto, itens, modo)
    elif modo == "selects":
        cats = {r["clipe"]: r.get("categoria", "") for r in ler_csv(pasta(projeto, "classificacao.csv"))}
        cat = sys.argv[3] if len(sys.argv) > 3 else None
        itens = [(s["clipe"], float(s["melhor_t"]), f"{s['clipe']}@{float(s['ini']):.0f}s") for s in sel
                 if cat is None or cats.get(s["clipe"]) == cat]
        folhas(projeto, itens, f"selects_{cat or 'todos'}")
    elif modo == "tira":
        c = sys.argv[3]
        n = int(sys.argv[4]) if len(sys.argv) > 4 else 12
        d = float(inv[c]["duracao_s"])
        folhas(projeto, [(c, d * (i + 0.5) / n, f"{c}@{d * (i + 0.5) / n:.1f}s") for i in range(n)], f"tira_{c}")
