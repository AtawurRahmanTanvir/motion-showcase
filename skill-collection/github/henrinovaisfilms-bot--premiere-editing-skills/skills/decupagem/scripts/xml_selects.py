"""Timeline de selects (FCP7 XML) para o Premiere, apontando para os brutos originais.

Uso: xml_selects.py <projeto> [categoria|cronologica]   (padrão: categoria)
- ordem "categoria": blocos na ordem de projeto.json "categorias", com marcador em cada bloco;
  dentro do bloco, nota maior primeiro e depois ordem de gravação.
- clipes de alta taxa (ex.: 120fps numa timeline 29,97) entram já em slow conformado (25%), sem áudio.
- nome de cada clipe na timeline: "C2093 · plateia · ★4 · slow".
Saída: decupagem/selects.xml
"""
import os, sys

sys.path.insert(0, os.path.dirname(__file__))
from comum import Seq, config, inventario, ler_csv, pasta

CATEGORIAS = ["logo/abertura", "chegada", "ambiente", "palestra", "plateia", "momento especial", "detalhes", "bastidores", "outros"]


def main(projeto, ordem="categoria"):
    C = config(projeto)
    inv = inventario(projeto)
    cls = {r["clipe"]: r for r in ler_csv(pasta(projeto, "classificacao.csv"))}
    cats = C.get("categorias", CATEGORIAS)
    sel = [s for s in ler_csv(pasta(projeto, "selects.csv"))
           if s["clipe"] not in C["excluir"] and not cls.get(s["clipe"], {}).get("excluir", "").strip()]
    for s in sel:
        k = cls.get(s["clipe"], {})
        s["categoria"] = k.get("categoria") or "outros"
        s["nota"] = int(k.get("nota") or 0)
    pos = lambda c: cats.index(c) if c in cats else len(cats)
    if ordem == "cronologica":
        sel.sort(key=lambda s: (inv[s["clipe"]].get("criado", ""), s["clipe"], float(s["ini"])))
    else:
        sel.sort(key=lambda s: (pos(s["categoria"]), -s["nota"], s["clipe"], float(s["ini"])))
    seq = Seq(f"Selects - {os.path.basename(projeto)}", C["largura"], C["altura"], C["fps"])
    t, bloco = 0.0, None
    for s in sel:
        c = inv[s["clipe"]]
        if ordem != "cronologica" and s["categoria"] != bloco:
            bloco = s["categoria"]
            seq.marker(t, bloco.upper())
        vel = 100.0
        if s["slow"] == "sim":
            vel = 100 * seq.fps / float(c["fps"])
        dur_tl = (float(s["fim"]) - float(s["ini"])) * 100 / vel
        nome = " · ".join(x for x in [s["clipe"], s["categoria"], f"★{s['nota']}" if s["nota"] else "",
                                      f"slow {vel:.0f}%" if vel != 100 else ""] if x)
        nota = " | ".join(x for x in [cls.get(s["clipe"], {}).get("descricao", ""), f"score {s['score']}",
                                      f"câmera {s['camera']}", s.get("origem", "")] if x)
        seq.clip(c, C, t, t + dur_tl, float(s["ini"]), vel=vel, nota=nota, nome=nome)
        t = seq.fr(t + dur_tl) / seq.fps
    fn = seq.gravar(pasta(projeto, "selects.xml"))
    print(fn, f"{len(sel)} selects, {t / 60:.1f} min, {C['largura']}x{C['altura']} @ {C['fps']}")


if __name__ == "__main__":
    main(os.path.abspath(sys.argv[1]), sys.argv[2] if len(sys.argv) > 2 else "categoria")
