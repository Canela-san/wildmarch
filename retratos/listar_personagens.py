#!/usr/bin/env python3
# Escreve PERSONAGENS.md a partir do PERS e do CAN do galeria.py (rode de novo depois de mudar um personagem).
import sys
from pathlib import Path
AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
import galeria as g
titulo = {x[0]: (x[2], x[3]) for x in g.GALERIA}
L = ["# Aparência dos personagens", "",
 "Arquivo gerado por `listar_personagens.py` a partir do `PERS` e do `CAN` no `galeria.py`. Não edite aqui:",
 "edite no `galeria.py` e rode `python3 retratos/listar_personagens.py`.", "",
 "## Como a aparência fica igual", "",
 "1. **Uma descrição por personagem** (`a` no `PERS`): idade e corpo, rosto, cabelo, olhos, marcas e roupa de sempre.",
 "   O retrato base e todos os extras usam exatamente essa descrição.",
 "2. **IP-Adapter:** está instalado mas desligado, porque as descrições detalhadas já bastam e ele lavava as cores.",
 "   Para forçar numa imagem, ponha `{\"ref\": \"<id do retrato>\"}` nas opções da linha.",
 "3. **Se o retrato base saiu ruim**, apague `galeria/<id>.png` e os extras dele: o base é refeito e os extras",
 "   esperam por ele.", "",
 "## Retrato novo de um personagem que já existe", "",
 "O jeito mais fácil é acrescentar uma linha no `x` dele dentro do `PERS`:", "",
 "```python", '"maddy": dict(a="...", base="...",',
 '    x=[...,', '       ("dancing at the harvest festival, flower crown, night, lanterns, cowboy shot", ["festival", "dance"])]),', "```", "",
 "O primeiro texto é a cena (a descrição já entra sozinha); a lista são as palavras que precisam aparecer na",
 "resposta (`[]` = pode aparecer em qualquer cena com o nome). O id sai sozinho: `maddy2`, `maddy3`...", "",
 "Numa linha escrita à mão, use a descrição e a referência assim (a linha precisa ficar num `GALERIA += [...]` depois do `PERS`, no fim do arquivo):", "",
 "```python", '("maddy_festa", "npc", "Maddy", ["Maddy"], ["festival"],',
 ' f"{PERS[\'maddy\'][\'a\']}, solo, dancing at the harvest festival, cowboy shot",',
 ' {"grupo": "maddy", "repetir": 15, "ref": "maddy"}),', "```", "",
 "Para trocar a roupa numa cena, escreva a roupa nova na cena; a referência mantém o rosto e o cabelo.", "",
 "## Canela (você)", "", "Atalho `CAN` (sem referência: a descrição já sai igual ao perfil):", "", "```", g.CAN, "```", "",
 "Para imagem só dele, ponha `solo` depois do `CAN`.", ""]
def bloco(pid, p):
    t, k = titulo.get(pid, (p.get("t", pid), p.get("k", [])))
    L.extend([f"### {t}  (`{pid}`)", "", f"- **Palavras-chave:** {', '.join(f'`{c}`' for c in k)}",
              f"- **Aparência (`a`):** `{p['a']}`", f"- **Retrato base:** `{p['base']}`"])
    if "c" in p:
        L.append(f"- **Rosto e corpo (`c`, usado nas cenas com outra roupa):** `{p['c']}`")
    for n, (cena, req, *roupa) in enumerate(p["x"], 2):
        L.append(f"- **Extra `{pid}{n}`:** `{cena}`" + (f" (roupa: `{roupa[0]}`)" if roupa else "")
                 + (f" — aparece com: {', '.join(req)}" if req else " — qualquer cena"))
    L.append("")
L += ["## Perto de você (Greywater, a floresta e os arredores)", ""]
for pid, p in g.PERS.items():
    if not p.get("longe"): bloco(pid, p)
L += ["## Longe (outras regiões)", ""]
for pid, p in g.PERS.items():
    if p.get("longe"): bloco(pid, p)
(AQUI / "PERSONAGENS.md").write_text("\n".join(L))
print(f"PERSONAGENS.md: {len(g.PERS)} personagens")

# Aparências para o comando /cena do jogo (o modelo copia estas tags quando o personagem aparece na imagem).
import json
ap = [{"nomes": ["Canela", "{{user}}"], "a": g.CAN}]
for pid, p in g.PERS.items():
    t, k = titulo.get(pid, (p.get("t", pid), p.get("k", [])))
    ap.append({"nomes": list(k), "a": p["a"]})
dest = AQUI.parent / "jogo/extensoes/rpg-cena"
dest.mkdir(parents=True, exist_ok=True)
(dest / "aparencias.json").write_text(json.dumps(ap, ensure_ascii=False, indent=1))
print(f"aparencias.json: {len(ap)} personagens")
