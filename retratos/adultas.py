# Diz se uma imagem é adulta e de que tipo, pelas etiquetas do próprio pedido (e não pelo nome do id). Assim uma linha nova,
# ou uma imagem criada pelo /cena, já entra na regra certa: só aparece em cena que combina (rpg-imagens/intimo.js).
#   ''           comum
#   'sensual'    sedução, beijo, roupa íntima
#   'sexo'       cena íntima
#   'cativeiro'  cativeiro e violência
import re
EXPLICITO = re.compile(r"\b(?:nsfw|explicit|nude|naked|nipples?|sex|vaginal|pussy|penis|cum|topless(?! male)|breasts (?:out|exposed)|bare breasts)\b", re.I)
from pessoal import ADULTAS_POR_ID as IDS, PRESO   # só existem se você tem linhas suas em privado/


def adulta(item):
    gid, pedido = item[0], item[5]
    for tipo, comeco in IDS.items():
        if gid.startswith(comeco): return tipo
    if not EXPLICITO.search(pedido): return ""
    if PRESO and PRESO.search(pedido): return "cativeiro"
    return "sexo" if re.search(r"\b(?:explicit|sex|vaginal|penis|cum)\b", pedido, re.I) else "sensual"
