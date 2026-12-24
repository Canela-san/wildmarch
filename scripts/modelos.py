#!/usr/bin/env python3
"""Escolhe, baixa e mede os modelos do jogo. O comando `wildmarch modelo` chama este arquivo.

  modelos.py                       mostra o que está escolhido e o que existe no catálogo
  modelos.py narrador NOME|ARQUIVO troca quem narra (nome do catálogo, ou o caminho de um .gguf)
  modelos.py fundo NOME|narrador   troca quem faz o resumo da história
  modelos.py imagens NOME          troca quem desenha
  modelos.py baixar [PAPEL]        baixa o que falta (narrador, fundo, imagens; sem nada: narrador e fundo)
  modelos.py novo NOME URL         põe um modelo novo no catálogo, só na sua máquina
Usados pelos scripts: caminho PAPEL | opcoes PAPEL | anotar
"""
import json, os, re, shutil, subprocess, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import config as C, gguf

PAPEIS = {"narrador": ("NARRADOR", "texto"), "fundo": ("FUNDO", "texto"), "imagens": ("IMAGENS", "imagens")}
gb = lambda n: f"{n / 2**30:.1f} GB"


def escolha(papel):
    """(apelido, ficha do catálogo). Um caminho de arquivo também vale: vira uma ficha na hora."""
    chave, tipo = PAPEIS[papel]; nome = C.config().get(chave, "")
    if papel == "fundo" and nome in ("", "narrador"): return escolha("narrador")
    if "/" in nome or nome.endswith((".gguf", ".safetensors")): return Path(nome).stem, {"NOME": Path(nome).stem, "ARQUIVO": nome}
    cat = C.catalogo(tipo)
    if nome not in cat: sys.exit(f"O modelo '{nome}' não está em config/catalogo/{tipo}. Veja a lista com: wildmarch modelo")
    return nome, cat[nome]


def caminho(papel):
    f = Path(escolha(papel)[1]["ARQUIVO"]).expanduser()
    if f.is_absolute(): return f
    return (C.comfyui() / "models/checkpoints" / f) if papel == "imagens" else C.MODELOS / f


def separado():
    """O modelo de fundo é outro, e precisa do próprio servidor?"""
    return caminho("fundo") != caminho("narrador")


def vram():
    try: return int(subprocess.run(["nvidia-smi", "--query-gpu=memory.total", "--format=csv,noheader,nounits"], capture_output=True, text=True, timeout=10).stdout.split()[0])
    except Exception: return 0


def nucleos():
    try: return len(set(re.findall(r"^(\d+,\d+)$", subprocess.run(["lscpu", "-p=core,socket"], capture_output=True, text=True).stdout, re.M))) or os.cpu_count() or 4
    except Exception: return os.cpu_count() or 4


def calcular(f, placa, contexto):
    """Quanto do modelo vai para a placa de vídeo. As contas foram medidas numa GTX 1060 de 6 GB (veja docs/MODELOS.md)."""
    por = f["mib"] / max(1, f["camadas"])
    if not placa: return ["--gpulayers", "0"]
    if f["moe"]:   # nos MoE só os especialistas ficam na RAM: o resto, que trabalha em toda palavra, cabe na placa
        cabe = int((placa - (1100 + 0.051 * contexto) - 0.08 * f["mib"]) // (0.92 * por)); fora = max(0, f["camadas"] - max(0, cabe))
        return ["--gpulayers", "99"] + (["--moecpu", str(fora)] if fora else [])
    cabe = int((placa - 650) // (por + 0.002 * contexto)); return ["--gpulayers", str(99 if cabe > f["camadas"] else max(0, cabe)), "--quantkv", "q8_0"]


def opcoes(papel):
    """Os argumentos do KoboldCpp, um por linha."""
    c = C.config(); arq = caminho(papel); ctx = int(c["CONTEXTO"]) if papel == "narrador" else 8192; placa = vram()
    if placa: motor = ["--usecuda"]
    elif shutil.which("vulkaninfo") or Path("/dev/kfd").exists(): motor = ["--usevulkan"]
    else: motor = []
    if papel == "narrador" and c.get("OPCOES_NARRADOR"): extra = c["OPCOES_NARRADOR"].split()
    elif papel == "fundo" and separado(): extra = ["--gpulayers", "0"]   # a placa é do narrador; o de fundo roda no processador
    elif motor == ["--usevulkan"]: extra = ["--gpulayers", "-1"]
    else: extra = calcular(gguf.ficha(arq), placa, ctx)
    return ["--model", str(arq), *motor, *extra, "--contextsize", str(ctx), "--threads", str(nucleos()), "--usemmap"]


def anotar():
    """Diz ao jogo o formato de conversa de cada modelo ligado (.run/modelos.json) e onde está o de fundo (backend.json)."""
    c = C.config(); base = "http://127.0.0.1:"; x = {}
    for papel, porta in (("narrador", c["PORTA_NARRADOR"]), *([("fundo", c["PORTA_FUNDO"])] if separado() else [])):
        f = gguf.ficha(caminho(papel)); x[base + porta] = {"modelo": caminho(papel).name, "formato": escolha(papel)[1].get("FORMATO") or f["formato"], "pensa": f["pensa"]}
    (C.RAIZ / ".run").mkdir(exist_ok=True); (C.RAIZ / ".run/modelos.json").write_text(json.dumps(x, ensure_ascii=False, indent=1))
    (C.RAIZ / "jogo/extensoes/rpg-ajustes/backend.json").write_text(json.dumps({"contexto": int(c["CONTEXTO"]), **({"fundo": base + c["PORTA_FUNDO"]} if separado() else {})}))


def baixar(papel):
    nome, f = escolha(papel); destino = caminho(papel)
    if destino.exists(): print(f"  {f['NOME']}: já está aqui"); return True
    if not f.get("URL"): print(f"  {nome}: o arquivo {destino} não existe, e não sei de onde baixar"); return False
    destino.parent.mkdir(parents=True, exist_ok=True); parte = destino.with_name(destino.name + ".parte")
    livre = shutil.disk_usage(destino.parent).free
    try: tam = int(subprocess.run(["curl", "-sIL", f["URL"]], capture_output=True, text=True).stdout.lower().split("content-length:")[-1].split()[0])
    except (IndexError, ValueError): tam = 0
    if tam and tam - (parte.stat().st_size if parte.exists() else 0) > livre: print(f"  {f['NOME']} tem {gb(tam)} e só há {gb(livre)} livres no disco"); return False
    print(f"  baixando {f['NOME']}{f' ({gb(tam)})' if tam else ''}. Pode interromper: ele continua de onde parou.")
    r = subprocess.run(["curl", "-fL", "--retry", "5", "-C", "-", "-o", str(parte), f["URL"]]).returncode
    if r or (tam and parte.stat().st_size != tam): print("  o download não terminou. Rode de novo para continuar."); return False
    parte.rename(destino); return True


def listar():
    c = C.config(); papeis = {"narrador": "narra a história", "fundo": "resume a história", "imagens": "desenha"}
    print("Escolhidos:")
    for p, oque in papeis.items():
        n, f = escolha(p); igual = p == "fundo" and not separado()
        print(f"  {p:<9} {'o mesmo do narrador' if igual else f.get('NOME', n)}{'' if caminho(p).exists() or igual else '   (falta baixar: wildmarch modelo baixar ' + p + ')'}   ({oque})")
    for tipo, papel in (("texto", "narrador"), ("imagens", "imagens")):
        print(f"\nCatálogo de {tipo}:")
        for n, f in C.catalogo(tipo).items(): print(f"  {n:<18} {f.get('NOME', '')}{'  — ' + f['NOTA'] if f.get('NOTA') else ''}")
    print("\nTrocar:  wildmarch modelo narrador NOME     (ou o caminho de um arquivo .gguf)\nNovo:    wildmarch modelo novo NOME LINK_DO_GGUF")


def trocar(papel, nome):
    chave, tipo = PAPEIS[papel]
    if papel == "fundo" and nome == "narrador": C.gravar(chave, nome); print("  o resumo volta a usar o modelo que narra"); return
    if nome not in C.catalogo(tipo):
        f = Path(nome).expanduser().resolve()
        if not f.exists(): sys.exit(f"Não achei '{nome}' no catálogo, nem como arquivo. Veja a lista com: wildmarch modelo")
        nome = str(f)
    C.gravar(chave, nome); f = caminho(papel); print(f"  {papel}: {escolha(papel)[1].get('NOME', nome)}")
    if not f.exists(): print(f"  ainda não está no disco. Para baixar: wildmarch modelo baixar {papel}"); return
    if tipo == "texto":
        g = gguf.ficha(f); ram = os.sysconf("SC_PAGE_SIZE") * os.sysconf("SC_PHYS_PAGES") / 2**20
        print(f"  formato de conversa: {g['formato']} | {g['camadas']} camadas{' (MoE)' if g['moe'] else ''} | {g['mib'] / 1024:.1f} GB")
        if g["mib"] > ram + vram() - 3000: print("  Atenção: ele é maior do que a memória livre deste computador. Procure uma versão menor (IQ3, Q3).")
        if g["contexto"] and g["contexto"] < int(C.config()["CONTEXTO"]): print(f"  Atenção: ele só lê {g['contexto']} tokens. Ponha CONTEXTO={g['contexto']} em config/local.conf.")
    print("  vale na próxima vez que o jogo ligar: wildmarch jogar" if tipo == "texto" else "  vale na próxima geração de imagens")


def novo(nome, url):
    if not re.fullmatch(r"[\w.-]+", nome): sys.exit("O nome só pode ter letras, números, ponto e traço.")
    arq = url.split("?")[0].rstrip("/").split("/")[-1]; tipo = "texto" if arq.endswith(".gguf") else "imagens" if arq.endswith(".safetensors") else None
    if not tipo: sys.exit("O link precisa terminar em .gguf (texto) ou .safetensors (imagens).")
    f = C.RAIZ / "config/catalogo" / tipo / f"{nome}.local.conf"; base = {} if tipo == "texto" else C.catalogo("imagens")["animagine-xl-4"]
    ficha = {**base, "NOME": arq.rsplit(".", 1)[0], "ARQUIVO": arq, "URL": url}; f.write_text("".join(f'{k}="{v}"\n' for k, v in ficha.items()))
    print(f"  {nome} entrou no catálogo ({f.relative_to(C.RAIZ)}).\n  Baixar e usar: wildmarch modelo {'narrador' if tipo == 'texto' else 'imagens'} {nome} && wildmarch modelo baixar {'narrador' if tipo == 'texto' else 'imagens'}")


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] == "listar": listar()
    elif a[0] in PAPEIS and len(a) == 2: trocar(*a)
    elif a[0] == "baixar": sys.exit(0 if all([baixar(p) for p in (a[1:] or ["narrador"] + (["fundo"] if separado() else []))]) else 1)
    elif a[0] == "novo" and len(a) == 3: novo(*a[1:])
    elif a[0] == "caminho": print(caminho(a[1]))
    elif a[0] == "opcoes": print("\n".join(opcoes(a[1])))
    elif a[0] == "separado": sys.exit(0 if separado() else 1)
    elif a[0] == "anotar": anotar()
    else: sys.exit(__doc__)
