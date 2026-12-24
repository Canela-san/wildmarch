# Confere a fila de imagens: em Greywater nada muda; em outra região, as imagens de lá passam na frente, uma de cada assunto.
import json, os, sys, tempfile, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "retratos"))
import fila, galeria as G
fila.FRENTE = Path(tempfile.mkdtemp()) / "vazia.json"   # as que o usuário pôs na frente agora não contam no teste
from regiao_imagem import regiao

def com(regiao_, viagem=None):
    d = Path(tempfile.mkdtemp()); (d / "x").mkdir(); f = d / "x" / "jogo.jsonl"
    f.write_text("{}\n" + json.dumps({"mes": "oi", "extra": {"rpg": {"regiao": regiao_, "viagem": viagem}}}) + "\n" + json.dumps({"mes": "fala dele", "is_user": True}) + "\n")
    t = d / "x" / "TESTE-1.jsonl"; t.write_text("{}\n" + json.dumps({"extra": {"rpg": {"regiao": "nocturne"}}}) + "\n"); os.utime(t, (time.time() + 60,) * 2)
    fila.CHATS = d; fila._lido.clear(); return [g for g in fila.faltando(G.GALERIA, G.PRIORIDADE)]
def frente(l, r, n): return [g[0] for g in l[:n] if r in regiao(g)]
casa = com("greywater"); ids = [g[0] for g in casa]; sempre = [g[0] for g in fila.ordenar([g for g in G.GALERIA if not (fila.SAIDA / f"{g[0]}.png").exists()], G.PRIORIDADE)]; sal = com("saltmere"); mar = com("estradas", {"para": "nocturne"})
R = [("em Greywater vale a ordem de sempre", ids == sempre),
     ("nada some da fila", sorted(ids) == sorted(g[0] for g in sal) == sorted(g[0] for g in mar)),
     ("em Saltmere, as de lá primeiro", len(frente(sal, "saltmere", 15)) == 15),
     ("viajando, vale o destino", len(frente(mar, "nocturne", 10)) == 10),
     ("um de cada assunto antes de repetir", len({(g[6] if len(g) > 6 else {}).get("grupo") or g[0] for g in mar[:10]}) == 10)]
P = {i: n for n, i in enumerate(G.PRIORIDADE)}   # a lista inteira, com as que já estão prontas
R += [("bicho que já dá para encontrar antes de chefe e lenda", max(P[i] for i in G._ja_da) < min(P[i] for i in G._lendas if i not in G._AGORA + G._SEU)),
      ("cenas novas de quem anda com você antes das repetições dos outros", max([P[i] for i in G._GRUPO_DELE], default=0) < min([P[i] for i in G._repeticoes if i not in G._GRUPO_DELE], default=9 ** 9)),
      ("ninguém fora da lista", not [g[0] for g in G.GALERIA if g[0] not in P and not (fila.SAIDA / f"{g[0]}.png").exists()])]
for n, v in R: print("ok  " if v else "ERRO", n)
sys.exit(0 if all(v for _, v in R) else 1)
