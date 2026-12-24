#!/usr/bin/env python3
# Gera as imagens de galeria.py pelo ComfyUI (127.0.0.1:8188) e salva em retratos/galeria/<id>.png.
# Uso: gerar_galeria.py            gera só as que ainda não existem
#      gerar_galeria.py id id:seed  gera (ou refaz) essas, com semente opcional
# Pode editar o galeria.py com a rodada andando: antes de cada imagem ele relê o arquivo se mudou, e os pedidos, as
# proibições e a ordem novos já valem no que falta. Imagem que apareceu na pasta nesse meio-tempo não é refeita.
# Também relê quando você põe uma imagem na frente ou manda refazer pelo painel. LIMITE=30: só 30. ATE=segundos: não começa outra depois dessa hora.
# O arquivo .run/galeria.depois (tecla d no "parar" do painel) faz a rodada acabar depois da imagem de agora.
# Itens com "ref" usam o IP-Adapter: o retrato de referência (galeria/<ref>.png, ou o perfil do Canela) guia o
# rosto, o cabelo e a roupa. Se a referência ainda não existe, o item espera ela ser gerada.
import importlib, json, os, shutil, subprocess, sys, time, urllib.request, zlib
from pathlib import Path
AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
LISTA = AQUI / "galeria.py"; _lido = LISTA.stat().st_mtime_ns
import galeria as _g
from galeria import GALERIA, QUALIDADE, NEGATIVO
from fila import faltando, ordenar, semente, FRENTE
PRIORIDADE = getattr(_g, 'PRIORIDADE', [])
API = os.environ.get("COMFY_API", "http://127.0.0.1:8188")
SAIDA = AQUI / "galeria"; SAIDA.mkdir(exist_ok=True)
from comfy_fluxo import fluxo, arq_ref, COMFY

pedidos = {}
for arg in sys.argv[1:]:
    i, _, s = arg.partition(":"); pedidos[i] = int(s) if s else None
# LIMITE=30 (imagens.sh gerar 30): só as 30 primeiras da fila que dá para fazer agora
limite = int(os.environ.get("LIMITE") or 0); ate = float(os.environ.get("ATE") or 0)
itens = ordenar([g for g in GALERIA if g[0] in pedidos], PRIORIDADE) if pedidos else faltando(GALERIA, PRIORIDADE, limite)
na_fila = {g[0] for g in itens}
print(f"{len(itens)} imagens, ~{len(itens) * 2.8:.0f} min", flush=True)
if os.environ.get("SO_LISTAR"): print(" ".join(g[0] for g in itens)); sys.exit()
_fora = [g[0] for g in itens if g[0] not in PRIORIDADE]
if _fora:
    print(f"   {len(_fora)} fora da PRIORIDADE (geradas no fim, na ordem do arquivo): {', '.join(_fora[:8])}"
          + (" ..." if len(_fora) > 8 else ""), flush=True)
_todos = {g[0] for g in GALERIA}
_erros = [i for i in PRIORIDADE if i not in _todos]
if _erros:
    print(f"   aviso: ids na PRIORIDADE que não existem no galeria.py: {', '.join(_erros)}", flush=True)
publicando = None
def publicar():
    """Põe no jogo a imagem que acabou de sair, em segundo plano e com prioridade mínima: o "parar" não tem o que esperar."""
    global publicando
    if publicando and publicando.poll() is None: return   # a próxima pega esta também
    publicando = subprocess.Popen(["nice", "-n", "19", sys.executable, "-I", str(AQUI / "exportar_galeria.py")],
                                  stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
t0 = time.time(); feitas = 0
# ---- o que o painel (painel.py) mostra: a rodada, a imagem de agora e quanto cada uma levou
RUN = AQUI.parent / ".run"; RUN.mkdir(exist_ok=True); HISTORICO = AQUI.parent / "logs/galeria_feitas.jsonl"
estado = {"inicio": t0, "fila": [g[0] for g in itens], "total": len(itens), "atual": None, "feitas": [], "fim": None, "ate": ate}
DEPOIS = RUN / "galeria.depois"; DEPOIS.unlink(missing_ok=True)
def avisar(titulo, texto):
    """Aviso na tela do computador: a rodada leva horas e ninguém fica olhando."""
    try: subprocess.Popen(["notify-send", "-a", "Galeria do RPG", "-i", "image-x-generic", titulo, texto], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
    except OSError: pass
def tempo(seg): m = max(1, round(seg / 60)); return f"{m} min" if m < 60 else f"{m // 60}h{m % 60:02d}"
def _marca():
    try: return FRENTE.stat().st_mtime_ns
    except OSError: return 0
_lida_frente = _marca()
def contar(**novo):
    estado.update(novo); tmp = RUN / "galeria_estado.tmp"
    try: tmp.write_text(json.dumps(estado, ensure_ascii=False)); os.replace(tmp, RUN / "galeria_estado.json")
    except OSError as e: print("   painel sem dados:", e, flush=True)   # nunca para a geração por causa do painel
contar()
def reler():
    """Se o galeria.py mudou, passa a valer o novo. Arquivo com erro (ou salvo pela metade) não derruba a rodada."""
    global GALERIA, NEGATIVO, PRIORIDADE, _lido, _lida_frente
    try:
        agora = LISTA.stat().st_mtime_ns; f = _marca(); mudou, _lida_frente = f != _lida_frente, f
        if agora == _lido: return mudou and not pedidos   # você pôs uma na frente ou mandou refazer: só a ordem muda
        _lido = agora; importlib.reload(_g)
        GALERIA, NEGATIVO, PRIORIDADE = _g.GALERIA, _g.NEGATIVO, getattr(_g, "PRIORIDADE", [])
        print("   galeria.py mudou: o que falta já usa a versão nova", flush=True); return True
    except Exception as e:
        print(f"   galeria.py com erro, sigo com a versão anterior: {type(e).__name__}: {e}", flush=True); return False
adiadas, avancou, ruins, porque = [], False, 0, ""
while itens or adiadas:
    if DEPOIS.exists(): porque = "você pediu para parar depois da imagem"; break
    if ate and feitas and time.time() + 120 > ate: porque = "chegou a hora"; break
    if ruins >= 3: porque = "três falhas seguidas (veja logs/comfyui.log)"; break
    if reler():
        resto = {g[0] for g in itens + adiadas}; adiadas = []
        itens = (ordenar([g for g in GALERIA if g[0] in resto], PRIORIDADE) if pedidos
                 else faltando(GALERIA, PRIORIDADE, len(resto) if limite else 0))
        na_fila = {g[0] for g in itens}
        contar(fila=[g[0] for g in itens], total=len(estado["feitas"]) + len(itens)); continue
    if not itens:
        if not avancou: break
        itens, adiadas, avancou = adiadas, [], False
    g = itens.pop(0); gid, tipo, titulo, chaves, requer, pos, *_o = g
    if not pedidos and (SAIDA / f"{gid}.png").exists():
        contar(fila=[i for i in estado["fila"] if i != gid], total=estado["total"] - 1); continue
    opc = _o[0] if _o else {}
    ref = opc.get("ref")
    if ref and not arq_ref(ref).exists():
        if ref in na_fila: adiadas.append(g)          # a referência ainda vai sair nesta rodada
        else: print(f"   {gid}: esperando o retrato '{ref}' existir", flush=True)
        continue
    w, h = (832, 1216) if tipo == "npc" else (1216, 832)
    seed = pedidos.get(gid) or semente(gid) or (zlib.crc32(gid.encode()) % 100000)
    corpo = json.dumps({"prompt": fluxo(pos, w, h, seed, f"gal_{gid}", ref, opc.get("peso", 0.35), opc.get("fim", 0.6), NEGATIVO + (", " + opc["neg"] if opc.get("neg") else ""))}).encode()
    t1 = time.time(); contar(atual={"id": gid, "inicio": t1, "seed": seed, "ref": ref}, fila=[i for i in estado["fila"] if i != gid])
    pid = json.load(urllib.request.urlopen(urllib.request.Request(API + "/prompt", corpo, {"Content-Type": "application/json"})))["prompt_id"]
    while True:
        hist = json.load(urllib.request.urlopen(f"{API}/history/{pid}"))
        if pid in hist: break
        time.sleep(1)
    arq = [(i["subfolder"], i["filename"]) for o in hist[pid]["outputs"].values() for i in o.get("images", [])]
    if arq:
        tmp = SAIDA / f".{gid}.tmp"; shutil.move(COMFY / "output" / arq[0][0] / arq[0][1], tmp); os.replace(tmp, SAIDA / f"{gid}.png")
        if opc.get("efeito"):   # a falha de imagem do monstro glitch
            try: from efeito_glitch import no_arquivo; no_arquivo(gid, opc["efeito"])
            except Exception as e: print(f"   {gid}: sem o efeito: {type(e).__name__}: {e}", flush=True)
        publicar()
    feitas += 1; avancou = True; ruins = 0 if arq else ruins + 1
    nota = {"id": gid, "seg": round(time.time() - t1), "ok": bool(arq), "quando": round(time.time()), "seed": seed}
    contar(atual=None, feitas=estado["feitas"] + [nota])
    with open(HISTORICO, "a") as h: h.write(json.dumps(nota) + "\n")
    print(f"[{feitas}] {gid} seed={seed}{' ref=' + ref if ref else ''} {'ok' if arq else 'FALHOU'} "
          f"({(time.time() - t0) / 60:.1f} min)", flush=True)
DEPOIS.unlink(missing_ok=True)
contar(atual=None, fila=[], fim=time.time(), porque=porque)
if porque: print("   parei: " + porque, flush=True)
boas = sum(n["ok"] for n in estado["feitas"])
if boas: avisar("Imagens prontas", f"{boas} {'imagem' if boas == 1 else 'imagens'} em {tempo(time.time() - t0)}. Já {'está' if boas == 1 else 'estão'} no jogo.")
if ruins >= 3: avisar("A geração parou", "Três imagens seguidas falharam. O motivo está em logs/comfyui.log")
