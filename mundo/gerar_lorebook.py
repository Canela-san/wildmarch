#!/usr/bin/env python3
# Gera o lorebook "Ardenfall - Mundo" do SillyTavern a partir de lore.py.
# Uso: python3 mundo/gerar_lorebook.py   (depois aperte F5 no SillyTavern)
# Atenção: sobrescreve o lorebook; edições feitas pela tela do SillyTavern se perdem. Edite lore.py.
import json, sys
from collections import Counter
from pathlib import Path
AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
from lore import ENTRADAS
from trocas import aplicar
import re

# Os arcos das companheiras ("GM: Sela's arc") saem do lorebook: a extensão rpg-estado solta um passo por vez.
ENTRADAS = [e for e in ENTRADAS if not re.match(r"GM: .+ arc$", e[0])]
# As skills e os inimigos também não vão para o lorebook: a extensão consulta skills.json e bestiario.json e põe no
# prompt só o que está em cena. Por isso as duas listas podem crescer sem ocupar a memória do modelo.

DESTINO = AQUI.parent / "SillyTavern/data/default-user/worlds/Ardenfall - Mundo.json"
BASE = {"keysecondary": [], "constant": False, "selective": True, "order": 100, "position": 4, "disable": False,
        "addMemo": True, "group": "", "groupOverride": False, "groupWeight": 100, "sticky": 2, "cooldown": 0,
        "delay": 0, "probability": 100, "depth": 1,   # logo antes da sua mensagem: o histórico fica intacto e o modelo não o relê
        "useProbability": True, "role": 0, "vectorized": False,
        "excludeRecursion": False, "preventRecursion": True, "delayUntilRecursion": False, "scanDepth": None,
        "caseSensitive": None, "matchWholeWords": None, "useGroupScoring": None, "automationId": ""}
entries = {}
# Item com 5º campo: chaves secundárias. A entrada só entra quando aparece uma chave principal E uma secundária.
for uid, (titulo, chaves, texto, sticky, *sec) in enumerate(ENTRADAS):
    entries[str(uid)] = dict(BASE, uid=uid, displayIndex=uid, comment=titulo, key=list(chaves), content=texto, sticky=sticky,
                             keysecondary=list(sec[0]) if sec else [], selectiveLogic=0)
DESTINO.write_text(json.dumps(aplicar({"entries": entries}), indent=4, ensure_ascii=False))
palavras = sum(len(e[2].split()) for e in ENTRADAS)
rep = [k for k, n in Counter(k.lower() for e in entries.values() if not e["keysecondary"] for k in e["key"]).items() if n > 1]
print(f"{len(entries)} entradas, {palavras} palavras. Chaves em mais de uma entrada: {rep or 'nenhuma'}")
