"""Proxies leves (lado menor 540px, mesmo fps, já em pé quando há flag de rotação) para análise e folhas.

Uso: proxies.py <projeto> [jobs=4]
Não substitui os originais: o XML sempre aponta para os brutos.
"""
import os, platform, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.dirname(__file__))
from comum import ffmpeg, inventario, pasta

ENC = ["-c:v", "h264_videotoolbox", "-b:v", "3M"] if platform.system() == "Darwin" else ["-c:v", "libx264", "-preset", "ultrafast", "-crf", "26"]


def um(c, projeto):
    out = pasta(projeto, "proxies", c["clipe"] + ".mp4")
    if os.path.exists(out) and os.path.getsize(out) > 0:
        return "ja"
    tmp = out + ".tmp.mp4"
    vf = "scale='if(gt(iw,ih),-2,540)':'if(gt(iw,ih),540,-2)':flags=fast_bilinear,format=nv12,setsar=1"
    aud = ["-map", "0:a:0?", "-c:a", "aac", "-b:a", "96k"]
    cmd = [ffmpeg(), "-hide_banner", "-loglevel", "error", "-y", "-i", c["caminho"], "-map", "0:v:0", *aud,
                        "-vf", vf, *ENC, "-g", str(max(1, round(float(c["fps"])))), tmp]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode and platform.system() == "Darwin":
        i = cmd.index("-c:v")
        cmd[i:i + len(ENC)] = ["-c:v", "libx264", "-preset", "ultrafast", "-crf", "26"]
        r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        return f"ERRO {c['clipe']}: {r.stderr[-300:]}"
    os.replace(tmp, out)
    return "ok"


if __name__ == "__main__":
    projeto = os.path.abspath(sys.argv[1])
    jobs = int(sys.argv[2]) if len(sys.argv) > 2 else 4
    inv = list(inventario(projeto).values())
    with ThreadPoolExecutor(jobs) as ex:
        res = list(ex.map(lambda c: um(c, projeto), inv))
    print(sum(r == "ok" for r in res), "novos,", sum(r == "ja" for r in res), "já existiam")
    for r in res:
        if r.startswith("ERRO"):
            print(r)

    if any(r.startswith("ERRO") for r in res):
        raise SystemExit(1)
