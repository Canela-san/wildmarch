# Junta a ficha fixa de um personagem com a cena, sem contradição. A ficha diz como ele costuma estar (expressão calma,
# espada no cinto, trança); se a cena diz outra coisa, vale a cena. Pedir as duas faz sair braço a mais, duas armas ou rosto trocado.
import re

R = lambda *p: re.compile("|".join(p), re.I)
ARMA = {
    "espada": R(r"\b(?:short|long|broad|great|curved|two-handed )?swords?\b", r"\bsaber\b", r"\brapier\b", r"\bkatana\b", r"\bblades?\b"),
    "arco": R(r"\b(?:long|short)?bow\b(?! limbs)", r"\bcrossbow\b", r"\barrow\b"), "adaga": R(r"\bdaggers?\b", r"\bknife\b", r"\bknives\b"),
    "machado": R(r"\b(?:battle|great)?axes?\b"), "lança": R(r"\bspears?\b", r"\bpolearm\b", r"\bhalberd\b", r"\bpitchfork\b"),
    "maça": R(r"\bmace\b", r"\b(?:war)?hammer\b", r"\bclub\b"), "cajado": R(r"\bstaff\b", r"\bwand\b")}
GUARDADA = R(r"\bquiver\b", r"\bempty scabbard\b")
MAOS = R(r"\b(?:holding|carrying|stirring|drawing|aiming|nocking|reading|writing|playing|pouring|kneading|touching|petting|sharpening|drinking|eating|cooking|reaching|pointing|waving|"
         r"hugging|washing|sewing|cleaning|bandaging|counting|gripping|fletching|throwing|swinging|stirring|picking|offering|examining|tying)\b",
         r"\bhands? (?:on|over|behind|around)\b", r"\b(?:crossed arms|arms crossed|arm wrestling|outstretched|open palm|raised hand|drinking contest|clenched)\b")
ROSTO = R(r"\b(?:calm|serene|stoic|expressionless|blank) ?(?:expression|smile|face)?\b", r"\b(?:\w+ )?(?:smile|smiling|smirk|smirking|grin|grinning|pout|scowl|glare|glaring|frown|frowning)\b(?! \w+ on)",
          r"\b(?:angry|furious|annoyed|crying|tears|sad|sobbing|scared|terrified|panicking|laughing|worried|determined|embarrassed|sarcastic expression|bitter expression|nervous expression|surprised)\b")
CABELO = R(r"\b(?:single|twin|side|low|high|messy|loose|long)? ?(?:braids?|ponytail|twintails|bun)\b", r"\bhair (?:down|pulled back|bun)\b", r"\b(?:loose|flowing) hair\b")
PENTEADO_CENA = R(r"\bhair down\b", r"\b(?:loose|flowing) hair\b", r"\bhair bun\b", r"\bponytail\b", r"\bbraids?\b")
OUTROS = R(r"\bcrowd\b", r"\b(?:villagers|bandits|soldiers|guards|goblins|others|people|children) (?:behind|around|in background|with)\b", r"\bangry villagers\b", r"\bgoblins behind\b")
partir = lambda t: [x.strip() for x in t.split(",") if x.strip()]

PES = R(r"\b(?:boots|shoes|sandals|barefoot|peg leg)\b"); DE_CIMA = R(r"\bupper body\b", r"\bclose-?up\b", r"\bportrait\b")

def vestir(corpo, roupa):
    """Roupa de uma cena só. Se ela traz outro penteado, o de sempre sai."""
    if any(PENTEADO_CENA.search(t) for t in partir(roupa)): corpo = ", ".join(t for t in partir(corpo) if not CABELO.search(t))
    return f"{corpo}, {roupa}"

def ajustar(quem, cena):
    """Devolve o pedido inteiro. Da ficha saem a arma, a expressão e o penteado que a cena já define."""
    q, c = partir(quem), partir(cena); arma = lambda t: any(r.search(t) for r in ARMA.values()) and not GUARDADA.search(t)
    if any(arma(t) or MAOS.search(t) for t in c): q = [t for t in q if not arma(t)]
    if any(ROSTO.search(t) for t in c): q = [t for t in q if not ROSTO.search(t)]
    if any(PENTEADO_CENA.search(t) for t in c): q = [t for t in q if not CABELO.search(t)]
    if any(DE_CIMA.search(t) for t in c): q = [t for t in q if not PES.search(t)]     # bota no pedido abre o corte
    if q and q[0] == "1boy" and "male focus" not in q: q.insert(1, "male focus")      # sem isto, homem de avental ou de cabelo comprido sai mulher
    solo = [] if q and re.match(r"[2-9](?:girls|boys)|multiple", q[0]) else ["solo focus" if any(OUTROS.search(t) for t in c) else "solo"]
    return ", ".join(dict.fromkeys(q + solo + c))

if __name__ == "__main__":      # python3 pedidos.py  -> confere a regra
    A = "1girl, adult woman, single braid, hair pulled back, green eyes, calm expression, leather armor, belt with short sword"
    H = "1boy, middle-aged man, warm smile, white miller apron, mace"
    def ok(nome, v): print(("ok   " if v else "ERRO ") + nome); return v
    p = ajustar(A, "drawing a longbow, focused, forest"); r = [ok("arco tira a espada do cinto", "sword" not in p), ok("sem rosto na cena, o rosto da ficha fica", "calm expression" in p)]
    p = ajustar(A, "standing in the rain, sad eyes, hair down"); r += [ok("rosto da cena vence", "calm" not in p), ok("penteado da cena vence", "braid" not in p and "hair down" in p), ok("mãos livres: a espada fica no cinto", "sword" in p)]
    p = ajustar(H, "holding a coil of rope, dark cellar"); r += [ok("homem leva male focus", p.startswith("1boy, male focus")), ok("mãos ocupadas tiram a maça", "mace" not in p)]
    r += [ok("vestido com cabelo solto", "ponytail" not in vestir("1girl, brown hair, low ponytail", "blue dress, hair down")), ok("corte de cima sem bota", "boots" not in ajustar(A + ", leather boots", "reading, upper body"))]
    r += [ok("com gente em volta, solo focus", "solo focus" in ajustar(H, "giving a speech, crowd in background")), ok("sem repetir", ajustar(H, "warm smile").count("warm smile") == 1)]
    raise SystemExit(0 if all(r) else 1)
