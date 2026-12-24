#!/usr/bin/env python3
# Escreve retratos/PALAVRAS_DO_MUNDO.md: todas as palavras-chave do lorebook (lore.py) e as que as
# imagens da galeria já usam. Rode de novo sempre que o mundo ou a galeria mudarem.
import sys
from pathlib import Path
AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI)); sys.path.insert(0, str(AQUI.parent / "retratos"))
from lore import ENTRADAS
from galeria import GALERIA

linhas = ["# Palavras do mundo (para as palavras-chave das imagens)", "",
          "Gerado por `mundo/listar_palavras.py` a partir do lorebook e da galeria. O Narrador usa "
          "estes nomes e palavras, então são as melhores palavras-chave para uma imagem aparecer na hora certa.",
          "", "## Lorebook: cada assunto e as palavras que o ativam", "",
          "| Assunto | Palavras |", "|---|---|"]
for titulo, chaves, _texto, _sticky, *_sec in ENTRADAS:
    linhas.append(f"| {titulo} | {', '.join(chaves)} |")
linhas += ["", "## Galeria: imagens que já existem e as palavras que as mostram", "",
           "| id | tipo | legenda | palavras-chave | palavras exigidas | grupo |", "|---|---|---|---|---|---|"]
for item in GALERIA:
    gid, tipo, titulo, chaves, requer = item[:5]
    opc = item[6] if len(item) > 6 else {}
    req = ", ".join(requer[:6]) + (" ..." if len(requer) > 6 else "")
    linhas.append(f"| {gid} | {tipo} | {titulo} | {', '.join(chaves)} | {req} | {opc.get('grupo', '')} |")
destino = AQUI.parent / "retratos/PALAVRAS_DO_MUNDO.md"
destino.write_text("\n".join(linhas) + "\n")
print(f"{destino}: {len(ENTRADAS)} assuntos, {len(GALERIA)} imagens")
