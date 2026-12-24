#!/usr/bin/env python3
"""Guarda e carrega histórias: `wildmarch historia`. O que tem conteúdo adulto nunca vai para historias/ (que é pública):
fica em privado/historias/, que o Git ignora."""
import json, re, shutil, sys
from datetime import datetime
from pathlib import Path
RAIZ = Path(__file__).resolve().parent.parent
CHATS = RAIZ / "SillyTavern/data/default-user/chats"; PUBLICAS, MINHAS = RAIZ / "historias", RAIZ / "privado/historias"
sys.path.insert(0, str(RAIZ / "retratos"))
ADULTO = re.compile(r"\b(?:nsfw|nipples?|pussy|penis|orgasm\w*|(?:have|having|had) sex|sex slaves?|raped?|raping|erection|genital\w*|(?:her|your|his) (?:bare |naked )(?:breasts?|body|skin)|fuck(?:s|ed|ing)? (?:you|her|him|me))\b", re.I)
SEGREDO = re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+|\b(?:192\.168|10\.\d+|100\.\d+)\.\d+\.\d+\b|/home/\w+")


def ler(arq): return [json.loads(l) for l in arq.read_text(encoding="utf-8").splitlines() if l.strip()]
def do_jogo(): return sorted((a for a in CHATS.glob("*/*.jsonl") if not a.name.startswith("TESTE")), key=lambda a: a.stat().st_mtime, reverse=True)
def guardadas(): return {p.parent.name: p for base in (PUBLICAS, MINHAS) for p in base.glob("*/historia.jsonl")}


def resumo(arq):
    L = ler(arq)[1:]; r = next((m["extra"]["rpg"] for m in reversed(L) if (m.get("extra") or {}).get("rpg")), {})
    return f"{len(L)} mensagens" + (f", Lv {r['lv']}, dia {r['dia']}, {r.get('lugar') or '?'}" if r.get("lv") else "")


def listar():
    print("No jogo:"); [print(f"  {a.parent.name} / {a.stem}\n      {resumo(a)}, mexida em {datetime.fromtimestamp(a.stat().st_mtime):%d/%m %H:%M}") for a in do_jogo()] or print("  nenhuma ainda")
    print("Guardadas no projeto:"); [print(f"  {n}: {resumo(p)}") for n, p in guardadas().items()] or print("  nenhuma")
    print("\nCarregar: wildmarch historia carregar NOME     Guardar a mais recente: wildmarch historia guardar NOME")


def guardar(nome=None):
    todas = do_jogo()
    if not todas: sys.exit("Não há nenhuma história no jogo ainda.")
    arq = todas[0]; L = ler(arq); nome = re.sub(r"[^\w-]+", "-", nome or datetime.now().strftime("historia-%Y-%m-%d")).strip("-").lower(); texto = "\n".join(str(m.get("mes") or "") for m in L)
    adulto = ADULTO.search(texto); base = MINHAS if adulto else PUBLICAS; pasta = base / nome; pasta.mkdir(parents=True, exist_ok=True)
    bruto = arq.read_text(encoding="utf-8")
    if not adulto and (s := SEGREDO.search(bruto)): sys.exit(f"Parei: a história tem um dado pessoal ({s.group(0)[:4]}…). Tire do chat antes de guardar em historias/.")
    (pasta / "historia.jsonl").write_text(bruto, encoding="utf-8"); (pasta / "info.json").write_text(json.dumps({"carta": arq.parent.name, "arquivo": arq.name}, ensure_ascii=False, indent=1))
    linhas = [f"# {nome}", "", f"*{resumo(arq)}*", ""]
    for m in L[1:]:
        t = str(m.get("mes") or "").strip()
        linhas += ([f"> **{m.get('name') or 'Jogador'}:** " + t.replace("\n", "\n> "), ""] if m.get("is_user") else [t, "", "---", ""])
    (pasta / "LEIA.md").write_text("\n".join(linhas), encoding="utf-8")
    print(f"  guardada em {pasta.relative_to(RAIZ)} ({resumo(arq)})")
    if adulto: print("  Ela tem cenas adultas: ficou em privado/, que não vai para o GitHub. Copie essa pasta para um lugar seguro.")
    else: print("  Para mandar para o GitHub: git add historias && git commit -m 'Guarda a história' && git push")


def carregar(nome):
    p = guardadas().get(nome)
    if not p: sys.exit(f"Não achei '{nome}'. Veja a lista com: wildmarch historia")
    info = json.loads((p.parent / "info.json").read_text()); destino = CHATS / info["carta"] / info["arquivo"]
    if destino.exists(): destino = destino.with_name(f"{destino.stem} ({datetime.now():%d-%m %Hh%M}).jsonl")   # nunca por cima da sua
    destino.parent.mkdir(parents=True, exist_ok=True); shutil.copy(p, destino)
    print(f"  pronta. No jogo: abra a carta {info['carta']}, menu ☰ > Manage chat files, e escolha '{destino.stem}'.")


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] == "listar": listar()
    elif a[0] == "guardar": guardar(*a[1:2])
    elif a[0] == "carregar" and len(a) == 2: carregar(a[1])
    else: sys.exit("uso: wildmarch historia [listar | guardar [NOME] | carregar NOME]")
