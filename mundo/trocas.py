"""Textos seus que não vão para o Git: privado/textos.py tem TROCAS = [(texto público, o seu texto)].

Os geradores (gerar_estado.py, gerar_lorebook.py, atualizar_cartas.py) passam por aqui antes de gravar no jogo.
"""
import runpy
from pathlib import Path

_arq = Path(__file__).resolve().parent.parent / "privado" / "textos.py"
TROCAS = runpy.run_path(str(_arq))["TROCAS"] if _arq.exists() else []


def aplicar(x):
    """O mesmo dado, com os seus textos no lugar dos públicos."""
    if isinstance(x, str):
        for publico, meu in TROCAS: x = x.replace(publico, meu)
        return x
    if isinstance(x, dict): return {aplicar(k): aplicar(v) for k, v in x.items()}
    if isinstance(x, (list, tuple)): return [aplicar(v) for v in x]
    return x
