"""Timeline-molde a partir de um vídeo de referência.

Uso: molde.py <projeto> <referencia.mp4> cortes        detecta as trocas de plano → slots.csv + folhas
     molde.py <projeto> <referencia.mp4> xml           molde.xml: V1 = referência cortada em cada slot,
                                                      A1/A2 = áudio da referência intacto, marcador por slot
     molde.py <projeto> <referencia.mp4> encaixar      igual ao xml + V2 com um take sugerido dos selects
                                                      em cada slot (molde_encaixado.xml) + preview.mp4
Tudo em <projeto>/decupagem/molde/<nome-da-referencia>/.
slots.csv (o Claude completa olhando as folhas): n, ini, fim, dur, tipo, slow, obs, feito
(feito = slot que o usuário já preencheu no Premiere; o encaixe pula esses)
"""
import hashlib, json, math, os, re, subprocess, sys, tempfile
from collections import defaultdict

DEC = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../decupagem/scripts"))
sys.path.insert(0, DEC)
from comum import Seq, config, ffmpeg, gravar_csv, inventario, ler_csv, pasta

MIN_SLOT = 3  # quadros: cortes mais próximos que isso viram um só (flash, glitch)


def pasta_ref(projeto, ref):
    slug = re.sub(r"[^\w-]+", "_", os.path.splitext(os.path.basename(ref))[0])[:60]
    return pasta(projeto, "molde", slug + "_" + hashlib.sha256(os.path.realpath(ref).encode()).hexdigest()[:10])


def probe(ref):
    out = subprocess.run([sys.executable, os.path.join(DEC, "inventario.py"), "--json", ref], capture_output=True, text=True, check=True)
    c = json.loads(out.stdout)
    c["clipe"] = "REF_" + c["clipe"]
    return c


def sem_falsos(ref, bordas, fps, curto=0.4, parecido=0.9):
    """Tira cortes falsos (flash, whip, movimento rápido dentro do mesmo plano): um slot curto cuja imagem
    é a mesma do vizinho é juntado a ele."""
    import cv2
    cap = cv2.VideoCapture(ref)

    def hist(t):
        cap.set(cv2.CAP_PROP_POS_MSEC, t * 1000)
        ok, f = cap.read()
        if not ok:
            return None
        h = cv2.calcHist([cv2.cvtColor(cv2.resize(f, (160, 90)), cv2.COLOR_BGR2HSV)], [0, 1], None, [32, 32], [0, 180, 0, 256])
        return cv2.normalize(h, h).flatten()

    mudou = True
    while mudou:
        mudou = False
        for i in range(1, len(bordas) - 1):
            a, b, c = bordas[i - 1], bordas[i], bordas[i + 1]
            if min(b - a, c - b) >= curto:
                continue
            h1, h2 = hist(max(a, b - 2 / fps)), hist(min(c, b + 2 / fps))
            if h1 is not None and h2 is not None and cv2.compareHist(h1, h2, cv2.HISTCMP_CORREL) > parecido:
                del bordas[i]
                mudou = True
                break
    cap.release()
    return bordas


def cortes(projeto, ref):
    import cv2, numpy as np
    from scenedetect import AdaptiveDetector, ContentDetector, SceneManager, open_video
    v = open_video(ref)
    fps = v.frame_rate
    sm = SceneManager()
    sm.add_detector(AdaptiveDetector(min_scene_len=MIN_SLOT))
    sm.add_detector(ContentDetector(threshold=30, min_scene_len=MIN_SLOT))
    sm.detect_scenes(v, show_progress=False)
    dur = v.duration.get_seconds()
    ts = sorted({round(s.get_seconds(), 3) for s, _ in sm.get_scene_list()[1:]})
    limpo = []
    for t in ts:  # os dois detectores podem marcar o mesmo corte com 1-2 quadros de diferença
        if not limpo or t - limpo[-1] >= MIN_SLOT / fps:
            limpo.append(t)
    bordas = [0.0] + [t for t in limpo if MIN_SLOT / fps <= t <= dur - MIN_SLOT / fps] + [dur]
    bordas = sem_falsos(ref, bordas, fps)
    slots = [dict(n=i + 1, ini=round(a, 3), fim=round(b, 3), dur=round(b - a, 3), tipo="", slow="", obs="", feito="")
             for i, (a, b) in enumerate(zip(bordas, bordas[1:]))]
    d = pasta_ref(projeto, ref)
    antigo = {int(s["n"]): s for s in ler_csv(os.path.join(d, "slots.csv"))}
    if antigo and len(antigo) == len(slots) and all(
        s["n"] in antigo and abs(float(antigo[s["n"]]["ini"]) - s["ini"]) < 0.001
        and abs(float(antigo[s["n"]]["fim"]) - s["fim"]) < 0.001 for s in slots):  # não perde a classificação já feita
        for s in slots:
            s.update({k: antigo[s["n"]].get(k, "") for k in ("tipo", "slow", "obs", "feito")})
    if antigo:
        import shutil
        from datetime import datetime
        shutil.copy2(os.path.join(d, "slots.csv"), os.path.join(d, "slots-" + datetime.now().strftime("%Y%m%d-%H%M%S-%f") + ".bak.csv"))
    gravar_csv(os.path.join(d, "slots.csv"), slots)
    # folhas: quadro do meio de cada slot, 4x3 por folha, ≤512px
    TW, TH, COLS, ROWS = 128, 165, 4, 3
    cap = cv2.VideoCapture(ref)
    tiles = []
    for s in slots:
        cap.set(cv2.CAP_PROP_POS_MSEC, (s["ini"] + s["dur"] / 2) * 1000)
        ok, f = cap.read()
        tile = np.zeros((TH, TW, 3), np.uint8)
        if ok:
            h, w = f.shape[:2]
            e = min(TW / w, (TH - 14) / h)
            f = cv2.resize(f, (round(w * e), round(h * e)), interpolation=cv2.INTER_AREA)
            y, x = (TH - 14 - f.shape[0]) // 2, (TW - f.shape[1]) // 2
            tile[y:y + f.shape[0], x:x + f.shape[1]] = f
        cv2.putText(tile, f"{s['n']:02d} {s['dur']:.2f}s", (2, TH - 3), cv2.FONT_HERSHEY_SIMPLEX, 0.35, (255, 255, 255), 1, cv2.LINE_AA)
        tiles.append(tile)
    cap.release()
    fs = []
    for k in range(0, len(tiles), COLS * ROWS):
        bloco = tiles[k:k + COLS * ROWS] + [np.zeros((TH, TW, 3), np.uint8)] * (COLS * ROWS - len(tiles[k:k + COLS * ROWS]))
        fn = os.path.join(d, f"folha_{k // (COLS * ROWS):02d}.jpg")
        cv2.imwrite(fn, np.vstack([np.hstack(bloco[r * COLS:(r + 1) * COLS]) for r in range(ROWS)]), [cv2.IMWRITE_JPEG_QUALITY, 80])
        fs.append(fn)
    durs = sorted(s["dur"] for s in slots)
    print(f"{len(slots)} slots em {dur:.2f}s (mediana {durs[len(durs) // 2]:.2f}s, min {durs[0]:.2f}s, max {durs[-1]:.2f}s)")
    print("\n".join([os.path.join(d, "slots.csv")] + fs))


def escolhe(projeto, C, slots, fps_tl):
    """Um select por slot: mesma categoria do 'tipo', slow quando o slot é slow, nota/score altos, sem repetir."""
    inv = inventario(projeto)
    cls = {r["clipe"]: r for r in ler_csv(pasta(projeto, "classificacao.csv"))}
    sel = [s for s in ler_csv(pasta(projeto, "selects.csv"))
           if s["clipe"] not in C["excluir"] and not cls.get(s["clipe"], {}).get("excluir", "").strip()]
    usado = defaultdict(list)   # select → trechos de fonte já usados (nunca repete imagem)
    vezes = defaultdict(int)    # clipe → quantas vezes já entrou (espalha o material)
    ultimo, out = None, []
    for sl in slots:
        if sl.get("feito", "").strip().lower() in ("sim", "s", "1", "x"):  # o usuário já preencheu esse slot no Premiere
            out.append(None)
            continue
        dur, quer_slow = float(sl["dur"]), sl.get("slow", "").strip().lower() in ("sim", "s", "1", "x")
        melhor, mv = None, -1e9
        for s in sel:
            k = cls.get(s["clipe"], {})
            if sl.get("tipo") and k.get("categoria") != sl["tipo"]:
                continue
            slow = s["slow"] == "sim"
            if quer_slow and not slow:
                continue
            vel = 100 * fps_tl / float(s["fps"]) if slow and quer_slow else 100.0  # alta taxa em slot normal: tempo real
            precisa = dur * vel / 100
            src = livre(s, precisa, usado[s["id"]])
            if src is None:
                continue
            v = float(s["score"]) + 12 * int(k.get("nota") or 2)
            if sl.get("tipo"):
                v += 150 if k.get("categoria") == sl["tipo"] else 0
            v -= 50 if quer_slow and not slow else 0
            v -= 15 * vezes[s["clipe"]] + (80 if s["clipe"] == ultimo else 0)
            if v > mv:
                mv, melhor = v, (s, vel, precisa, src)
        if not melhor:
            out.append(None)
            continue
        s, vel, precisa, src = melhor
        usado[s["id"]].append((src, src + precisa))
        vezes[s["clipe"]] += 1
        ultimo = s["clipe"]
        out.append(dict(c=inv[s["clipe"]], src=src, vel=vel, sel=s, cat=cls.get(s["clipe"], {}).get("categoria", "")))
    return out


def livre(s, precisa, usados, folga=0.5):
    """Início de fonte dentro do select, o mais perto do quadro mais nítido, sem encostar em trecho já usado."""
    ini, fim, meio = float(s["ini"]), float(s["fim"]), float(s["melhor_t"])
    if fim - ini < precisa:
        return None
    cands = [ini + k * 0.25 for k in range(int((fim - precisa - ini) / 0.25) + 1)]
    cands = [c for c in cands if all(c + precisa + folga <= a or c >= b + folga for a, b in usados)]
    return min(cands, key=lambda c: abs(c + precisa / 2 - meio)) if cands else None


def valida_slots(slots, duracao):
    if not slots:
        raise ValueError("Sem slots: execute cortes antes de gerar XML/shot list")
    ultimo = 0.0
    for n, s in enumerate(slots, 1):
        a, b = float(s["ini"]), float(s["fim"])
        if not all(math.isfinite(x) for x in (a, b)) or a < 0 or b <= a or abs(a - ultimo) > 0.002 or b > duracao + 0.002 or int(s["n"]) != n:
            raise ValueError(f"Slot {n} inválido: revise numeração e continuidade de ini/fim")
        s["dur"] = b - a
        ultimo = b


def xml(projeto, ref, encaixar=False):
    C = config(projeto)
    d = pasta_ref(projeto, ref)
    slots = ler_csv(os.path.join(d, "slots.csv"))
    R = probe(ref)
    valida_slots(slots, float(R["duracao_s"]))
    seq = Seq(f"Molde - {os.path.splitext(os.path.basename(ref))[0]}", C["largura"], C["altura"], C["fps"])
    total = float(slots[-1]["fim"])
    for sl in slots:
        a, b = float(sl["ini"]), float(sl["fim"])
        seq.clip(R, {**C, "enquadrar": "caber"}, a, b, a, audio=False, nome=f"REF {int(sl['n']):02d}")
        seq.marker(a, f"{int(sl['n']):02d}", " · ".join(x for x in [f"{float(sl['dur']):.2f}s", sl.get("tipo", ""),
                                                                    "slow" if sl.get("slow") else "", sl.get("obs", "")] if x))
    seq.audio_continuo(R, 0, total)
    nome = "molde.xml"
    if encaixar:
        esc = escolhe(projeto, C, slots, seq.fps)
        for sl, e in zip(slots, esc):
            if e:
                nm = " · ".join(x for x in [e["c"]["clipe"], e["cat"], f"slow {e['vel']:.0f}%" if e["vel"] != 100 else ""] if x)
                seq.clip(e["c"], C, float(sl["ini"]), float(sl["fim"]), e["src"], vel=e["vel"], trilha=2, audio=False, nome=nm,
                         nota=f"sugestão para o slot {sl['n']} ({sl.get('tipo') or 'livre'})")
        nome = "molde_encaixado.xml"
        gravar_csv(os.path.join(d, "encaixe.csv"), [dict(slot=sl["n"], dur=sl["dur"], tipo=sl.get("tipo", ""),
                   clipe=e["c"]["clipe"] if e else "", src=round(e["src"], 2) if e else "", vel=round(e["vel"], 1) if e else "")
                   for sl, e in zip(slots, esc)])
        preview(projeto, C, slots, esc, ref, os.path.join(d, "preview_encaixe.mp4"))
    fn = seq.gravar(os.path.join(d, nome))
    print(fn, f"{len(slots)} slots, {total:.2f}s, {C['largura']}x{C['altura']} @ {C['fps']}")


def preview(projeto, C, slots, esc, ref, out):
    """Preview leve (lado menor 540) a partir dos proxies, com o áudio da referência."""
    FF = ffmpeg()
    W, H = C["largura"], C["altura"]
    pw, ph = (540, round(540 * H / W / 2) * 2) if W <= H else (round(540 * W / H / 2) * 2, 540)
    tmp = tempfile.mkdtemp(dir=os.environ.get("TMPDIR"))
    segs = []
    for i, (sl, e) in enumerate(zip(slots, esc)):
        q = lambda t: round(float(t) * 30000 / 1001)
        n = max(1, q(sl["fim"]) - q(sl["ini"]))  # pelas bordas, para não acumular deriva contra o áudio
        seg = f"{tmp}/s{i:03d}.mp4"
        if e:
            g = round(float(C["girar"].get(e["c"]["clipe"], 0))) % 360
            rot = {90: "transpose=clock,", 270: "transpose=cclock,", 180: "hflip,vflip,"}.get(g, "")
            vf = (f"setpts=PTS*{100 / e['vel']},fps=30000/1001,{rot}scale={pw}:{ph}:force_original_aspect_ratio=increase,"
                  f"crop={pw}:{ph},setsar=1,format=yuv420p")
            cmd = [FF, "-v", "error", "-y", "-ss", f"{e['src']:.3f}", "-i", pasta(projeto, "proxies", e["c"]["clipe"] + ".mp4"), "-an", "-vf", vf]
        else:
            cmd = [FF, "-v", "error", "-y", "-ss", sl["ini"], "-i", ref, "-an", "-vf",
                   f"fps=30000/1001,scale={pw}:{ph}:force_original_aspect_ratio=increase,crop={pw}:{ph},setsar=1,format=yuv420p"]
        subprocess.run(cmd + ["-frames:v", str(n), "-c:v", "libx264", "-preset", "veryfast", "-crf", "24", seg], check=True)
        segs.append(seg)
    open(f"{tmp}/l.txt", "w").write("".join(f"file '{s}'\n" for s in segs))
    subprocess.run([FF, "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{tmp}/l.txt", "-i", ref,
                    "-map", "0:v", "-map", "1:a?", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", out], check=True)
    print(out)


if __name__ == "__main__":
    projeto, ref, modo = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]), sys.argv[3]
    {"cortes": lambda: cortes(projeto, ref), "xml": lambda: xml(projeto, ref),
     "encaixar": lambda: xml(projeto, ref, True)}[modo]()
