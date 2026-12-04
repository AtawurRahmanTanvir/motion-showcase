"""Decupagem: corta cabeça/cauda e tudo que está tremido, desfocado, escuro/estourado ou em movimento
brusco (câmera baixando, chicotada), e quebra o que sobra em selects → decupagem/selects.csv.

Uso: decupa.py <projeto>
Limiares ajustáveis em projeto.json → "limiares" (valores padrão em PADRAO).
"""
import json, os, sys
from collections import defaultdict

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from comum import config, gravar_csv, inventario, ler_csv, pasta

PADRAO = dict(
    cabeca_s=0.5, cauda_s=0.75,      # sempre fora: apertar o REC / baixar a câmera
    jitter_max=250,                  # tremor (px/s em 320px)
    cam_max=600, gy_max=400,         # movimento brusco / câmera subindo ou baixando
    foco_rel_min=0.15,               # nitidez relativa ao material todo (0-1)
    foco_clipe_min=0.12,             # fração do p90 do próprio clipe (só quedas drásticas: close com fundo desfocado tem nitidez baixa e está em foco)
    luma_min=28, luma_max=232, estourado_max=25,
    min_select_s=1.5, min_select_slow_s=1.0,
    longo_s=20, janela_longo_s=8,    # takes longos: guarda só as melhores janelas
)
STEP = 0.25


def motivo(r, L, p90):
    if r["jitter"] > L["jitter_max"]:
        return "tremido"
    if r["cam"] > L["cam_max"] or abs(r["gy"]) > L["gy_max"]:
        return "movimento brusco"
    if r["sharp_rel"] < L["foco_rel_min"] or r["nitidez"] < L["foco_clipe_min"] * p90:
        return "desfocado"
    if r["luma"] < L["luma_min"]:
        return "escuro"
    if r["luma"] > L["luma_max"] or r["clip_hi"] > L["estourado_max"]:
        return "estourado"
    return ""


def segmentos(rs, bons, cortes, dur, L, slow):
    """Sequências de amostras boas (tolera 1 amostra ruim isolada), quebradas nos cortes de cena."""
    n = len(rs)
    ok = bons[:]
    for i in range(1, n - 1):
        if not ok[i] and ok[i - 1] and ok[i + 1]:
            ok[i] = True
    segs, ini = [], None
    for i in range(n + 1):
        corte = i < n and ini is not None and any(rs[i - 1]["t"] < c <= rs[i]["t"] for c in cortes)
        if i < n and ok[i] and not corte:
            ini = i if ini is None else ini
            continue
        if ini is not None:
            segs.append((ini, i - 1))
        ini = i if (i < n and ok[i]) else None
    out = []
    minimo = L["min_select_slow_s"] if slow else L["min_select_s"]
    for a, b in segs:
        t0, t1 = rs[a]["t"], min(dur - L["cauda_s"], rs[b]["t"] + STEP)
        t0 = max(t0, L["cabeca_s"])
        if t1 - t0 >= minimo:
            out.append((t0, t1))
    return out


def melhores_janelas(rs, t0, t1, L):
    """Take longo → janelas de janela_longo_s; fica a metade com melhor score (em ordem cronológica)."""
    w = L["janela_longo_s"]
    jan = []
    t = t0
    while t + w * 0.5 <= t1:
        a, b = t, min(t + w, t1)
        sc = [r["score"] for r in rs if a <= r["t"] < b]
        jan.append((a, b, float(np.mean(sc)) if sc else 0))
        t += w
    corte = sorted(x[2] for x in jan)[len(jan) // 2] if len(jan) > 1 else 0
    return [(a, b) for a, b, s in jan if s >= corte]


def main(projeto):
    C = config(projeto)
    L = {**PADRAO, **C.get("limiares", {})}
    inv = inventario(projeto)
    cenas = json.load(open(pasta(projeto, "analise", "cenas.json")))
    excl = dict(C.get("excluir", {}))
    for r in ler_csv(pasta(projeto, "classificacao.csv")):
        if r.get("excluir", "").strip():
            excl[r["clipe"]] = r["excluir"]
    por = defaultdict(list)
    for r in ler_csv(pasta(projeto, "analise", "amostras.csv")):
        por[r["clipe"]].append({k: (v if k == "clipe" else float(v)) for k, v in r.items()})
    selects, cortado = [], defaultdict(float)
    for clipe, rs in sorted(por.items()):
        if clipe in excl:
            continue
        c = inv[clipe]
        dur, fps = float(c["duracao_s"]), float(c["fps"])
        slow = fps >= 50 and fps >= 1.9 * float(C["fps"])
        p90 = float(np.percentile([r["nitidez"] for r in rs], 90))
        mot = [motivo(r, L, p90) for r in rs]
        for m in mot:
            cortado[m or "bom"] += STEP
        for t0, t1 in segmentos(rs, [not m for m in mot], cenas.get(clipe, []), dur, L, slow):
            partes = melhores_janelas(rs, t0, t1, L) if t1 - t0 > L["longo_s"] else [(t0, t1)]
            for a, b in partes:
                w = [r for r in rs if a <= r["t"] < b]
                cam = float(np.mean([r["cam"] for r in w]))
                selects.append(dict(
                    id=f"{clipe}_{a:06.2f}", clipe=clipe, ini=round(a, 2), fim=round(b, 2), dur=round(b - a, 2),
                    fps=fps, slow="sim" if slow else "", score=round(float(np.mean([r["score"] for r in w])), 1),
                    rostos=round(float(np.mean([r["rostos"] for r in w])), 1),
                    camera="parada" if cam < 60 else "movimento suave" if cam < 250 else "movimento",
                    jitter=round(float(np.mean([r["jitter"] for r in w])), 1),
                    melhor_t=max(w, key=lambda r: r["sharp_rel"] - r["jitter"] / 800)["t"],
                    origem="melhor janela de take longo" if len(partes) > 1 else ""))
    gravar_csv(pasta(projeto, "selects.csv"), selects)
    bruto = sum(float(inv[c]["duracao_s"]) for c in por if c not in excl)
    total = sum(s["dur"] for s in selects)
    rel = dict(clipes=len(por), excluidos=sorted(excl), bruto_min=round(bruto / 60, 1), selects=len(selects),
               selects_min=round(total / 60, 1), cortado_s={k: round(v) for k, v in sorted(cortado.items(), key=lambda x: -x[1])})
    json.dump(rel, open(pasta(projeto, "analise", "decupagem.json"), "w"), ensure_ascii=False, indent=1)
    print(json.dumps(rel, ensure_ascii=False))


if __name__ == "__main__":
    main(os.path.abspath(sys.argv[1]))
