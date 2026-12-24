# Legenda de cada imagem: a frase que a extensão compara com a narração para saber se a imagem combina com a cena.
# Sai sozinha do pedido (sem a aparência e sem as palavras de câmera). Se uma legenda ficar ruim, escreva outra no
# próprio item do galeria.py: {"legenda": "a man hiding from wolves in a cave"}.
import re
import galeria as G
from adultas import adulta

TECNICA = set("""action, dynamic pose, dynamic angle, motion blur, cowboy shot, upper body, full body, wide shot, close-up, macro, solo,
scenery, no humans, depth of field, from behind, from side, from above, from below, profile, facing away, looking back, monster, interior,
outdoors, indoors, absurdres, masterpiece, sensitive, mature female, beautiful, multiple others, multiple girls, multiple boys, 1girl, 1boy,
2boys, 2girls, 3girls, grim, epic, horror, dramatic, guro, gore, blood splatter, size difference, looking at viewer, portrait, arthropod,
no text, adult, mature male, fantasy, monster focus, 1other, detailed background, blurry foreground, foreshortening, very wide shot,
back, pov, pov hands, solo focus, facing another, male focus, broad shoulders, flat chest, dutch angle, dramatic lighting, hands focus, still life, comedic""".replace("\n", " ").split(", "))
# As imagens adultas ficam sem legenda: quem decide a hora delas é o clima da cena (rpg-imagens/intimo.js).

def _tags(s):
    return [t.strip() for t in s.split(",") if t.strip()]

def legenda(item):
    gid, tipo, titulo, chaves, requer, pedido, *o = item
    opc = o[0] if o else {}
    if adulta(item): return ""
    if opc.get("legenda"): return opc["legenda"]
    tira = set(TECNICA) | set(_tags(G.CAN)) | set(_tags(getattr(G, "CAN_LUTA", "")))
    p = G.PERS.get(opc.get("grupo", "")) or G.PERS.get(gid)
    if p: tira |= set(_tags(p["a"])) | set(_tags(p.get("c", "")))
    cena = ", ".join(t for t in _tags(re.sub(r"[()]|:\d\.\d+", "", pedido)) if t.lower() not in tira)
    if tipo == "npc":
        return cena   # sem o nome: ele aparece em todo trecho da pessoa e faria qualquer retrato dela "combinar"
    if tipo == "batalha":
        return f"a man, {cena}" if gid[0] == "b" else f"{titulo}: {cena}"
    return f"{titulo}: {cena}"
