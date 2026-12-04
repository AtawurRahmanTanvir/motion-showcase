"""Inventário dos brutos → decupagem/inventario.csv (+ corrompidos.txt).

Uso: inventario.py <projeto>                 (lê as pastas "brutos" do projeto.json)
     inventario.py --json <arquivo>          (um arquivo só, imprime JSON; usado pelo /aftermovie)
"""
import hashlib, json, os, re, sys
from collections import Counter

import av

sys.path.insert(0, os.path.dirname(__file__))
from comum import VIDEO_EXT, config, gravar_csv, pasta, rotacao_flag


def probe(p, clipe=None):
    c = av.open(p)
    v = c.streams.video[0]
    a = c.streams.audio[0] if c.streams.audio else None
    tc = None
    for s in c.streams:
        tc = tc or s.metadata.get("timecode")
    tc = tc or c.metadata.get("timecode")
    dur = c.duration / 1e6 if c.duration else float(v.duration * v.time_base)
    r = dict(clipe=clipe or os.path.splitext(os.path.basename(p))[0], caminho=os.path.realpath(p), duracao_s=round(dur, 3),
             largura=v.codec_context.width, altura=v.codec_context.height, fps=round(float(v.average_rate), 3),
             rotacao=rotacao_flag(p), codec=v.codec_context.name,
             pix_fmt=v.codec_context.format.name if v.codec_context.format else "",
             audio=f"{a.codec_context.name} {a.rate}Hz" if a else "sem audio", canais=a.channels if a else 0,
             timecode=tc or "", criado=c.metadata.get("creation_time", ""),
             tamanho_mb=round(os.path.getsize(p) / 1e6, 1))
    c.close()
    return r


def main(projeto):
    C = config(projeto)
    arquivos = []
    for b in C["brutos"]:
        b = b if os.path.isabs(b) else os.path.join(projeto, b)
        for raiz, _, fs in os.walk(b):
            arquivos += [os.path.join(raiz, f) for f in fs if f.lower().endswith(VIDEO_EXT) and not f.startswith("._")]
    rows, ruins, nomes = [], [], Counter()
    for p in sorted(set(map(os.path.realpath, arquivos))):
        stat = os.stat(p)
        identity = f"{p}:{stat.st_size}:{stat.st_mtime_ns}"
        base = re.sub(r"[^\w-]", "_", os.path.splitext(os.path.basename(p))[0])[:60]
        clipe = base + "_" + hashlib.sha256(identity.encode()).hexdigest()[:12]
        try:
            rows.append(probe(p, clipe))
        except Exception as e:
            ruins.append(f"{p}\t{e}")
    gravar_csv(pasta(projeto, "inventario.csv"), rows)
    open(pasta(projeto, "corrompidos.txt"), "w").write("\n".join(ruins))
    print(len(rows), "clipes;", round(sum(r["duracao_s"] for r in rows) / 60, 1), "min;", len(ruins), "corrompidos")
    print("formatos:", dict(Counter(f"{r['largura']}x{r['altura']}@{r['fps']}" for r in rows)))
    print("rotação:", dict(Counter(r["rotacao"] for r in rows)))
    print("fps:", dict(Counter(r["fps"] for r in rows)))


if __name__ == "__main__":
    if sys.argv[1] == "--json":
        print(json.dumps(probe(sys.argv[2])))
    else:
        main(os.path.abspath(sys.argv[1]))
