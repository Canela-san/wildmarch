#!/usr/bin/env python3
# Procura contradições nos pedidos do galeria.py: as que fazem sair braço a mais, duas armas, rosto trocado ou corte errado.
# Uso: python3 revisar_pedidos.py            resumo e lista
#      python3 revisar_pedidos.py mira3 ...  só esses ids
import re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from galeria import GALERIA
from pessoal import minha   # as suas linhas: não mexo
R = lambda *p: re.compile("|".join(p), re.I)
ARMA = {
    "espada": R(r"\b(?:short|long|broad|great|curved|two-handed )?sword\b", r"\bsaber\b", r"\brapier\b", r"\bkatana\b", r"\bblade\b"),
    "arco": R(r"\blongbow\b", r"\bbow \(weapon\)", r"\bshort ?bow\b", r"\baiming an arrow\b", r"\bholding a? ?bow\b"),
    "besta": R(r"\bcrossbow\b"), "adaga": R(r"\bdaggers?\b", r"\bknife\b", r"\bknives\b"), "machado": R(r"\b(?:battle|great)?axe\b"),
    "lança": R(r"\bspear\b", r"\bpolearm\b", r"\bhalberd\b", r"\bpitchfork\b"), "maça": R(r"\bmace\b", r"\bwarhammer\b", r"\bhammer\b", r"\bclub\b"), "cajado": R(r"\bstaff\b", r"\bwand\b")}
GUARDADA = R(r"\bsheath", r"\bscabbard", r"\bon (?:her|his) (?:back|hip|belt)", r"\bquiver\b", r"\bstrapped")
MAOS = R(r"\bholding\b", r"\bcarrying\b", r"\bstirring\b", r"\bdrawing a\b", r"\baiming\b", r"\breading\b", r"\bwriting\b", r"\bplaying\b", r"\bpouring\b", r"\bkneading\b", r"\bhand on\b", r"\bhands on\b", r"\bcrossed arms\b",
         r"\barms crossed\b", r"\barm wrestling\b", r"\btouching\b", r"\bpetting\b", r"\bsharpening\b", r"\bdrinking\b", r"\beating\b", r"\bcooking\b", r"\breaching\b", r"\bpointing\b", r"\bwaving\b", r"\bhugging\b", r"\bhand over\b", r"\bwashing\b", r"\bsewing\b", r"\bcleaning\b", r"\bbandaging\b")
ROSTO = {"calmo": R(r"\bcalm\b", r"\bexpressionless\b", r"\bserene\b", r"\bstoic\b", r"\bblank expression\b"), "riso": R(r"\blaughing\b", r"\bgrin\w*\b", r"\bsmil\w+\b", r"\bsmile\b", r"\bsmirk\w*\b"),
         "raiva": R(r"\bangry\b", r"\bfurious\b", r"\bannoyed\b", r"\bscowl\w*\b", r"\bglar\w+\b", r"\bfrown\w*\b"), "choro": R(r"\bcrying\b", r"\btears\b", r"\bsad\b", r"\bsobbing\b"), "medo": R(r"\bscared\b", r"\bterrified\b", r"\bfear\b", r"\bpanic\w*\b")}
CORTE = [R(r"\bclose-?up\b", r"\bportrait\b", r"\bface focus\b"), R(r"\bupper body\b"), R(r"\bcowboy shot\b"), R(r"\bfull body\b"), R(r"\bwide shot\b", r"\bvery wide shot\b")]
CABELO = [R(r"\b(?:single|twin|side|messy|loose|long)? ?braids?\b"), R(r"\bponytail\b"), R(r"\bbun\b"), R(r"\bhair down\b", r"\bloose hair\b", r"\bflowing hair\b"), R(r"\btwintails\b")]

def revisar(g):
    pos = g[5]; tags = [t.strip() for t in pos.split(",") if t.strip()]; p = []
    gente = re.search(r"\b(?:[2-6]\+?(?:girls|boys|people)|multiple (?:girls|boys|others)|1boy, 1girl|1girl, 1boy|facing another|goblin|bandit|others|crowd)\b", pos)
    soltas = {n: [t for t in tags if r.search(t) and not GUARDADA.search(t)] for n, r in ARMA.items()}; soltas = {n: t for n, t in soltas.items() if t}
    if len(soltas) > 1 and not gente: p.append(("ARMAS", " + ".join(t[0] for t in soltas.values())))
    mao = [t for t in tags if MAOS.search(t)]; cinto = [t for ts in soltas.values() for t in ts if not MAOS.search(t)]
    if not gente and cinto and [t for t in mao if t not in cinto]: p.append(("MAOS", f"{cinto[0]}  x  {next(t for t in mao if t not in cinto)}"))
    if not gente and len(mao) > 2: p.append(("MUITA ACAO", " + ".join(mao[:4])))
    r = {n: next((t for t in tags if x.search(t)), None) for n, x in ROSTO.items()}; r = {n: t for n, t in r.items() if t}
    if not gente and len(set(r.values())) > 1: p.append(("ROSTO", " + ".join(r.values())))
    c = [next((t for t in tags if x.search(t)), None) for x in CORTE]; c = [t for t in c if t]
    if len(c) > 1: p.append(("CORTE", " + ".join(c)))
    if re.search(r"\bupper body|close-?up|portrait\b", pos) and re.search(r"\b(?:boots?|feet|footprints|legs|kneeling|barefoot|walking|running|riding)\b", pos): p.append(("CORTE", "corte de cima com pernas/pés no pedido"))
    h = [next((t for t in tags if x.search(t)), None) for x in CABELO]; h = [t for t in h if t]
    if not gente and len(h) > 1: p.append(("CABELO", " + ".join(h)))
    if re.search(r"\bnight\b", pos) and re.search(r"\b(?:sunlight|daylight|noon|afternoon|morning light|sunset|sunrise|dawn)\b", pos): p.append(("LUZ", "noite e dia"))
    if "solo" in tags and gente and tags[0] not in ("goblin", "hobgoblin") and not re.search(r"goblin king|bandit camp", pos): p.append(("SOLO", f"solo com {gente.group(0)}"))
    rep = {t for t in tags if tags.count(t) > 1}
    if rep: p.append(("REPETIDA", ", ".join(sorted(rep))))
    if len(tags) > 34: p.append(("LONGO", f"{len(tags)} tags"))
    return p

if __name__ == "__main__":
    so = set(sys.argv[1:]); n = {}; tem = {x.stem for x in (Path(__file__).resolve().parent / "galeria").glob("*.png")}
    for g in GALERIA:
        if (so and g[0] not in so) or minha(g[0]): continue
        for tipo, d in revisar(g): n.setdefault(tipo, []).append((g[0], d))
    for tipo, l in sorted(n.items(), key=lambda x: -len(x[1])):
        print(f"\n== {tipo}: {len(l)}"); [print(f"  {'*' if i in tem else ' '} {i:14} {d}") for i, d in l]
    print(f"\n{len({i for l in n.values() for i, _ in l})} pedidos com algo a olhar (* = imagem já feita)")
