# Como adicionar ou mudar imagens da galeria

As imagens que aparecem no chat (NPCs, lugares, batalhas, chefes) vêm de uma lista só:
`retratos/galeria.py`. Cada imagem é uma linha (às vezes quebrada em duas) dessa lista. O
gerador lê a lista, cria as imagens que ainda não existem e a extensão **Imagens da história** mostra
cada uma no chat quando as palavras certas aparecem numa resposta do Narrador.

Resumo do caminho:

1. Escrever ou mudar a linha no `galeria.py`.
2. Conferir se o arquivo não tem erro (comando no fim deste guia).
3. Gerar: `wildmarch imagens gerar` (pausa o jogo enquanto gera). `gerar 30` faz só as 30 primeiras da fila.
4. Quando terminar, apertar F5 no SillyTavern.

---

## 1. Onde escrever

Abra `retratos/galeria.py` em qualquer editor de texto. O arquivo tem várias listas que se
somam, cada uma começando com `GALERIA = [` ou `GALERIA += [` e terminando com `]`. Uma linha nova
pode ir dentro de qualquer uma delas, mas o mais simples é colocar **no fim da última lista, logo antes
do último `]`**.

A ordem importa só para a geração: as linhas de cima são geradas primeiro.

---

## 2. A linha completa

Uma linha tem 6 campos, separados por vírgula, dentro de parênteses, e termina com vírgula:

```python
("isolde2", "npc", "Isolde, at night", ["Isolde"], [],
 "1girl, solo, mature female, long black hair, violet eyes, teasing smile, black dress, tavern room, candlelight, upper body"),
```

| # | Campo | Exemplo | O que é |
|---|---|---|---|
| 1 | id | `"isolde2"` | Nome do arquivo da imagem. Único na lista, sem espaços nem acentos. |
| 2 | tipo | `"npc"` | Formato e jeito de aparecer no chat (ver abaixo). |
| 3 | legenda | `"Isolde, at night"` | Texto embaixo da imagem no chat. |
| 4 | palavras-chave | `["Isolde"]` | Se **uma** delas aparecer numa resposta do Narrador, a imagem pode aparecer. |
| 5 | palavras exigidas | `[]` | Se não estiver vazio, **uma** delas também precisa estar na mesma resposta. |
| 6 | pedido | `"1girl, solo, ..."` | O que o gerador deve desenhar, em tags em inglês. |
| 7 | opções (opcional) | `{"grupo": "x", "repetir": 8}` | Só para imagens que repetem (batalhas e afins). |
| 7 | opções: referência | `{"ref": "maddy", "peso": 0.6}` | Usa o retrato `maddy` (ou `canela`, o perfil) no IP-Adapter para manter rosto e roupa. Veja a seção 4b. |

Os textos vão sempre entre aspas duplas `"..."`. As listas de palavras vão entre colchetes `[...]`,
com cada palavra entre aspas e separadas por vírgula: `["goblin", "goblins"]`. Lista vazia é `[]`.

### Campo 2: o tipo

| Tipo | Tamanho gerado | Como aparece no chat |
|---|---|---|
| `"npc"` | 832×1216 (em pé) | Cartão pequeno, lado a lado com outros retratos |
| `"cena"` | 1216×832 (deitado) | Largura toda da mensagem |
| `"chefe"` | 1216×832 (deitado) | Igual à cena (use para chefes e monstros apex) |
| `"batalha"` | 1216×832 (deitado) | Igual à cena; feito para usar com grupo (seção 4) |

### Campo 4: palavras-chave (quando a imagem aparece)

- A busca não liga para maiúsculas: `"wren"` e `"Wren"` funcionam igual.
- É por palavra inteira: `"ant"` não dispara em "giant" nem em "elephant", mas também **não** pega
  "ants". Por isso coloque as formas que o Narrador pode usar: `["ant", "ants"]`.
- Pode ser uma expressão: `["Hollow Barrow"]`, `["hot spring", "hot springs"]`.
- Escreva em **inglês**, porque o Narrador responde em inglês.
- Prefira nomes próprios e palavras específicas. Palavras comuns ("man", "city", "fire") fazem a
  imagem aparecer no lugar errado.
- Use o mesmo nome que está no mundo (`mundo/regioes/`), assim o Narrador usa exatamente
  essa palavra. A lista completa de nomes e palavras do mundo, e das palavras que cada imagem já usa,
  está em [PALAVRAS_DO_MUNDO.md](PALAVRAS_DO_MUNDO.md). Para atualizá-la depois de mudar o mundo ou a
  galeria: `python3 mundo/listar_palavras.py`.

### Campo 5: palavras exigidas (para cenas específicas)

Serve para a imagem só aparecer quando a situação acontece de verdade, não só quando o nome é citado.
Exemplo da fogueira da bruxa:

```python
("c_pyre", "cena", "The witch's pyre", ["Hesper"], ["pyre", "burn", "burning", "stake", "flames"], "..."),
```

Só aparece numa resposta que tenha "Hesper" **e** pelo menos uma de "pyre", "burn", "burning",
"stake", "flames".

### Regras de quando aparece

- Só em respostas do **Narrador**, no máximo duas por resposta, logo depois do parágrafo que combina.
- A palavra-chave precisa estar na **narração**: falas entre aspas e janelas do System não contam.
- Além da palavra, o parágrafo precisa ter o mesmo sentido da **legenda de sentido** da imagem. Ela sai sozinha do
  pedido (sem a aparência e sem as palavras de câmera). Se uma imagem aparece demais ou de menos, escreva outra, em
  inglês e dizendo o que está acontecendo: `{"legenda": "a man hiding from wolves in a cave"}`.
- **Retrato:** a pessoa precisa estar presente. O retrato base sai na primeira vez; depois, os outros, conforme a cena.
- **Lugar:** quando você chega nele.
- **Região:** se a palavra-chave é um nome que só existe em uma região ("Dry Dock" é de Saltmere), a imagem só sai lá. Retrato de quem
  viaja com você sai em qualquer lugar. Para decidir na mão, ponha `{"regiao": ["saltmere"]}` no fim da linha, ou `{"regiao": []}` para
  qualquer lugar. As regras ficam em `regiao_imagem.py`.
- Não sai imagem de caverna, chuva ou neve se a cena não tem isso, e imagem de noite perde força de dia.
- A mesma imagem só volta depois de 60 mensagens, e o mesmo grupo depois do `repetir` dele.
- Retrato alegre não sai em hora de morte ou ferida, e os de toalha e cama só saem onde isso está acontecendo.
- Para testar sem jogar: `cd mundo/testes && python3 todas.py && TODAS=1 ../../node/bin/node imagens.mjs`.

### Cenas gerais (servem para qualquer momento)

Fogueira, trilha, chuva, quarto de estalagem: não têm palavra-chave, só a legenda de sentido, e não mostram gente em
foco. No `galeria.py`, na lista "Cenas gerais":

```python
_geral("v_neblina", "Morning fog", "thick fog covering the road in the morning", "dirt road, thick fog, bare trees, dawn"),
```

Para ela aparecer sempre que você **chega** a um lugar desse tipo, ponha as palavras do nome do lugar na lista `LOCAIS`, logo acima do
`_geral` no `galeria.py`: `"v_ponte": ["bridge", "old bridge"]`. Lugar com imagem própria (como `c_miracamp`) ganha da genérica.

A legenda também decide **onde** ela pode sair. Com `forest`, `stream`, `cave`, `grass plains` ou `mountain pass`, só fora de povoado; com `tavern`,
`alley`, `village street`, `inn room` ou `town gate`, só em povoado; com `night` ou `morning`, só naquela hora do dia.

---

## 3. Campo 6: como escrever o pedido (o mais importante)

O gerador é o **Animagine XL 4.0**, um modelo de anime. Ele entende melhor **tags curtas em inglês
separadas por vírgula** do que frases longas. Os termos de qualidade
(`masterpiece, high score, great score, absurdres`) são acrescentados sozinhos no fim; não precisa
escrever.

### Ordem recomendada

1. **Quantas pessoas**: `1girl` / `1boy` + `solo` para um personagem só; `multiple girls`,
   `multiple boys` ou `multiple others` para grupos; `no humans` para paisagem ou monstro sozinho. Se a cena
   tem alguém no centro (músicos esqueletos, irmãs na estrada), não ponha `no humans`: a figura some.
2. **Idade e corpo**: `adult woman`, `mature female`, `old man`, `muscular`, `tall`, `plump`...
3. **Rosto e cabelo**: `red hair`, `long black hair`, `freckles`, `scar on face`, `green eyes`...
4. **Expressão**: `smirk`, `nervous expression`, `serene smile`, `crazed eyes`...
5. **Roupa e itens**: `leather armor`, `priest robes`, `holding cleaver`, `twin axes`...
6. **Raça ou monstro**: `cat ears, cat tail`, `pointy ears`, `goblin, monster`, `horns`...
7. **Fundo**: o lugar onde você vai encontrar esse NPC na história (`forge, sparks`,
   `tavern interior, fireplace`, `muddy medieval town street`, `standing stones, night`).
8. **Luz e clima**: `candlelight`, `torchlight`, `night`, `fog`, `sunset`, `grim`, `horror`...
9. **Enquadramento**: `upper body` (retrato da cintura para cima, o melhor para NPC),
   `full body`, `face focus`, `scenery`.

### Exemplos que já funcionam bem

Retrato de NPC:

```python
("bran", "npc", "Bran Oakes, blacksmith", ["Bran"], [],
 "1boy, solo, huge muscular man, bald, missing ear, scars, blacksmith, leather apron, holding hammer, forge, "
 "fire, sparks, sweat, serious, upper body"),
```

Lugar:

```python
("c_barrow", "cena", "The Hollow Barrow", ["Hollow Barrow"], [],
 "no humans, scenery, burial mound, stone doorway, grassy hill, dark entrance, dead trees, mist"),
```

Chefe:

```python
("x_cervo", "chefe", "The Ghost Stag", ["Ghost Stag"], [],
 "giant white spirit stag with glowing antlers of light, ancient forest, dawn, mist, majestic, no humans"),
```

Um pedido muito longo pode ser quebrado em várias linhas, desde que cada pedaço esteja entre aspas e
não haja vírgula entre os pedaços (o Python junta sozinho):

```python
 "1boy, solo, huge muscular man, bald, "
 "forge, fire, sparks, upper body"),
```

### Dicas para sair bom

- **Uma ação só por pessoa.** Duas coisas nas mãos viram um braço a mais.
- **Arco:** use `drawing bow, holding arrow, arrow \\(projectile\\), holding bow \\(weapon\\), bow \\(weapon\\), aiming`. Com
  `longbow` sozinho, sai espada ou a flecha sem o arco. As barras são necessárias: sem elas o parêntese vira peso.
- **Bicho ou goblin pequeno perto do Canela:** escreva `small` e `skinny`, senão o tamanho dele passa para o monstro.

- **Idade**: para personagens adultos, escreva `adult woman`/`adult man` ou `mature female`. Sem isso o
  estilo anime às vezes deixa o rosto jovem demais (aconteceu com o Kell).
- **Cabeça cortada**: se o rosto sair cortado no topo, acrescente `face focus` ou `looking at viewer`.
- **Fundo coerente**: sempre diga onde a pessoa está. Sem fundo, o modelo inventa um aleatório.
- **Uma pessoa só**: `solo` evita aparecer gente a mais no retrato.
- **Monstros**: inclua `monster` e, se não houver humanos, `no humans`.
- **Quantas tags**: 12 a 17 para a aparência da pessoa e 5 a 10 para a cena. Testei com a mesma semente:
  - **Com menos de 8**, o modelo inventa o que falta. A Mother Kessa, com 6, saiu com olhos brilhantes e decote; com 14,
    saiu a velha de luto que ela é.
  - **Com mais de 20**, a imagem fica quase igual, mas a cena vai para o fim do pedido e perde força. O gerador lê o
    pedido em blocos de uns 75 pedaços de palavra, e o primeiro bloco pesa mais.
  - **O que não pode faltar**: idade, corte e cor do cabelo, cor dos olhos, uma marca no rosto, a peça principal de roupa
    **com cor** e um acessório. "Knight armor" sozinho sai diferente em cada imagem.
  - **O que pode sair**: repetição (`freckles, freckled face`) e elogio (`beautiful`).
- **O negativo é fixo**: a lista `NEGATIVO` no topo do arquivo vale para todas as imagens (tira mãos
  ruins, texto, marca d'água, baixa qualidade etc.).

### Atalhos já prontos no arquivo

| Atalho | O que contém |
|---|---|
| `CAN` | A aparência do Canela (cabelo preto, olhos verdes, camisa branca, alças de couro). Use em imagens em que ele aparece: `f"{CAN}, sitting by a campfire, night"` |
| `SENS` | `mature female, beautiful, sensitive` (para as imagens sensuais/ecchi) |
| `LUTA` | Lista de palavras de combate (attack, slash, dodge, ambush...), para usar como palavras exigidas |
| `GOB`, `NINHO`, `ESCRAVO`, `MORTOS`, `TORTURA`, `RAPTO`, `BORDEL`, `DANCA`, `TERMAS` | Listas de palavras-chave prontas para esses temas |

Para usar um atalho dentro do pedido, o texto precisa começar com `f` antes das aspas:
`f"{CAN}, fighting a troll, cave"`. Sem o `f`, sai escrito "{CAN}" literalmente.

### Vocabulário: tags que o Animagine entende

O Animagine foi treinado com as tags do site Danbooru, então qualquer tag de lá funciona, escrita em
minúsculas e com espaço no lugar do `_` (a tag `upper_body` vira `upper body`). Abaixo, as mais úteis
para este jogo. Dá para misturar à vontade, e também usar descrições curtas que não são tags
(`giant spider dropping from the trees`); o modelo entende, só que com menos precisão.

**Quantas pessoas**

| Tag | Uso |
|---|---|
| `1girl`, `1boy` | uma mulher / um homem |
| `2girls`, `2boys`, ou `1boy, 1girl` | duas pessoas |
| `multiple girls`, `multiple boys`, `multiple others` | grupo (`multiple others` serve para monstros) |
| `solo` | só uma pessoa na imagem (use junto com `1girl`/`1boy`) |
| `no humans` | sem pessoas: paisagem, monstro, objeto |
| `scenery` | dá destaque ao lugar |

**Idade e corpo**

`adult`, `adult woman`, `adult man`, `mature female`, `mature male`, `old man`, `old woman`, `elderly`,
`tall`, `short`, `muscular`, `muscular female`, `slim`, `plump`, `curvy`, `fat`, `giant`, `gaunt`

**Rosto e expressão**

`smile`, `grin`, `smirk`, `laughing`, `serious`, `angry`, `scowl`, `crying`, `tears`, `scared`,
`surprised`, `blush`, `nervous`, `confident`, `crazed eyes`, `closed eyes`, `one eye closed`, `wink`,
`looking at viewer`, `looking away`, `looking back`, `looking down`

**Cabelo**

Comprimento: `long hair`, `very long hair`, `short hair`, `medium hair`, `bald`.
Penteado: `ponytail`, `high ponytail`, `braid`, `side braid`, `hair bun`, `messy hair`, `wild hair`,
`hood`, `hair over one eye`.
Cor: `black hair`, `brown hair`, `blonde hair`, `red hair`, `orange hair`, `white hair`,
`silver hair`, `grey hair`, `blue hair`, `purple hair`, `green hair`.

**Olhos e marcas**

`green eyes`, `blue eyes`, `red eyes`, `violet eyes`, `golden eyes`, `amber eyes`, `grey eyes`,
`glowing eyes`, `heterochromia`, `eyepatch`, `scar`, `scar on face`, `freckles`, `tattoo`, `beard`,
`stubble`, `mustache`, `facial hair`, `missing ear`, `pale skin`, `tan`, `dark skin`

**Raças e criaturas**

`pointy ears` (elfo), `cat ears, cat tail`, `fox ears, fox tail`, `wolf ears, wolf tail`, `horns`,
`small horns`, `demon`, `succubus`, `vampire`, `dwarf`, `halfling`, `orc`, `goblin`, `monster`,
`dragon`, `slime`, `skeleton`, `undead`, `golem`, `insect`, `spider`, `wolf`

**Roupas**

`armor`, `plate armor`, `breastplate`, `leather armor`, `chain mail`, `light armor`, `cloak`,
`hooded cloak`, `cape`, `robe`, `priest`, `nun`, `apron`, `tunic`, `shirt`, `open collar`, `dress`,
`ball gown`, `simple dress`, `peasant dress`, `rags`, `fur cloak`, `belt`, `boots`, `gloves`, `crown`,
`tiara`, `witch hat`, `mask`, `jewelry`, `necklace`, `bandages`

**Armas e objetos**

`sword`, `greatsword`, `dagger`, `daggers`, `bow`, `longbow`, `crossbow`, `spear`, `axe`, `twin axes`,
`mace`, `hammer`, `staff`, `shield`, `quiver`, `book`, `scroll`, `map`, `lantern`, `torch`, `tankard`,
`goblet`, `coin`, `potion`, `holding` + objeto (`holding sword`, `holding ledger`)

**Poses e ações**

`standing`, `sitting`, `sitting on chair`, `kneeling`, `crouching`, `lying`, `walking`, `running`,
`fighting stance`, `arms crossed`, `hand on hip`, `reaching out`, `casting spell`, `pointing`,
`dynamic pose`, `action`, `jumping`, `dodging`, `swinging sword`

**Enquadramento e câmera**

| Tag | Mostra |
|---|---|
| `portrait`, `face focus`, `close-up` | só o rosto |
| `upper body` | da cintura para cima (o melhor para NPC) |
| `cowboy shot` | das coxas para cima |
| `full body` | o corpo todo |
| `wide shot` | a pessoa pequena no cenário |
| `from above`, `from below`, `from side`, `from behind` | ângulo da câmera |
| `dutch angle`, `dynamic angle` | inclinado, para ação |

**Lugares**

`forest`, `dark forest`, `forest edge`, `clearing`, `village`, `town`, `medieval town`,
`town square`, `market`, `castle`, `throne room`, `tavern`, `inn`, `library`, `chapel`, `cathedral`,
`dungeon`, `cave`, `ruins`, `crypt`, `forge`, `harbor`, `ship`, `docks`, `mountain`, `volcano`,
`river`, `lake`, `swamp`, `snow`, `desert`, `battlefield`, `camp`, `campfire`, `graveyard`,
`hot spring`, `bedroom`, `indoors`, `outdoors`

**Luz, clima e tom**

`day`, `night`, `sunset`, `dawn`, `dusk`, `moonlight`, `full moon`, `candlelight`, `torchlight`,
`firelight`, `lantern light`, `backlighting`, `rim light`, `light rays`, `cinematic lighting`,
`fog`, `mist`, `rain`, `storm`, `snowing`, `dark`, `grim`, `horror`, `magic`, `glowing`, `sparkle`,
`particles`, `fire`, `smoke`, `blood`, `depth of field`, `motion blur`

**Tags de conteúdo do Animagine**

`safe` é a normal. A trava `NEG_FIXO`, no `comfy_fluxo.py`, vale para todas as imagens: nada com aparência infantil.

Para procurar outras tags: a lista oficial de grupos de tags do Danbooru
(https://danbooru.donmai.us/wiki_pages/tag_groups) e o guia de prompt do modelo
(https://huggingface.co/cagliostrolab/animagine-xl-4.0). O Danbooru é um site de imagens com conteúdo
adulto; a página de grupos de tags é só texto.

---

## 4. Imagens que repetem (batalhas, roubar skill, subir de nível)

Uma imagem comum aparece uma vez por chat. Para algo que acontece muitas vezes, como lutar contra
goblins, use um **grupo**: várias variações com o mesmo nome de grupo. Cada vez que a situação aparece,
a extensão escolhe a variação que mais combina com o parágrafo, e o grupo só volta a aparecer depois de um intervalo de mensagens.

O sétimo campo controla isso:

```python
{"grupo": "goblin", "repetir": 6}
```

- `grupo`: nome igual para todas as variações do mesmo tipo de cena.
- `repetir`: quantas mensagens precisam passar antes de esse grupo aparecer de novo (8 se não disser).

### Atalho para batalhas com o Canela: `luta(...)`

```python
luta("b_troll1", "Troll", ["troll", "trolls"], "fighting a huge troll in a swamp, club, monster", "troll"),
```

Os campos são: id, legenda, palavras-chave, a cena, o nome do grupo e (opcional) o intervalo (padrão 6). O atalho
põe `1boy, male focus, mature male` no começo, a aparência curta do Canela (`CAN_LUTA`) no fim e as palavras de combate como exigidas.

**Como escrever a cena de luta.** Com a aparência inteira do Canela (mais de 30 tags, na época) mais "dynamic pose, motion blur",
quase todas as lutas saíam na mesma pose e com o monstro errado. O que funciona:

1. O monstro primeiro, com o que o define: `giant spider, arthropod, eight legs, hairy, many eyes`.
2. Uma ação concreta: `he blocks with a dagger`, e não "fighting".
3. A câmera: `from behind` e `size difference` para monstro grande, `from side` para duelo.
4. O lugar e a luz.

Cor de olho e orelha do monstro passam para o Canela: `red eyes` pinta os olhos dele, `pointy ears` dá orelha de elfo.
Escreva `many eyes`, `bared fangs`, ou só o nome do monstro.

**Luta que parece luta:** descreva o ataque e a reação, não só os dois juntos. "wolf, he holds a dagger" dá um retrato dos dois
lado a lado. "wolf pouncing in mid-air, attacking him, open mouth, he leans back and thrusts a dagger at it, motion lines, from side,
battle" dá uma luta. Em cena vista de lado, o atalho já acrescenta `facing another`, para ele não ficar de costas para o inimigo.

**Monstro morto (roubo de skill):** use `roubo_pov(id, bicho, lugar, exigidas)`. É em primeira pessoa: só a mão dele aparece e o
bicho ocupa a imagem. Com o Canela inteiro na cena, o monstro costuma sumir.

```python
luta("b_troll3", "Troll", ["troll", "trolls"], "giant troll, grey mossy skin, long arms, raising a club, he dodges, from side, size difference, swamp, rain", "troll"),
```

### Atalho para outros grupos: `grupo(...)`

```python
grupo("d_mortos3", "cena", "Aftermath", MORTOS, [], "abandoned camp, broken carts, crows, fog, grim", "mortos"),
```

Os campos são: id, tipo, legenda, palavras-chave, palavras exigidas, pedido, nome do grupo e (opcional)
o intervalo (padrão 10). Para acrescentar uma variação a um grupo que já existe, use o mesmo nome de
grupo (`"mortos"`, `"goblin"`, `"bordel"`...).

### Atalhos que não dependem de palavra: `poder(...)` e `momento(...)`

Aqui quem decide é a ficha do jogo, então a imagem não sai fora de hora. São a escolha mais segura quando servem para o que você quer.

```python
poder("p_fogo2", "Fire", "fogo", "throwing a ball of fire from his open palm, orange light, dark forest, from side", "he throws a ball of fire from his palm"),
momento("k_pago3", "Paid", "pago", "no humans, silver coins on a wooden counter, candle light, close-up", "silver coins on a wooden counter", repetir=20),
```

- `poder(id, legenda, família, cena, descrição)`: sai quando você **usa** uma skill daquela família, também se ela for inventada ou fundida.
  Famílias: `luz`, `casca`, `chifre`, `teia`, `veneno`, `acido`, `garra`, `salto`, `parede`, `sombra`, `olhos`, `rastro`, `regen`, `cura`,
  `forca`, `tremor`, `rugido`, `fogo`, `gelo`, `raio`, `trevas`, `raizes`, `mortos`, `enxame`, `nevoa`, `sangue`, `voo`.
- `momento(id, legenda, quando, pedido, descrição)`: `morte`, `fio` (quase morto), `preso`, `livre`, `luto` (morreu quem estava com você),
  `procurado`, `doente`, `mutilado`, `roubado`, `pago`, `pocao`, `curado`.

### Atalhos para bichos e inimigos: `miudo(...)`, `fera(...)` e `rival(...)`

- `miudo(id, legenda, palavras, pedido, descrição)`: bichinho comum. Só entra se não houver nada melhor para mostrar.
- `fera(id, legenda, palavras, pedido, descrição)`: monstro sozinho, visto pelos seus olhos. Sai melhor do que com o Canela junto, porque a
  roupa e o cabelo dele não passam para o monstro.
- `rival(...)`: igual, para gente que você enfrenta (guarda, bandido, cavaleiro).

O último campo de qualquer linha aceita também `"evita": ["giant", "queen"]` (com essas palavras por perto, a imagem não sai) e
`"leve": True` (cede o lugar para qualquer outra).

**Fundo da tela:** toda imagem com `no humans` no pedido pode virar o fundo do jogo, se for do lugar onde você está.
Lugar com nome próprio: ponha `"fundo": True` nas opções da linha (como `c_prata`, o Silver Grove) e o nome em qualquer parte do lugar já põe a imagem atrás da
tela. Paisagem que só deve servir de fundo, sem nunca entrar no meio da história: `_geral(..., so_fundo=True)`, e o id dela vai na lista do lugar certo em
`rpg-imagens/fundo.js`. Ali, uma lista dentro da lista (`['v_mata_noite', 'v_mata_noite2']`) são versões da mesma paisagem, e cada lugar fica com uma.

---

## 4b. Manter a aparência dos personagens (PERS e IP-Adapter)

- A aparência de cada personagem fica num lugar só: o `PERS`, no fim do `galeria.py`. O retrato base e os
  retratos extras usam essa descrição. A lista completa, com o que cada um veste, está no
  [PERSONAGENS.md](PERSONAGENS.md) (gerado por `listar_personagens.py`).
- **A cena vence a ficha.** Se a cena traz outra arma, outra expressão ou outro penteado, o que está na ficha (`a`) sai
  sozinho daquele pedido. Também sai a arma do cinto quando a cena ocupa as mãos. Pedir as duas coisas é o que fazia sair
  um terceiro braço. A regra está no `pedidos.py`.
- Para um retrato novo de alguém que já existe, acrescente uma cena no `x` dele dentro do `PERS`.
- **Outra roupa numa cena.** Algumas personagens têm, além do `a`, o campo `c` (só rosto e corpo). Numa cena
  do `x`, um 3º campo troca a roupa de sempre só naquela imagem:
  `("kneading dough in a bakery, morning light, cowboy shot", ["bakery"], "white blouse, brown bodice, white apron")`.
  Sem o 3º campo, a cena usa o `a` inteiro. Para usar em outra personagem, crie o `c` dela primeiro.
- **Cena com várias pessoas ou com morte.** O gerador não tem censura de gore; ele erra quando o pedido é uma frase com
  muita coisa. "Two men hanged by the neck, hooded executioner, crowd" virou um cavaleiro flutuando. Funciona assim:
  1. comece por quantas pessoas são: `1boy`, `2boys`, `multiple boys, male focus` (nunca `no humans` se há corpos de gente);
  2. um assunto principal, em etiquetas curtas: `hanged, noose, rope around neck, wooden gallows, limp, head down`;
  3. o resto da cena vira fundo: `crowd silhouettes in the foreground, medieval village, grey sky`;
  4. luta contra bicho grande sai melhor com o Canela de costas: `giant spider, ..., towering over him, he holds a sword,
     from behind, size difference`. Contra gente ou orc, comece com `2boys` e use `from side`. Contra uma inimiga, comece
     com `1girl` e descreva só ela: o resto entra sozinho;
  5. homem não leva `flat chest` nem `slim`, que puxam para o feminino; `adult man, facial hair` resolve;
  6. no `neg`, o que costuma entrar no lugar: `1girl, female, smile` em cena de homens, `standing` se é para estar morto.
- **Proibir coisas na imagem** (sempre em inglês, separado por vírgulas):

  | Onde | Vale para |
  |---|---|
  | `NEGATIVO`, no topo do `galeria.py` | todas as imagens, inclusive as do `/cena` |
  | `NEG_ECCHI`, perto do fim do `galeria.py` | só retratos do `PERS` com `sensitive` no pedido |
  | `"neg"` nas opções de uma linha: `{"grupo": "x", "neg": "hat, helmet"}` | só aquela imagem |
  | `NEG_CANELA` e `NEG_HOMEM`, perto do fim do `galeria.py` | o Canela e os outros homens, quando não há mulher na cena. Evitam que saiam femininos |
  | `NEG_FIXO`, no `comfy_fluxo.py` | todas; é a trava contra aparência de criança, não tire |
- **Hoje o IP-Adapter está desligado**: as descrições detalhadas do `PERS` já mantêm a aparência, e ele
  lavava as cores. Ele continua instalado; para usar numa linha, ponha `"ref"` à mão, ou religue no
  `precisa_ref` do `galeria.py`.
- O **IP-Adapter** mostra ao gerador uma imagem de referência (`"ref"`) e ele copia rosto, cabelo e roupa.
  Ele entra sozinho só nos retratos extras de NPC com cena mais aberta (`cowboy shot`, `full body`, `action`,
  `dynamic`, `from behind`, `surrounded`, `wide shot`: lista `PEDE_REF`). Retratos de busto e as imagens do
  Canela ficam só com a descrição, que nos testes saiu melhor. Numa linha sua, ponha `"ref"` à mão para forçar.
- `"peso"` (padrão 0.35) é a força, e `"fim"` (padrão 0.6) até que ponto da geração ela vale. Nos testes, 0.6
  já lavava as cores e apagava parte da cena (o monstro sumia); suba com cuidado.
- O tempo por imagem quase não muda.
- A referência precisa existir antes: se o retrato base ainda não foi gerado, o gerador faz ele primeiro.

## 5. Mudar ou refazer uma imagem que já existe

O gerador só cria imagens que **não existem** na pasta `retratos/galeria/`. Então:

1. Mude o pedido (campo 6) no `galeria.py`.
2. No painel (`wildmarch imagens`), ache a imagem e aperte `x`. A antiga sai do jogo, fica guardada em `retratos/descartadas/`, e a
   nova vai para a frente da fila. `z` desfaz. Sem o painel: `wildmarch imagens refazer kell`.
3. Aperte `g`, se não houver uma rodada andando.

Se só mudou a legenda ou as palavras-chave (campos 3, 4, 5 ou 7), não precisa gerar de novo. Só publique:

```bash
python3 retratos/exportar_galeria.py
```

e aperte F5 no SillyTavern.

### Semente (tentar outra versão da mesma imagem)

Cada id tem uma semente fixa, então gerar de novo com o mesmo pedido dá a mesma imagem. O `x` do painel já sorteia outra semente
(fica anotada em `retratos/sementes.json`). Para escolher o número você mesmo, com o gerador ligado (`imagens.sh gerar` em andamento ou o ComfyUI aberto),
peça o id com outra semente:

```bash
python3 retratos/gerar_galeria.py kell:1234
```

Isso refaz a imagem mesmo que ela já exista. Troque o número até gostar. Depois, publique com o
`exportar_galeria.py`.

---

## 6. Gerar, pausar e acompanhar

**Só uma imagem (ou poucas):** `wildmarch imagens fazer maddy2` liga o gerador, faz só essa imagem (refaz se
já existir), publica no jogo e desliga o gerador. Aceita vários ids e `id:semente` (`fazer maddy2:123`).

```bash
wildmarch imagens           # painel: progresso ao vivo, imagens prontas; ? mostra as teclas
wildmarch imagens gerar 40  # pausa o jogo, gera 40 e abre o painel. Também 2h, 23:30, ou nada para todas
wildmarch imagens depois    # para quando acabar a imagem de agora
wildmarch imagens primeiro kell   # põe na frente da fila, mesmo com a rodada andando
wildmarch imagens refazer kell    # outra versão; a antiga fica guardada
wildmarch imagens status    # quantas prontas e quanto falta, sem abrir o painel
wildmarch imagens parar     # para e publica as prontas
wildmarch jogar          # para a geração sozinho e liga o jogo
```

- Cada imagem leva uns 3 minutos na GTX 1060 (eram 3,7). Quem acelera é o `CFG_GUARDADO`, no alto do `comfy_fluxo.py`: `(0.45, 3)` sai
  quase idêntica, `(0.25, 4)` leva uns 20 s a menos e varia mais, `None` desliga.
- Cada imagem pronta vai sozinha para o jogo. Parar no meio só perde a que estava sendo feita.
- Pode editar o `galeria.py` com a geração rodando; as mudanças valem a partir da próxima imagem.
- O registro fica em `logs/galeria.log`. A linha `FALHOU` indica imagem que não saiu.

---

### Ordem de geração (`SESSOES`, `_SEU` e `PRIORIDADE`)

No fim do `galeria.py`, `SESSOES` tem três listas de 40 imagens, na ordem em que você deve precisar delas: na mata, na vila e na estrada,
e os monstros maiores. Cada uma tem assuntos diferentes, para dar para jogar sem ter gerado o resto. Depois vêm as suas linhas (`_SEU`) e
o que falta, montado sozinho para variar: poucas de cada assunto por rodada, e as repetições no fim.

Para adiantar uma imagem, use a tecla `f` no painel. Para mudar a ordem de vez, mude o id de lugar em `SESSOES` ou ponha em `_SEU`.

Imagens que já existem são puladas, então não importa se elas continuam na lista.

**Esquecer um id na lista não tem problema:** toda imagem do `galeria.py` que ainda não tem PNG é gerada.
A lista só decide quem vem antes; o resto entra no fim da fila, na ordem do arquivo. Ao começar, o gerador
mostra quantas imagens ficaram fora da lista e avisa se algum id da lista não existe no arquivo (erro de
digitação ou linha apagada).

### Acrescentar linhas com a geração rodando

O gerador relê a lista antes de cada imagem. Uma linha nova, um pedido corrigido ou outra ordem valem já na próxima
imagem, sem recomeçar a rodada. Numa rodada com limite (`g` e `40`), o total continua o mesmo. Se o arquivo for salvo com
erro, ele segue com a versão anterior e avisa em `logs/galeria.log`. Imagem que já está na pasta não é refeita: para
refazer uma, use a tecla `x` do painel.

1. Edite o `galeria.py`: escreva as linhas novas. Se tiver pressa delas, ponha os ids em `_SEU`.
2. Confira o arquivo (seção 7).

---

## 7. Conferir se o arquivo está certo

Para achar contradições nos pedidos (duas armas, dois rostos, corte de cima com botas), rode:

```bash
python3 retratos/revisar_pedidos.py
```

Ele só avisa, não muda nada. Um aviso numa cena com duas pessoas costuma ser normal.

Antes de gerar, rode:

```bash
python3 -I -c "import sys; sys.path.insert(0, 'retratos'); import galeria; print(len(galeria.GALERIA), 'imagens na lista')"
```

Se aparecer o número de imagens, está tudo certo. Se aparecer um erro, ele mostra a linha do problema.
Os erros mais comuns:

| Erro | Causa provável |
|---|---|
| `SyntaxError: invalid syntax` ou `'(' was never closed` | Faltou fechar um parêntese, colchete ou aspas na sua linha |
| `SyntaxError: perhaps you forgot a comma` | Faltou a vírgula entre dois campos ou no fim da linha anterior |
| `NameError: name 'CAN' is not defined` | Usou um atalho numa lista acima de onde ele é criado; coloque a linha no fim do arquivo |
| A imagem saiu escrito `{CAN}` | Faltou o `f` antes das aspas do pedido |
| A imagem nunca aparece no chat | Palavra-chave diferente da que o Narrador usa, ou falta a forma no plural |

Também vale checar se o id não se repete:

```bash
python3 -I -c "import sys; from collections import Counter; sys.path.insert(0, 'retratos'); import galeria; print([i for i, n in Counter(g[0] for g in galeria.GALERIA).items() if n > 1] or 'nenhum id repetido')"
```

---

## 8. Modelo para copiar

Retrato:

```python
("ID", "npc", "LEGENDA", ["PALAVRA"], [],
 "1girl, solo, adult woman, CABELO, OLHOS, EXPRESSÃO, ROUPA, ITEM, LUGAR ONDE ELA APARECE, LUZ, upper body"),
```

Lugar:

```python
("c_ID", "cena", "LEGENDA", ["NOME DO LUGAR"], [],
 "no humans, scenery, DESCRIÇÃO DO LUGAR, HORA DO DIA, CLIMA"),
```

Cena que só aparece numa situação:

```python
("c_ID", "cena", "LEGENDA", ["NOME"], ["PALAVRA DA SITUAÇÃO", "OUTRA"],
 "QUEM, FAZENDO O QUÊ, ONDE, LUZ, CLIMA"),
```

Batalha com o Canela (duas variações):

```python
luta("b_ID1", "LEGENDA", ["inimigo", "inimigos"], "fighting INIMIGO, LUGAR, monster", "GRUPO"),
luta("b_ID2", "LEGENDA", ["inimigo", "inimigos"], "OUTRA SITUAÇÃO DA LUTA, LUGAR, monster", "GRUPO"),
```
