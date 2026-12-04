"""Base compartilhada pelas skills /decupagem e /aftermovie.

Tudo vive em <projeto>/decupagem/:
  projeto.json        formato da timeline e regras do projeto (perguntadas ao usuário no início)
  inventario.csv      um clipe por linha (inventario.py)
  proxies/            proxies leves para análise (proxies.py)
  analise/            cache e amostras a cada 0,25s (analise.py)
  selects.csv         trechos bons (decupa.py)
  classificacao.csv   categoria/nota/exclusões por clipe (escrito pelo Claude após ver as folhas)
  folhas/             folhas de contato ≤512px (folhas.py)
  selects.xml         timeline de selects para o Premiere (xml_selects.py)
"""
import csv, hashlib, json, math, os, re, shutil, subprocess
from urllib.parse import quote
from xml.sax.saxutils import escape

VIDEO_EXT = (".mp4", ".mov", ".mxf", ".m4v", ".avi", ".mts")

RESOLUCOES = {  # (orientação, resolução) → (largura, altura)
    ("horizontal", "4K"): (3840, 2160), ("horizontal", "1080"): (1920, 1080),
    ("vertical", "4K"): (2160, 3840), ("vertical", "1080"): (1080, 1920),
    ("quadrado", "4K"): (2160, 2160), ("quadrado", "1080"): (1080, 1080),
    ("4:5", "4K"): (2160, 2700), ("4:5", "1080"): (1080, 1350),
}


def ffmpeg():
    return os.environ.get("FFMPEG") or shutil.which("ffmpeg") or __import__("imageio_ffmpeg").get_ffmpeg_exe()


def pasta(projeto, *partes):
    p = os.path.join(projeto, "decupagem", *partes)
    os.makedirs(os.path.dirname(p) if os.path.splitext(p)[1] else p, exist_ok=True)
    return p


def config(projeto):
    C = json.load(open(pasta(projeto, "projeto.json")))
    if "largura" not in C and "orientacao" in C:
        C["largura"], C["altura"] = RESOLUCOES[(C["orientacao"], C["resolucao"])]
    C.setdefault("premiere_ignora_rotacao", True)
    C.setdefault("girar", {})
    C.setdefault("excluir", {})
    return C


def ler_csv(fn):
    if not os.path.exists(fn):
        return []
    with open(fn, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def gravar_csv(fn, rows, campos=None):
    campos = campos or list(rows[0].keys()) if rows else (campos or [])
    with open(fn, "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=campos, extrasaction="ignore")
        w.writeheader()
        for r in rows:
            w.writerow({k: (round(v, 3) if isinstance(v, float) else v) for k, v in r.items()})


def inventario(projeto):
    return {r["clipe"]: r for r in ler_csv(pasta(projeto, "inventario.csv"))}


def rotacao_flag(path):
    """Graus do display matrix (ffmpeg diz 'rotation of 90.00 degrees'); 0 se não houver."""
    err = subprocess.run([ffmpeg(), "-hide_banner", "-i", path], capture_output=True, text=True).stderr
    m = re.search(r"rotation of (-?[\d.]+)", err)
    return float(m.group(1)) if m else 0.0


# ---------- xmeml (FCP7 XML v4), no formato que o Premiere importa ----------

def file_id(c):
    return "file-" + hashlib.sha256(str(c["caminho"]).encode()).hexdigest()[:20]


def is_ntsc(fps):
    return abs(fps - round(fps)) > 0.01


def rate(fps):
    return f"<rate><timebase>{round(fps)}</timebase><ntsc>{'TRUE' if is_ntsc(fps) else 'FALSE'}</ntsc></rate>"


class Seq:
    """Monta uma sequência. Tempos em segundos; converte para quadros da timeline."""

    def __init__(self, nome, largura, altura, fps):
        if not math.isfinite(float(fps)) or float(fps) <= 0 or largura <= 0 or altura <= 0:
            raise ValueError("Formato da timeline inválido")
        self.nome, self.W, self.H = nome, largura, altura
        self.fps = 30000 / 1001 if abs(fps - 29.97) < 0.01 else 24000 / 1001 if abs(fps - 23.976) < 0.01 \
            else 60000 / 1001 if abs(fps - 59.94) < 0.01 else float(fps)
        self.v = {1: [], 2: []}
        self.a = {1: [], 2: []}
        self.markers, self._files, self._n = [], set(), 0

    def fr(self, t):
        return int(round(t * self.fps))

    def marker(self, t, nome, comentario=""):
        self.markers.append(f"<marker><name>{escape(nome)}</name><comment>{escape(comentario)}</comment>"
                            f"<in>{self.fr(t)}</in><out>-1</out></marker>")

    def _file(self, c):
        fid = file_id(c)
        if fid in self._files:
            return f'<file id="{fid}"/>'
        self._files.add(fid)
        cf = float(c["fps"])
        aud = (f"<audio><samplecharacteristics><depth>16</depth><samplerate>48000</samplerate></samplecharacteristics>"
               f"<channelcount>{c.get('canais') or 2}</channelcount></audio>") if c.get("audio") not in ("", "sem audio", None) else ""
        tc = (f"<timecode>{rate(cf)}<string>{c['timecode']}</string><displayformat>NDF</displayformat></timecode>"
              if c.get("timecode") else "")
        return (f'<file id="{fid}"><name>{escape(os.path.basename(c["caminho"]))}</name>'
                f"<pathurl>file://localhost{quote(c['caminho'])}</pathurl>{rate(cf)}"
                f"<duration>{int(round(float(c['duracao_s']) * cf))}</duration>{tc}"
                f"<media><video><samplecharacteristics>{rate(cf)}<width>{c['largura']}</width><height>{c['altura']}</height>"
                f"<anamorphic>FALSE</anamorphic><pixelaspectratio>square</pixelaspectratio><fielddominance>none</fielddominance>"
                f"</samplecharacteristics></video>{aud}</media></file>")

    def _motion(self, rot, escala, keys=None):
        kf = "".join(f"<keyframe><when>{w}</when><value>{v}</value></keyframe>" for w, v in (keys or []))
        return ("<filter><effect><name>Basic Motion</name><effectid>basic</effectid><effectcategory>motion</effectcategory>"
                "<effecttype>motion</effecttype><mediatype>video</mediatype>"
                f'<parameter authoringApp="PremierePro"><parameterid>scale</parameterid><name>Scale</name>'
                f"<valuemin>0</valuemin><valuemax>1000</valuemax><value>{escala}</value>{kf}</parameter>"
                f'<parameter authoringApp="PremierePro"><parameterid>rotation</parameterid><name>Rotation</name>'
                f"<valuemin>-8640</valuemin><valuemax>8640</valuemax><value>{rot}</value></parameter>"
                "</effect></filter>")

    @staticmethod
    def _speed(vel):
        if vel == 100:
            return ""
        p = lambda i, n, v: f'<parameter authoringApp="PremierePro"><parameterid>{i}</parameterid><name>{n}</name><value>{v}</value></parameter>'
        return ("<filter><effect><name>Time Remap</name><effectid>timeremapping</effectid><effectcategory>motion</effectcategory>"
                "<effecttype>motion</effecttype><mediatype>video</mediatype>"
                f"{p('variablespeed', 'variablespeed', 0)}{p('speed', 'speed', round(vel, 3))}"
                f"{p('reverse', 'reverse', 'FALSE')}{p('frameblending', 'frameblending', 'FALSE')}</effect></filter>")

    def geometria(self, c, C):
        """Rotação (graus do Premiere, + = horário) e escala para preencher a timeline."""
        rot = 0.0
        if C.get("premiere_ignora_rotacao", True):
            rot -= float(c.get("rotacao") or 0)
        rot += float(C.get("girar", {}).get(c["clipe"], 0))
        rot = ((rot + 180) % 360) - 180
        w, h = int(c["largura"]), int(c["altura"])
        dw, dh = (h, w) if round(rot) % 180 == 90 else (w, h)
        modo = C.get("enquadrar", "preencher")
        s = max(self.W / dw, self.H / dh) if modo == "preencher" else min(self.W / dw, self.H / dh)
        return rot, round(100 * s, 2)

    def clip(self, c, C, t0, t1, src, vel=100, trilha=1, audio=True, nota="", zoom=None, nome=None):
        """Põe c (linha do inventário) em [t0, t1) da timeline a partir de src (s no arquivo), à velocidade vel%."""
        if not all(math.isfinite(float(x)) for x in (t0, t1, src, vel)) or t0 < 0 or src < 0 or vel <= 0 or self.fr(t1) <= self.fr(t0):
            raise ValueError("Trecho inválido ou menor que um quadro")
        if src + (t1 - t0) * vel / 100 > float(c["duracao_s"]) + 1 / self.fps:
            raise ValueError("Trecho excede a duração da fonte")
        self._n += 1
        start, end = self.fr(t0), self.fr(t1)
        dur = end - start
        k = self.fps / (vel / 100)  # quadros por segundo de fonte, já com a velocidade
        cin = int(round(src * k))
        total = int(round(float(c["duracao_s"]) * k))
        rot, esc = self.geometria(c, C)
        keys = [(0, round(esc * zoom[0], 2)), (dur - 1, round(esc * zoom[1], 2))] if zoom else None
        nm = escape(nome or os.path.basename(c["caminho"]))
        com = f"<comments><mastercomment1>{escape(nota)}</mastercomment1></comments>" if nota else ""
        f = self._file(c)
        cid = f"clipitem-{self._n}"
        link = ""
        tem_audio = audio and c.get("audio") not in ("", "sem audio", None) and vel == 100
        if tem_audio:
            ids = [cid, f"{cid}-a1", f"{cid}-a2"]
            link = "".join(f"<link><linkclipref>{i}</linkclipref><mediatype>{'video' if j == 0 else 'audio'}</mediatype>"
                           f"<trackindex>{trilha if j == 0 else j}</trackindex><clipindex>{len(self.v[trilha]) + 1 if j == 0 else len(self.a[j]) + 1}</clipindex></link>"
                           for j, i in enumerate(ids))
        self.v[trilha].append(
            f'<clipitem id="{cid}"><name>{nm}</name><enabled>TRUE</enabled><duration>{total}</duration>{rate(self.fps)}'
            f"<start>{start}</start><end>{end}</end><in>{cin}</in><out>{cin + dur}</out>{f}"
            f"{self._motion(rot, round(esc * zoom[0], 2) if zoom else esc, keys)}{self._speed(vel)}{com}{link}</clipitem>")
        if tem_audio:
            for ch in (1, 2):
                self.a[ch].append(
                    f'<clipitem id="{cid}-a{ch}"><name>{nm}</name><enabled>TRUE</enabled><duration>{total}</duration>{rate(self.fps)}'
                    f'<start>{start}</start><end>{end}</end><in>{cin}</in><out>{cin + dur}</out><file id="{file_id(c)}"/>'
                    f"<sourcetrack><mediatype>audio</mediatype><trackindex>{min(ch, int(c.get('canais') or 2))}</trackindex></sourcetrack>"
                    f"{link}</clipitem>")

    def audio_continuo(self, c, t0, t1, src=0.0):
        """Só o áudio de c, sem cortes, em A1/A2 (trilha da referência, música)."""
        if c.get("audio") in ("", "sem audio", None):
            return
        self._n += 1
        start, end = self.fr(t0), self.fr(t1)
        cin = self.fr(src)
        total = self.fr(float(c["duracao_s"]))
        for ch in (1, 2):
            self.a[ch].append(
                f'<clipitem id="clipitem-{self._n}-a{ch}"><name>{escape(os.path.basename(c["caminho"]))}</name><enabled>TRUE</enabled>'
                f"<duration>{total}</duration>{rate(self.fps)}<start>{start}</start><end>{end}</end>"
                f"<in>{cin}</in><out>{cin + end - start}</out>{self._file(c)}"
                f"<sourcetrack><mediatype>audio</mediatype><trackindex>{min(ch, int(c.get('canais') or 2))}</trackindex></sourcetrack></clipitem>")

    def xml(self):
        total = max([0] + [int(re.findall(r"<end>(\d+)</end>", x)[0]) for t in self.v.values() for x in t])
        vt = lambda items: f"<track>{''.join(items)}<enabled>TRUE</enabled><locked>FALSE</locked></track>"
        at = lambda items, i: (f'<track PannerCurrentValue="{-1 if i == 1 else 1}" premiereTrackType="Stereo" '
                               f'currentExplodedTrackIndex="{i - 1}" totalExplodedTrackCount="2">{"".join(items)}'
                               f"<enabled>TRUE</enabled><locked>FALSE</locked></track>")
        return (f'<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE xmeml>\n<xmeml version="4">'
                f'<sequence id="sequence-1"><name>{escape(self.nome)}</name><duration>{total}</duration>{rate(self.fps)}'
                f"<timecode>{rate(self.fps)}<string>00:00:00:00</string><frame>0</frame><displayformat>NDF</displayformat></timecode>"
                f"<media><video><format><samplecharacteristics>{rate(self.fps)}<width>{self.W}</width><height>{self.H}</height>"
                f"<anamorphic>FALSE</anamorphic><pixelaspectratio>square</pixelaspectratio><fielddominance>none</fielddominance>"
                f"</samplecharacteristics></format>{vt(self.v[1])}{vt(self.v[2])}</video>"
                f"<audio><numOutputChannels>2</numOutputChannels><format><samplecharacteristics><depth>16</depth>"
                f"<samplerate>48000</samplerate></samplecharacteristics></format>{at(self.a[1], 1)}{at(self.a[2], 2)}</audio>"
                f"</media>{''.join(self.markers)}</sequence></xmeml>\n")

    def gravar(self, fn):
        import xml.dom.minidom
        data = self.xml()
        xml.dom.minidom.parseString(data)
        with open(fn + ".tmp", "w", encoding="utf-8") as f:
            f.write(data)
        os.replace(fn + ".tmp", fn)
        return fn
