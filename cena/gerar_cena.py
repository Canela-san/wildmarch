#!/usr/bin/env python3
# Gera, durante o jogo, a fila de imagens pedida pelo comando /cena do SillyTavern.
# Desliga o modelo do jogo (a placa de vídeo não aguenta os dois), liga o ComfyUI, gera a fila, salva cada imagem
# na galeria (com as palavras-chave) e religa o jogo. O andamento fica em .run/cena.json.
# Uso (o plugin chama sozinho): gerar_cena.py <arquivo.json com {"itens": [{titulo, chaves, formato, tags}]}>
import json, os, random, shutil, signal, subprocess, sys, time, urllib.request
from pathlib import Path
RPG = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RPG / "retratos"))
from comfy_fluxo import fluxo, COMFY
RUN = RPG / ".run"; ESTADO = RUN / "cena.json"
GALERIA = RPG / "retratos/galeria"; CENAS = RPG / "retratos/cenas_do_jogo.json"
EXT = RPG / "jogo/extensoes/rpg-cena/img"; EXT.mkdir(parents=True, exist_ok=True)
URL = "/scripts/extensions/third-party/rpg-cena/img"
import config as _config
PORTA = _config.config()["PORTA_IMAGENS"]; API = f"http://127.0.0.1:{PORTA}"
# O que não pode sair nas imagens do chat. Soma com o NEGATIVO do galeria.py; o fluxo ainda acrescenta os termos contra aparência infantil.
NEGATIVO = ("lowres, bad anatomy, bad hands, text, error, missing finger, extra digits, fewer digits, cropped, "
            "worst quality, low quality, low score, bad score, average score, signature, watermark, username, ")
try:   # vale também o que estiver no NEGATIVO do retratos/galeria.py: uma lista só para todas as imagens
    from galeria import NEGATIVO as _DA_GALERIA
    _ja = {t.strip().lower() for t in NEGATIVO.split(",")}
    NEGATIVO = NEGATIVO.rstrip(", ") + "".join(f", {t.strip()}" for t in _DA_GALERIA.split(",") if t.strip() and t.strip().lower() not in _ja)
except Exception as e: print("galeria.py com erro, uso só a lista daqui:", e)

estado = {"estado": "começando", "total": 0, "feitas": [], "msg": ""}
def salvar(**kw):
    estado.update(kw); ESTADO.write_text(json.dumps(estado, ensure_ascii=False))

def pid(nome):
    try: return int((RUN / f"{nome}.pid").read_text())
    except Exception: return None

def vivo(p):
    try: os.kill(p, 0); return True
    except Exception: return False

def comfy_ok():
    try: urllib.request.urlopen(API + "/system_stats", timeout=3); return True
    except Exception: return False

def main():
    pedido = json.loads(Path(sys.argv[1]).read_text())
    itens = pedido["itens"]; salvar(total=len(itens))
    # 1) libera a placa de vídeo: para a geração da galeria (se houver) e o modelo do jogo
    salvar(estado="trocando", msg="desligando o modelo do jogo")
    if (RUN / "galeria.pid").exists() and vivo(pid("galeria") or -1):
        subprocess.run([str(RPG / "scripts/imagens.sh"), "parar"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    k = pid("koboldcpp")
    if k and vivo(k):
        os.kill(k, signal.SIGTERM)
        for _ in range(40):
            if not vivo(k): break
            time.sleep(0.5)
    (RUN / "koboldcpp.pid").unlink(missing_ok=True)
    # 2) liga o ComfyUI
    salvar(msg="ligando o gerador de imagens")
    if not comfy_ok():
        log = open(RPG / "logs/comfyui.log", "w")
        p = subprocess.Popen(["uv", "run", "--no-project", "main.py", "--listen", "127.0.0.1", "--port", PORTA, "--disable-dynamic-vram",
                              "--preview-method", "none"], cwd=COMFY, stdout=log, stderr=log, stdin=subprocess.DEVNULL,
                             start_new_session=True, env={**os.environ, "RPG_GALERIA": "1"})
        (RUN / "comfyui.pid").write_text(str(p.pid))
        for _ in range(120):
            if comfy_ok(): break
            time.sleep(2)
    # 3) gera a fila
    cenas = json.loads(CENAS.read_text()) if CENAS.exists() else []
    for n, it in enumerate(itens, 1):
        salvar(estado="gerando", msg=f"imagem {n} de {len(itens)}: {it['titulo']}")
        retrato = it.get("formato") == "portrait"
        w, h = (832, 1216) if retrato else (1216, 832)
        gid = f"j_{time.strftime('%Y%m%d_%H%M%S')}_{n}"
        corpo = json.dumps({"prompt": fluxo(it["tags"], w, h, random.randint(1, 99999), f"cena_{gid}", negativo=NEGATIVO)}).encode()
        try:
            r = json.load(urllib.request.urlopen(urllib.request.Request(API + "/prompt", corpo, {"Content-Type": "application/json"})))
            while True:
                hist = json.load(urllib.request.urlopen(f"{API}/history/{r['prompt_id']}"))
                if r["prompt_id"] in hist: break
                time.sleep(3)
            arq = [(i["subfolder"], i["filename"]) for o in hist[r["prompt_id"]]["outputs"].values() for i in o.get("images", [])]
            if not arq: raise RuntimeError("o gerador não devolveu imagem")
        except Exception as e:
            estado["feitas"].append({"titulo": it["titulo"], "erro": str(e)}); salvar(); continue
        png = GALERIA / f"{gid}.png"
        shutil.move(COMFY / "output" / arq[0][0] / arq[0][1], png)
        from PIL import Image
        im = Image.open(png).convert("RGB"); im.thumbnail((1216, 1216)); im.save(EXT / f"{gid}.jpg", quality=88)
        cenas.append({"id": gid, "tipo": "npc" if retrato else "cena", "titulo": it["titulo"],
                      "chaves": it.get("chaves") or [], "pedido": it["tags"]})
        CENAS.write_text(json.dumps(cenas, indent=1, ensure_ascii=False))
        estado["feitas"].append({"id": gid, "titulo": it["titulo"], "url": f"{URL}/{gid}.jpg", "tags": it["tags"]}); salvar()
    # 4) desliga o gerador e religa o jogo
    salvar(estado="voltando", msg="religando o modelo do jogo (1 a 2 minutos)")
    # só o que foi ligado daqui: um ComfyUI de outro projeto fica como está
    for x in subprocess.run(["pgrep", "-f", f"main.py --listen 127.0.0.1 --port {PORTA}"], capture_output=True, text=True).stdout.split():
        try:
            if b"RPG_GALERIA=1" in Path(f"/proc/{x}/environ").read_bytes().split(b"\0"): os.kill(int(x), signal.SIGTERM)
        except OSError: pass
    (RUN / "comfyui.pid").unlink(missing_ok=True)
    time.sleep(3)
    subprocess.run([str(RPG / "scripts/jogar.sh"), "--sem-navegador"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    salvar(estado="pronto", msg="pronto")

if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        salvar(estado="erro", msg=str(e))
        subprocess.run([str(RPG / "scripts/jogar.sh"), "--sem-navegador"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
