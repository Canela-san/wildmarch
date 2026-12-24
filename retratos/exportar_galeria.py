#!/usr/bin/env python3
# Copia as imagens de retratos/galeria para a extensão "Imagens da história" do SillyTavern,
# em versões leves (miniatura + grande), e escreve a lista galeria.json. Depois, aperte F5 no SillyTavern.
import fcntl, json, os, subprocess, sys
from pathlib import Path
from PIL import Image
AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
from galeria import GALERIA
from adultas import adulta
from legendas import legenda
from regiao_imagem import regiao
EXT = AQUI.parent / "jogo/extensoes/rpg-imagens"
(EXT / "img").mkdir(parents=True, exist_ok=True)
# uma publicação por vez: a que roda a cada imagem pronta e a do "parar" não se atropelam
trava = open(EXT / ".publicando", "w"); fcntl.flock(trava, fcntl.LOCK_EX)
def grava(im, destino, q):   # escreve ao lado e troca: parar no meio nunca deixa imagem pela metade
    tmp = destino.with_name(destino.name + ".tmp"); im.save(tmp, "WEBP", quality=q); os.replace(tmp, destino)
lista = []
for item in GALERIA:
    gid, tipo, titulo, chaves, requer, _pos, *extra = item
    opc = {k: v for k, v in (extra[0] if extra else {}).items() if k not in ("neg", "ref", "legenda", "regiao", "efeito")}
    origem = AQUI / "galeria" / f"{gid}.png"
    if not origem.exists():
        continue
    leve, grande = EXT / "img" / f"{gid}.webp", EXT / "img" / f"{gid}-grande.webp"
    if not grande.exists() or grande.stat().st_mtime < origem.stat().st_mtime:   # só converte o que mudou
        im = Image.open(origem).convert("RGB")
        larg = 360 if tipo == "npc" else 1024
        grava(im.resize((larg, round(im.height * larg / im.width)), Image.LANCZOS), leve, 82)
        grava(im, grande, 85)
    lista.append({"id": gid, "tipo": tipo, "titulo": titulo, "chaves": chaves, "requer": requer,
                  "legenda": legenda(item), "adulta": adulta(item), "regiao": regiao(item), "arquivo": f"{gid}.webp", "grande": f"{gid}-grande.webp",
                  **({"vazia": True} if "no humans" in _pos else {}), **opc})   # vazia: só paisagem, serve de fundo da tela
usados = {n for g in lista for n in (g["arquivo"], g["grande"])}
for velho in (EXT / "img").glob("*.webp"):   # imagens apagadas da pasta galeria saem do jogo também
    if velho.name not in usados: velho.unlink()
(EXT / "galeria.json.tmp").write_text(json.dumps(lista, indent=2, ensure_ascii=False)); os.replace(EXT / "galeria.json.tmp", EXT / "galeria.json")
print(f"{len(lista)} imagens exportadas")
# vetores das legendas (para comparar com a narração)
ST = AQUI.parent / "SillyTavern"
r = subprocess.run([str(AQUI.parent / "node/bin/node"), str(AQUI.parent / "jogo/plugins/rpg-imagens/vetores.js"), str(EXT)],
                   capture_output=True, text=True)
print(r.stdout.strip() or r.stderr[-400:])
