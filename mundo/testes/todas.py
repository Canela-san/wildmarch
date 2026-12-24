#!/usr/bin/env python3
# Monta em testes/todas/ a lista completa (com as imagens ainda não geradas) para testar a escolha: TODAS=1 node imagens.mjs
# SEM_MODELO=1 python3 todas.py   não liga o modelo que compara legendas (uns 500 MB de memória e um minuto de processador)
import json, os, subprocess, sys
from pathlib import Path
RPG = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(RPG / "retratos"))
from galeria import GALERIA
from adultas import adulta
from legendas import legenda
from regiao_imagem import regiao
D = Path(__file__).resolve().parent / "todas"; D.mkdir(exist_ok=True)
L = []
for i in GALERIA:
    o = {k: v for k, v in (i[6] if len(i) > 6 else {}).items() if k not in ("neg", "ref", "legenda", "regiao")}
    L.append({"id": i[0], "tipo": i[1], "titulo": i[2], "chaves": i[3], "requer": i[4], "legenda": legenda(i), "adulta": adulta(i), "regiao": regiao(i), **({"vazia": True} if "no humans" in i[5] else {}), **o})
(D / "galeria.json").write_text(json.dumps(L, ensure_ascii=False))
if os.environ.get("SEM_MODELO"): print(f"{len(L)} imagens na lista; legendas novas ficam sem vetor"); sys.exit()
print(subprocess.run([str(RPG / "node/bin/node"), str(RPG / "SillyTavern/plugins/rpg-imagens/vetores.js"), str(D)], capture_output=True, text=True).stdout)
