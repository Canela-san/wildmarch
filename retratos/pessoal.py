"""As suas linhas que não vão para o Git.

Tudo que está em privado/ fica só na sua máquina. O arquivo privado/galeria.py tem blocos no mesmo formato do galeria.py,
separados por uma linha "# ==== bloco: NOME". O galeria.py chama cada bloco no lugar certo; sem o arquivo, nada acontece.
"""
import re
from pathlib import Path

PRIVADO = Path(__file__).resolve().parent.parent / "privado"
_arq = PRIVADO / "galeria.py"
_partes = re.split(r"(?m)^# ==== bloco: ([\w-]+).*\n", _arq.read_text(encoding="utf-8")) if _arq.exists() else [""]
_blocos = dict(zip(_partes[1::2], _partes[2::2]))


def bloco(nome):
    """O código do bloco, para usar com exec(); vazio se você não tem esse bloco."""
    return compile(_blocos.get(nome, ""), f"privado/galeria.py [{nome}]", "exec")


PREFIXOS, ADULTAS_POR_ID, PRESO, NO_MEIO = (), {}, None, {}
exec(bloco("regras"))


def minha(gid):
    """Este id é de uma linha sua (de privado/)?"""
    return bool(PREFIXOS) and gid.startswith(PREFIXOS)


def com_minhas(nome, lista):
    """A lista com os seus ids no lugar deles: NO_MEIO = {"_PERTO": [("depois_deste_id", [ids])]}."""
    lista = list(lista)
    for depois, ids in NO_MEIO.get(nome, []):
        i = lista.index(depois) + 1 if depois in lista else len(lista); lista[i:i] = ids
    return lista
