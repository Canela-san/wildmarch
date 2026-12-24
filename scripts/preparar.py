#!/usr/bin/env python3
"""Monta o jogo dentro do SillyTavern: atalhos para as extensões, cartas, personas, mundo e galeria.

Pode rodar quantas vezes quiser: o que já é seu (histórias, ajustes, cartas) não é tocado. O instalar.sh e o
`wildmarch atualizar` chamam este arquivo.
"""
import json, os, shutil, subprocess, sys
from pathlib import Path
RAIZ = Path(__file__).resolve().parent.parent
ST = RAIZ / "SillyTavern"; U = ST / "data/default-user"; MODELO = RAIZ / "jogo/sillytavern"; EXT = RAIZ / "jogo/extensoes"


def atalho(onde, alvo):
    """Um link relativo: a pasta do projeto pode mudar de lugar."""
    onde.parent.mkdir(parents=True, exist_ok=True); rel = os.path.relpath(alvo, onde.parent)
    if onde.is_symlink():
        if os.readlink(onde) == rel: return
        onde.unlink()
    elif onde.exists():   # uma cópia de verdade, de uma instalação antiga: guarda em backups/ em vez de apagar
        base = RAIZ / "backups/antes_dos_atalhos"; base.mkdir(parents=True, exist_ok=True); guardada = base / onde.name; n = 1
        while guardada.exists(): n += 1; guardada = base / f"{onde.name}.{n}"
        shutil.move(onde, guardada); print(f"  {onde.name} que existia foi para {guardada.relative_to(RAIZ)}")
    onde.symlink_to(rel)


def roda(*args):
    r = subprocess.run([sys.executable, *map(str, args)], cwd=RAIZ, capture_output=True, text=True); fala = (r.stdout + r.stderr).strip().splitlines()
    if fala: print("  " + fala[-1][:160])
    if r.returncode: print("\n".join(fala[-12:])); sys.exit(f"parou em {args[0]}")


def main():
    if not (ST / "server.js").exists(): sys.exit("O SillyTavern não está na pasta. Rode: ./instalar.sh")
    novo = not (U / "settings.json").exists()
    for e in sorted(EXT.iterdir()):
        if e.is_dir(): atalho(U / "extensions" / e.name, e)
    for p in sorted((RAIZ / "jogo/plugins").iterdir()):
        if p.is_dir() and p.name.startswith("rpg-"): atalho(ST / "plugins" / p.name, p)
    atalho(RAIZ / "jogo/node_modules", ST / "node_modules")   # os plugins usam as bibliotecas do SillyTavern
    if not (ST / "config.yaml").exists(): shutil.copy(MODELO / "config.yaml", ST / "config.yaml")
    for arq in MODELO.rglob("*"):   # cartas, personas, mundos e ajustes: só o que ainda não existe
        if arq.is_dir() or arq.name == "config.yaml": continue
        destino = U / arq.relative_to(MODELO)
        if not destino.exists(): destino.parent.mkdir(parents=True, exist_ok=True); shutil.copy(arq, destino)
    (EXT / "rpg-cena/img").mkdir(exist_ok=True); (EXT / "rpg-imagens/img").mkdir(exist_ok=True)
    for arq, vazio in (("rpg-imagens/galeria.json", []), ("rpg-imagens/vetores.json", {}), ("rpg-ajustes/backend.json", {"contexto": 24576})):
        if not (EXT / arq).exists(): (EXT / arq).write_text(json.dumps(vazio))
    for nome in ("intimo.local.js",):   # peças suas, de privado/
        meu = RAIZ / "privado" / nome
        if meu.exists(): atalho(EXT / "rpg-imagens" / nome, meu)
        elif not (EXT / "rpg-imagens" / nome).exists(): (EXT / "rpg-imagens" / nome).write_text("export {};   // as suas regras, se quiser (veja intimo.js)\n")
    if (RAIZ / "privado/cena.json").exists(): atalho(EXT / "rpg-cena/local.json", RAIZ / "privado/cena.json")
    print("Gerando o mundo:"); roda("mundo/gerar_estado.py"); roda("mundo/gerar_lorebook.py"); roda("mundo/atualizar_cartas.py")
    print("Gerando as fichas dos personagens:"); roda("retratos/listar_personagens.py")
    comfy = subprocess.run([sys.executable, "-c", "import sys; sys.path.insert(0,'scripts'); import config; print(config.comfyui())"], cwd=RAIZ, capture_output=True, text=True).stdout.strip()
    if comfy and (Path(comfy) / "custom_nodes").is_dir(): atalho(Path(comfy) / "custom_nodes/rpg_cfg_guardado.py", RAIZ / "jogo/comfyui/rpg_cfg_guardado.py")
    print("Jogo montado." if novo else "Jogo atualizado: as suas histórias e ajustes ficaram como estavam.")


if __name__ == "__main__": main()
