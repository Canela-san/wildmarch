# Conteúdo e limites

Wildmarch é fantasia sombria para adultos. A história tem violência, gore, tortura, escravidão, doença e morte, e o narrador não suaviza nem pula
essas cenas. O modelo padrão é uma versão sem recusas, e nada é enviado a um serviço que pudesse filtrar o texto.

Estes são todos os limites escritos no projeto, e onde cada um fica:

| Limite | Onde está |
|---|---|
| Nada com aparência infantil nas imagens. Vale sempre | `NEG_FIXO`, em `retratos/comfy_fluxo.py` |
| Conteúdo sexual envolve só adultos. Crianças existem no mundo, nunca nesse contexto | `SISTEMA`, em `mundo/cartas.py` |
| Cenas íntimas acontecem entre adultos que consentem e cortam para o preto | `mundo/cartas.py` e a ficha de romance em `mundo/lore.py` |
| O comando `/cena` desenha todo mundo vestido | `regra`, em `jogo/extensoes/rpg-cena/index.js` |
| O pacote de imagens não tem nudez nem poses de sedução | `scripts/pacote.py` |

O `NEGATIVO` do `retratos/galeria.py` trata só de qualidade, e a lista de frases que o modelo não pode escrever (`GASTAS`, em `mundo/narracao.py`) é
de clichês.

## Mudar no seu computador

Os textos do mundo são seus para editar. Para mudar sem mexer no repositório, use a pasta `privado/`, que o Git ignora: veja "Textos e imagens só seus"
em [COMO_AMPLIAR.md](COMO_AMPLIAR.md). As duas primeiras regras da tabela são parte do projeto e não aceitamos contribuições que as removam.
