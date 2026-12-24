#!/usr/bin/env python3
# Atualiza a descrição e o lembrete das cartas "The System" (Narrator) e "Storyteller" e as regras gerais do mestre
# (SISTEMA) a partir de cartas.py. O nome, a abertura, o avatar e o chat de cada carta continuam iguais.
# Rode com o SillyTavern fechado no navegador (a aba aberta salva as regras antigas por cima). Depois, F5.
#   python3 mundo/atualizar_cartas.py             no seu jogo
#   python3 mundo/atualizar_cartas.py --modelos   nos modelos que o instalador usa (jogo/sillytavern), sem os seus textos
import base64, json, shutil, struct, sys, zlib
from pathlib import Path
AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
import cartas as C
from trocas import aplicar
MODELOS = "--modelos" in sys.argv
U = AQUI.parent / ("jogo/sillytavern" if MODELOS else "SillyTavern/data/default-user")
meu = (lambda t: t) if MODELOS else aplicar


def editar(nome, campos):
    arq = U / "characters" / nome; b = arq.read_bytes(); i = 8; out = [b[:8]]
    while i < len(b):
        n = struct.unpack('>I', b[i:i+4])[0]; t = b[i+4:i+8]; d = b[i+8:i+8+n]; i += 12 + n
        if t == b'tEXt':
            k, v = d.split(b'\0', 1)
            if k in (b'chara', b'ccv3'):
                j = json.loads(base64.b64decode(v)); j['data'].update(campos)
                j['data'].setdefault('extensions', {})['depth_prompt'] = {'prompt': meu(C.LEMBRETE), 'depth': 0, 'role': 'system'}
                if MODELOS: j['data'].pop('character_book', None)   # o mundo vem do lorebook, que o gerar_lorebook.py escreve
                j.update({f: campos[f] for f in campos if f in j})
                d = k + b'\0' + base64.b64encode(json.dumps(j, ensure_ascii=False).encode())
        out.append(struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff))
    arq.write_bytes(b''.join(out)); print("atualizada:", nome)

editar("The System.png", {"description": meu(C.SYSTEM_DESC)})
editar("Storyteller.png", {"description": meu(C.STORY_DESC)})
if not MODELOS: shutil.rmtree(U / "_cache/characters", ignore_errors=True)

NOME = "Game Master (uncensored)"
arq = U / "sysprompt" / f"{NOME}.json"
pre = json.loads(arq.read_text()); pre["content"] = meu(C.SISTEMA); arq.write_text(json.dumps(pre, indent=4, ensure_ascii=False))
arq = U / "settings.json"
conf = json.loads(arq.read_text()); conf["power_user"]["sysprompt"].update(name=NOME, content=meu(C.SISTEMA), enabled=True)
arq.write_text(json.dumps(conf, indent=4, ensure_ascii=False)); print("regras gerais atualizadas")
