"""Lê config/padrao.conf, config/local.conf e o catálogo de modelos. Serve para os outros scripts em Python."""
import os, shlex
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PADRAO, LOCAL = RAIZ / "config/padrao.conf", RAIZ / "config/local.conf"
MODELOS = RAIZ / "modelos"


def ler(arquivo):
    """KEY=valor, com ou sem aspas; linhas com # são comentário."""
    d = {}
    if not Path(arquivo).exists(): return d
    for l in Path(arquivo).read_text(encoding="utf-8").splitlines():
        l = l.strip()
        if not l or l.startswith("#") or "=" not in l: continue
        k, v = l.split("=", 1)
        try: v = " ".join(shlex.split(v))
        except ValueError: pass
        d[k.strip()] = v
    return d


def config():
    """As escolhas valendo agora. Variável de ambiente com o mesmo nome (WM_CONTEXTO=...) vence tudo."""
    c = {**ler(PADRAO), **ler(LOCAL)}
    return {k: os.environ.get(f"WM_{k}", v) for k, v in c.items()}


def gravar(chave, valor):
    linhas = LOCAL.read_text(encoding="utf-8").splitlines() if LOCAL.exists() else ["# As suas escolhas. Vencem o config/padrao.conf e ficam fora do Git."]
    linhas = [l for l in linhas if not l.startswith(f"{chave}=")] + [f"{chave}={shlex.quote(str(valor))}"]
    LOCAL.write_text("\n".join(linhas) + "\n", encoding="utf-8")


def catalogo(tipo):
    """{ apelido: ficha } de config/catalogo/<tipo> ('texto' ou 'imagens'), mais os seus de config/catalogo/<tipo>/*.local.conf."""
    return {f.name.removesuffix(".conf").removesuffix(".local"): ler(f) for f in sorted((RAIZ / "config/catalogo" / tipo).glob("*.conf"))}


def comfyui():
    c = config().get("COMFYUI")
    return Path(c).expanduser() if c else RAIZ / "ComfyUI"
