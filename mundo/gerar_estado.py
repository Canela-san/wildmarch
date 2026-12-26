#!/usr/bin/env python3
# Gera os dados da extensão rpg-estado (a ficha controlada pelo código, as lutas, o mundo por região e o diretor das tramas):
#   regras.js      <- poder.py (ranks, porcentagens, pontos)      skills.json    <- skills.py
#   bestiario.json <- bestiario.py + bichos das regiões           narracao.json  <- narracao.py + nomes que já existem no mundo
#   mundo.json     <- regioes/*.py e lore.py (memória de cada lugar, caminhos, notícias, ganchos)
#   tramas.json    <- tramas.py + tramas das regiões + arcos das companheiras
# Uso: python3 mundo/gerar_estado.py   (depois F5 no SillyTavern)
import json, re, sys
from collections import defaultdict
from pathlib import Path
AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
from trocas import aplicar
import bestiario, lore, narracao, poder, regioes, skills, singulares, tramas
EXT = AQUI.parent / "jogo/extensoes/rpg-estado"
REG = regioes.REGIOES
erros = []

# ---------------------------------------------------------------- memória: o que vale no mundo todo e o que é de cada região
entradas = []
for t, k, x, _sticky, *sec in lore.MUNDO:
    tipo = "coracao" if t.startswith("Heart:") else "segredo" if t.startswith("GM secret") else "regra" if t.startswith("GM:") else "mundo"
    g = regioes.primeiro(t[7:]).lower() if tipo == "coracao" else None
    entradas.append({"t": t, "k": list(k), "x": x, "y": tipo, "r": [], **({"g": g} if g else {}), **({"s": list(sec[0])} if sec else {})})
for r in REG.values():
    for e in r.entradas:
        todos = "*" in e.get("tambem", [])
        entradas.append({"t": e["titulo"], "k": e["chaves"], "x": e["texto"], "y": e["tipo"], "r": ["*"] if todos else [r.id, *e.get("tambem", [])],
                         **{a: e[b] for a, b in (("em", "em"), ("g", "g"), ("s", "sec"), ("d", "depois")) if e.get(b)}})
        if e["em"] and e["em"] not in r.povoados: erros.append(f"{r.id}: '{e['titulo']}' está em '{e['em']}', que não é um povoado da região")

mundo = {
    "regioes": [{"id": r.id, "nome": r.nome, "curto": r.curto, "nomes": r.nomes_lugar, "chamam": r.chamam, "parece": r.parece, "visao": r.visao, "longe": r.longe, "perigo": r.perigo, "sem": r.sem, "capital": r.capital,
                 "povoados": [{"nome": n, **p} for n, p in r.povoados.items()], "acontece": r.acontecimentos, "ganchos": r.ganchos, "gente": r.gente_nova, "terras": r.terras, "fundos": r.fundos} for r in REG.values()],
    "entradas": entradas, "rotas": regioes.ROTAS, "noticias": sorted(regioes.NOTICIAS, key=lambda n: n["d"]),
}
arcos = [a for r in REG.values() for a in r.arcos]

# ---------------------------------------------------------------- conferência: erro de digitação aqui viraria defeito no meio do jogo
for r in REG.values():
    for g in r.ganchos:
        if g["para"] not in REG: erros.append(f"{r.id}: gancho para '{g['para']}', que não existe")
    for n, p in r.povoados.items():
        chaves = {k.lower() for e in r.entradas for k in e["chaves"]}
        for k in p["apelidos"]:
            if not any(k.lower() == c or k.lower() in c or c in k.lower() for c in chaves): erros.append(f"{r.id}/{n}: apelido aponta para '{k}', que não é palavra-chave de nada")
    for a in r.arcos:
        for e in a["estagios"]:
            if e.get("o") and e["o"] not in REG: erros.append(f"{r.id}: passo de {a['quem']} acontece em '{e['o']}', que não existe")
for f in tramas.FIOS:
    for x in f["r"] + [e["o"] for e in f["estagios"] if e.get("o")]:
        if x not in REG: erros.append(f"trama {f['id']}: região '{x}' não existe")
    nomes = set(re.findall(r"(?<!\{)\{(\w+)\}(?!\})", " ".join(e["t"] + " ".join(e["p"]) for e in f["estagios"])))
    for v in f["variantes"]:
        if nomes - set(v): erros.append(f"trama {f['id']}: falta {nomes - set(v)} em uma variante")
    if nomes and not f["variantes"]: erros.append(f"trama {f['id']}: usa {nomes} e não tem variantes")
bestiario.resistencias(skills.SKILLS)
gente_da_historia = {b["nome"] for b in bestiario.BICHOS if b.get("p")}
for onde, x in [("trama " + f["id"], f) for f in tramas.FIOS] + [("notícia '" + n["t"][:40] + "'", n) for n in regioes.NOTICIAS]:
    if x.get("q") and x["q"] not in gente_da_historia: erros.append(f"{onde}: é sobre '{x['q']}', que não está no bestiário")
for b in bestiario.BICHOS:
    for k in b["skills"]:
        if k not in skills.SKILLS: erros.append(f"{b['nome']}: a skill '{k}' não está em skills.py")
for e in entradas:
    if e.get("d") and not any(f["id"] == e["d"][0] and len(f["estagios"]) > e["d"][1] for f in tramas.FIOS): erros.append(f"{e['t']}: espera um passo que não existe na trama '{e['d'][0]}'")
for ids, onde in (([f["id"] for f in tramas.FIOS], "trama"), ([b["nome"] for b in bestiario.BICHOS], "bicho"), ([e["t"] for e in entradas], "entrada")):
    for i in {i for i in ids if ids.count(i) > 1}: erros.append(f"{onde} repetida: {i}")
donos = defaultdict(set)
for r in REG.values():
    for e in r.entradas:
        if e["tipo"] in ("gente", "quem") and e["g"]: donos[e["g"]].add(r.id)
    for n in r.gente_nova["f"] + r.gente_nova["m"]: donos[regioes.primeiro(n).lower()].add(r.id + " (nome novo)")
for n, d in donos.items():
    if len(d) > 1: erros.append(f"o nome '{n}' é de mais de uma pessoa: {sorted(d)}")
if erros:
    print("ATENÇÃO, corrija:\n  " + "\n  ".join(erros))

# ---------------------------------------------------------------- grava
# gente que já tem personalidade no mundo: não ganha carta sorteada
conhecidos = sorted({k for e in entradas if e["y"] in ("gente", "quem", "coracao", "faccao", "evento") or re.match(r"Faction|Reincarnator|Greywater:|Wildmarch:|Goblins:|Corruption|Moldehall|The Butcher|Place: The Salted Anchor", e["t"])
                     for k in e["k"] if re.match(r"[A-Z][a-z]+", k)} | {b["nome"] for b in bestiario.BICHOS if b.get("p")})
escreve = lambda nome, d: (EXT / nome).write_text(json.dumps(aplicar(d), ensure_ascii=False, indent=1))
EXT.mkdir(exist_ok=True)
js = lambda v: json.dumps(v, ensure_ascii=False)
(EXT / "regras.js").write_text(f"""// Gerado por mundo/gerar_estado.py a partir de mundo/poder.py e mundo/regioes/__init__.py. Não edite aqui.
export const RANKS = {js(poder.RANKS)};
export const NIVEL_MIN = {js(poder.NIVEL_MIN)};
export const PCT = {js(poder.PCT)};
export const DANO = {js(poder.DANO)};
export const META = {js(poder.META)};
export const PONTOS_COPIA = {poder.PONTOS_COPIA};
export const CORTE_POR_RANK = {poder.CORTE_POR_RANK};
export const DEFESA_MAX = {poder.DEFESA_MAX};
export const DEFESA_EXTRA = {poder.DEFESA_EXTRA};
export const TITULOS = {js(sorted(regioes.TITULOS))};
""")
escreve("skills.json", skills.SKILLS)
escreve("mundo.json", mundo)
escreve("bestiario.json", bestiario.BICHOS)
escreve("narracao.json", {k.lower(): getattr(narracao, k) for k in dir(narracao) if k.isupper()} | {"conhecidos": conhecidos})
escreve("tramas.json", {"fios": tramas.FIOS, "modelos": tramas.MODELOS, "segurar": tramas.SEGURAR, "arcos": arcos, "surpresas": [{"o": o, "t": t} for o, t in tramas.SURPRESAS]})
print(f"{len(REG)} regiões, {len(entradas)} assuntos, {len(regioes.ROTAS)} caminhos, {len(skills.SKILLS)} skills, {len(bestiario.BICHOS)} inimigos, "
      f"{len(tramas.FIOS)} tramas + {len(tramas.MODELOS)} moldes, {len(arcos)} arcos, {len(conhecidos)} nomes conhecidos")
