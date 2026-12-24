# A ordem das imagens que faltam. Usado pelo gerar_galeria.py (para fazer) e pelo painel.py (para mostrar).
# Quando a história sai de Greywater, a fila vai junto: as imagens da região onde o Canela está (ou para onde está
# viajando) passam na frente, até 3 de cada assunto. Para desligar, ponha SEGUE = False.
# Dá para preparar uma região antes de viajar: tecla r no painel, ou ./imagens.sh regiao saltmere.
# As que você puser na frente (tecla f no painel, ou ./imagens.sh primeiro ID) vêm antes de tudo.
import json, os, random, time
from pathlib import Path
from comfy_fluxo import arq_ref
SAIDA = Path(__file__).resolve().parent / "galeria"; SAIDA.mkdir(exist_ok=True)
CHATS = SAIDA.parent.parent / "SillyTavern/data/default-user/chats"
SEGUE, CASA, COTA = True, "greywater", 3
ESCOLHA = SAIDA.parent.parent / ".run" / "imagens_regiao"
FRENTE = SAIDA.parent.parent / ".run" / "imagens_frente.json"     # ids que você pôs na frente, na ordem
SEMENTES = SAIDA.parent / "sementes.json"                         # imagem refeita: outra semente, senão sairia igual
DESCARTADAS = SAIDA.parent / "descartadas"                        # as que você mandou refazer ficam aqui, para o caso de se arrepender
NOMES = {"saltmere": "Saltmere", "valecrest": "Valecrest", "lumenhold": "Lumenhold", "greenveil": "Greenveil, os elfos", "khar_durim": "Khar-Durim, os anões",
         "steppes": "as estepes", "nocturne": "Nocturne, os demônios", "reach": "o norte", CASA: "Greywater"}
_lido = {}


def escolhida():
    """Região que você pediu para preparar; vazio = a fila segue a história."""
    try: r = ESCOLHA.read_text().strip()
    except OSError: return ""
    return r if r in NOMES else ""


def escolher(r):
    if r: ESCOLHA.parent.mkdir(exist_ok=True); ESCOLHA.write_text(r)
    else: ESCOLHA.unlink(missing_ok=True)


def _json(arq, vazio):
    try: return json.loads(arq.read_text())
    except (OSError, ValueError): return vazio


def _grava(arq, x):
    arq.parent.mkdir(exist_ok=True); tmp = arq.with_suffix(".tmp"); tmp.write_text(json.dumps(x, ensure_ascii=False, indent=1)); os.replace(tmp, arq)


def frente():
    """Ids que você pôs na frente e que ainda não ficaram prontos."""
    return [i for i in _json(FRENTE, []) if not (SAIDA / f"{i}.png").exists()]


def por_na_frente(gid, tirar=None):
    """Põe a imagem na frente de tudo; se ela já estava lá, tira. Devolve True se ficou na frente."""
    l = frente(); estava = gid in l; l = [i for i in l if i != gid]
    fica = not estava if tirar is None else not tirar
    _grava(FRENTE, [gid] + l if fica else l); return fica


def semente(gid): return _json(SEMENTES, {}).get(gid)


def refazer(gid):
    """Tira a imagem da galeria, guarda a atual em descartadas/ e põe uma versão nova (outra semente) na frente da fila. Devolve o arquivo guardado."""
    velha = SAIDA / f"{gid}.png"; guardada = None
    if velha.exists():
        DESCARTADAS.mkdir(exist_ok=True); guardada = DESCARTADAS / f"{gid}-{time.strftime('%d%m-%H%M%S')}.png"; os.replace(velha, guardada)
    s = _json(SEMENTES, {}); s[gid] = random.randrange(1, 10 ** 6); _grava(SEMENTES, s); por_na_frente(gid, tirar=False)
    return guardada


def desfazer(gid, guardada):
    """Volta atrás de um refazer: a imagem guardada volta para a galeria."""
    if not guardada or not Path(guardada).exists(): return False
    os.replace(guardada, SAIDA / f"{gid}.png"); s = _json(SEMENTES, {}); s.pop(gid, None); _grava(SEMENTES, s); por_na_frente(gid, tirar=True); return True


def onde_esta():
    """Regiões da história mais recente: primeiro o destino da viagem, depois onde ele está. Vazio se for Greywater."""
    try:
        arq = max((a for a in CHATS.glob("*/*.jsonl") if not a.name.startswith("TESTE")), key=lambda a: a.stat().st_mtime)
        chave = (str(arq), arq.stat().st_mtime)
        if _lido.get("chave") != chave:
            onde = []
            for linha in reversed(arq.read_text(encoding="utf-8", errors="replace").splitlines()):
                ficha = (json.loads(linha).get("extra") or {}).get("rpg") if '"rpg"' in linha else None
                if ficha:
                    onde = [r for r in ((ficha.get("viagem") or {}).get("para"), ficha.get("regiao")) if r and r not in (CASA, "estradas", "outro")]
                    break
            _lido.update(chave=chave, onde=onde)
        return _lido["onde"]
    except Exception:
        return []


_grupo = {}   # id -> assunto, para contar as que já estão prontas
def assunto(g):
    """A pessoa, o lugar, o bicho ou o tipo de cena: várias imagens podem ser do mesmo assunto."""
    a = (g[6] if len(g) > 6 else {}).get("grupo") or g[0]; _grupo[g[0]] = a; return a


def cobertura(galeria):
    """Para cada região ('' = serve em qualquer lugar): { assuntos, com imagem, ids que cobrem o que falta, um de cada }."""
    from adultas import adulta
    from regiao_imagem import regiao
    c = {}
    for g in galeria:
        if adulta(g): continue
        a = assunto(g); pronta = (SAIDA / f"{g[0]}.png").exists()
        for r in regiao(g) or [""]:
            x = c.setdefault(r, {}).setdefault(a, [False, g[0]]); x[0] = x[0] or pronta
    return {r: {"assuntos": len(x), "com": sum(v[0] for v in x.values()), "falta": [v[1] for v in x.values() if not v[0]]} for r, x in c.items()}


def ordenar(itens, prioridade):
    """Primeiro as que você pôs na frente, depois a região da história, depois a lista PRIORIDADE do galeria.py e o resto na ordem do arquivo."""
    lugar = {gid: n for n, gid in enumerate(prioridade)}
    itens = sorted(itens, key=lambda g: lugar.get(g[0], len(lugar)))
    quer = escolhida(); aqui = ([] if quer == CASA else [quer]) if quer else onde_esta() if SEGUE else []
    if aqui:
        from regiao_imagem import regiao
        prontas = {a.name[:-4] for a in os.scandir(SAIDA) if a.name.endswith(".png")}
        tem = {}   # quantas de cada assunto já existem: o que não tem nenhuma vem antes
        for i in prontas: tem[_grupo.get(i, i)] = tem.get(_grupo.get(i, i), 0) + 1
        da_regiao = []
        for r in aqui:
            conta, daqui = dict(tem), []
            for g in itens:
                if r not in regiao(g) or g in da_regiao: continue
                a = assunto(g); conta[a] = conta.get(a, 0) + 1
                if conta[a] <= COTA: daqui.append((conta[a], g))
            da_regiao += [g for _, g in sorted(daqui, key=lambda x: x[0])]   # um de cada assunto antes de repetir
        ids = {g[0] for g in da_regiao}; itens = da_regiao + [g for g in itens if g[0] not in ids]
    minhas = {i: n for n, i in enumerate(frente())}
    return sorted(itens, key=lambda g: minhas.get(g[0], len(minhas))) if minhas else itens


def faltando(galeria, prioridade, limite=0):
    for g in galeria: assunto(g)
    itens = ordenar([g for g in galeria if not (SAIDA / f"{g[0]}.png").exists()], prioridade)
    if not limite: return itens
    pega = set()   # só as primeiras que dá para fazer agora: quem usa um retrato de referência precisa dele pronto
    for g in itens:
        ref = (g[6] if len(g) > 6 else {}).get("ref")
        if len(pega) < limite and (not ref or ref in pega or arq_ref(ref).exists()): pega.add(g[0])
    return [g for g in itens if g[0] in pega]
