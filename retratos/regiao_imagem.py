# Em que região do mundo cada imagem pode aparecer: a taverna de Greywater não sai quando a história está em Saltmere.
# Sai sozinho das palavras-chave: nome que só existe em uma região (mundo/regioes/*.py) prende a imagem lá.
# Retrato é diferente: se a pessoa está viajando com o jogador, aparece em qualquer lugar (quem confere é a extensão rpg-imagens).
# Para mudar na mão, ponha {"regiao": ["saltmere"]} (ou {"regiao": []} = qualquer lugar) no fim da linha da imagem em galeria.py.
import re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "mundo"))
import regioes

# servem em qualquer lugar, mesmo tendo um nome de Greywater entre as palavras
LIVRES = {"c_warren", "c_thornhollow", "e_termas1", "e_termas2", "c_mercado", "c_lanternas", "d_gore2", "b_heroes"}
PRESAS = {"b_wardens": ["greenveil"], "c_corte": ["valecrest"], "c_estufa": ["nocturne"], "b_morvaine": ["nocturne"], "abelheira": ["reach"], "abelheira2": ["reach"]}
from pessoal import ADULTAS_POR_ID
_ids = tuple(p for l in ADULTAS_POR_ID.values() for p in l)   # as suas seguem só as palavras, como sempre
proprio = lambda k: re.match(r"[A-Z]", k) or re.search(r"\s[A-Z]", k)

DONOS = {}
for r in regioes.REGIOES.values():
    for k in r.nomes_lugar + [n for p in r.povoados.values() for n in p["nomes"]]:
        if proprio(k): DONOS.setdefault(k, set()).add(r.id)
    for e in r.entradas:
        tambem = e.get("tambem", [])
        for k in e["chaves"]:
            if proprio(k) and "*" not in tambem: DONOS.setdefault(k, set()).update([r.id, *tambem])


def regiao(item):
    gid, tipo, _titulo, chaves, *_ = item; opc = item[6] if len(item) > 6 else {}
    if "regiao" in opc: return list(opc["regiao"])
    if gid in PRESAS: return PRESAS[gid]
    if gid in LIVRES or _ids and gid.startswith(_ids) or opc.get("grupo") in ("roubo", "nivel"): return []
    dela = [k for k in chaves if k in DONOS]; comuns = [k for k in chaves if not proprio(k)]
    if not dela or (tipo == "batalha" and comuns): return []   # "bandit", "boar": o bicho existe em qualquer lugar
    return sorted(set().union(*(DONOS[k] for k in dela)))
