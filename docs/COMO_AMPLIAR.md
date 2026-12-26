# Como ampliar o mundo

Edite um arquivo desta pasta, rode o comando do fim da página e aperte F5 no SillyTavern.

| O que | Arquivo |
|---|---|
| Ranks, defesa, dano, pontos para subir skill | `poder.py` |
| Skills e o que fazem em cada rank | `skills.py` |
| Criaturas: nível, skills, onde vivem, como lutam | `bestiario.py` |
| Jeitos de contar lutas, mortes, traições, noites | `narracao.py` |
| Cidades, lugares, pessoas, tramas e viagens de cada região (**spoilers**) | `regioes/*.py` |
| Tramas que servem em qualquer região, moldes de missão (**spoilers**) | `tramas.py` |
| O que vale no mundo inteiro: System, história, facções, dinheiro | `lore.py` |
| Regras do narrador | `cartas.py` |

## Uma skill nova

Copie uma parecida em `skills.py`. Use `{p}` onde vai uma porcentagem e `{d}` onde vai um multiplicador de dano: o código
troca pelos valores do rank. Assim nenhuma skill sai da régua.

Se a skill deixa efeito no inimigo, ponha a palavra no nome (`Poison`, `Acid`, `Fire`, `Frost`, `Web`, `Shock`, `Bleed`):
é por ela que o código reconhece. As regras dos efeitos ficam em `efeitos.js`, na pasta da extensão `rpg-estado`.

## Uma criatura nova

Copie uma parecida em `bestiario.py`. O que importa:

- **chaves**: os nomes que aparecem na história. Evite palavra comum em inglês (`bear` também é o verbo "aguentar").
- **lv**: a faixa de nível, que define HP, dano e EXP.
- **onde**: os tipos de lugar (mata, estrada, campo, pantano, montanha, neve, deserto, subsolo, ruina, mar, cidade, corte).
- **skills**: só nomes que existem em `skills.py`, no máximo um rank acima do rank da criatura.
- **leva**: marque nas que capturam gente em vez de matar.

**Bichinho comum** (rato, sapo, corvo) é uma linha `miudo("Frog", "frog, toad", "Swim", "pantano mata")` no fim do arquivo: nunca vira inimigo,
só rende uma skill rank F quando você mata um. Peça "I hunt small animals" e o jogo mostra ao modelo três que vivem ali.

Dois bichos podem ter a mesma palavra ("mimic" é o baú da cripta e a criatura do bosque): vale o que vive no terreno e na região da cena.

Para conferir: `python3 mundo/bestiario.py`.

## Uma região do mundo

Cada região é um arquivo em `regioes/` (`greywater.py`, `saltmere.py`, `valecrest.py`, `lumenhold.py`, `greenveil.py`, `khar_durim.py`,
`steppes.py`, `nocturne.py`, `reach.py`) e as estradas entre elas ficam em `estradas.py`. **Todos contam os segredos do lugar.**

O modelo só recebe o que é da região onde a história está. O resto do mundo chega a ele como boato, carta ou estrada. Por isso, ponha
cada coisa no arquivo certo: um padre escrito em `saltmere.py` nunca aparece em Valecrest.

| Para criar | Use | Observação |
|---|---|---|
| Uma cidade ou vila | `R.povoado("Saltmere", nomes, chegada=…, apelidos=…)` | `chegada` é a primeira visão; `apelidos` diz quem é "the inn", "the priest" ali |
| Um lugar | `R.lugar("The Dry Dock", texto, "Dry Dock\|Corm Addle")` | o último campo são os nomes que puxam o texto |
| Uma pessoa | `R.gente("Commander Hesk", texto, "Hesk")` | só aparece naquela região |
| Quem viaja o mundo todo | `R.viajante(…)` em `estradas.py` | pode aparecer em qualquer lugar |
| Uma companheira | `R.companhia(…)`, `R.coracao(…)` e `R.arco(…)` | o arco conta a história dela em passos, inclusive longe de casa |
| A primeira vez que ela aparece | `R.encontro("Sabine", "Dry Dock\|harbor", texto)` | o segundo campo diz em que lugares pode acontecer; vazio = em toda a região |
| Uma trama | `R.fio(…, [est(…), …])` | uma lista por versão: o jogo sorteia uma em cada campanha |
| Um segredo do lugar | `R.segredo(nome, texto, chaves, depois=("id da trama", 2))` | com `depois`, o modelo só fica sabendo quando a trama chega àquele passo; sem ele, sabe desde o começo |
| Um acontecimento do dia | `R.evento(…)` | sorteado quando nada mais está acontecendo |
| Um motivo para viajar | `R.gancho("saltmere", texto)` | aparece no quadro da guilda, na taverna ou na conversa, sem insistir |
| Uma estrada | `rota(…)` em `estradas.py` | dias de viagem, preço e as paradas do caminho |
| Uma notícia do mundo | `noticia(dia, texto)` em `estradas.py` | chega às tavernas depois daquele dia. Ela conta como as coisas estão, e nunca um passo de trama: o que é longe espera pelo jogador |
| Alguém poderoso de outra época, com trama e notícias próprias | `trama(…)`, `publico(…)` e `segredo(…)` em `antigos.py` (tem spoilers) | `fio(quem=)` e `noticia(quem=)` param quando a pessoa morre; `noticia(dias, …, quem=, morto=True)` só corre depois da morte |

No começo de cada arquivo, `parece` são as palavras de quem descreve o lugar sem saber o nome ("a dwarf city under the mountain"): é assim
que uma história nova começa na região certa.

Copie sempre um que já existe na mesma região. Palavra comum ("the inn", "the smith") vai só em `apelidos`; como nome de lugar ela
puxaria a estalagem errada. Textos de 40 a 90 palavras funcionam melhor: o modelo recebe no máximo umas 820 por resposta.

O `lore.py` guarda só o que vale no mundo inteiro: o System, a história, as facções, a magia, o dinheiro, os goblins.

## Quando o modelo escreve de um jeito que a ficha não entende

O modelo anuncia a mesma coisa de vários jeitos: "Money lost: 2 silver", "You have been robbed of 2 silver". O arquivo `linhas.js`, na pasta
da extensão `rpg-estado`, traduz cada jeito para uma linha só, que o motor entende. Se um dia algo aparecer na janela do Sistema e a ficha não
mudar, copie a linha para `testes/perdas.mjs` (o que se perde) ou `testes/ganhos.mjs` (o que se ganha), veja o teste falhar e acrescente a
forma nova em `linhas.js`.

## Um rank além do S+

Em `poder.py`, acrescente uma posição no fim de cada tabela e dê ao S+ uma meta em `META` (ou deixe só por fusão). Depois
some o rank novo na expressão `RK` do começo de `motor.js`.

## Aplicar

```bash
python3 mundo/gerar_estado.py && python3 mundo/gerar_lorebook.py
```

Se mudou `cartas.py`, feche o SillyTavern no navegador e rode também:

```bash
python3 mundo/atualizar_cartas.py
```

O primeiro comando avisa ("ATENÇÃO, corrija") se um texto cita uma skill, uma pessoa ou um lugar que não existe.

Para conferir se nada quebrou:

```bash
wildmarch testar
```

Roda uns 30 testes em cerca de 20 segundos, sem ligar modelo nenhum, e termina com "Tudo certo". Se algo falhar, a linha começa com `ERRO` e mostra o
caso. Para rodar um só: `wildmarch testar perdas.mjs`. O `imagens.mjs` fica de fora porque liga o modelo pequeno das legendas.

O `regioes.mjs` é o que garante que uma região não vaza para a outra. O `fila_regiao.py` faz o mesmo com a fila de imagens (`python3 fila_regiao.py`).

Antes de enviar, rode `mundo/testes/como_no_github.sh`: ele repete os testes numa cópia limpa do último commit, sem as suas imagens nem o que o Git ignora, e
mostra o que só funciona na sua máquina.

O `rodar.sh` já inclui uma volta curta do teste de resistência, que passa dezenas de respostas reais do modelo por centenas de fichas sorteadas e avisa se algo impossível aparece (nível que pula, dinheiro negativo, item sem sentido, texto comido). Para uma volta mais longa:

```bash
node/bin/node mundo/testes/fuzz.mjs 20
```

Para ver a dificuldade das lutas em cada nível:

```bash
node/bin/node mundo/testes/balanco.mjs
```

## Venenos, sedas e skills que aprendem

Na `skills.py`, dois campos ligam uma skill ao sistema de efeitos:

- `ef="cold"`: o efeito que ela deixa no inimigo. Os tipos, quanto duram, o que combina e quem é imune ficam no topo do
  `jogo/extensoes/rpg-estado/efeitos.js`. Dá para pôr mais de um: `ef="web poison"`.
- `faz="veneno"` ou `faz="teia"`: a skill cria. Ela absorve as da mesma família que ele roubar, aprende os tipos e cresce na régua
  `META_MESTRE` (também no `efeitos.js`), mais longa que a das outras.

- `arte="hide strike"`: o que ela faz por quem não quer ser visto. As artes e a conta de cada uma ficam no topo do `sombra.js`, na mesma pasta.
- `sente="heat"`: o que ela percebe. Os sentidos e a conta de cada um ficam no topo do `sentidos.js`. Uma skill nova com `sente=` já entra na Argus.
- `resiste="rfire"`: o que ela segura. Os tipos e a conta ficam no topo do `resiste.js`; com `resiste=` ela já entra na Adamant. Bicho novo que ataca com fogo, frio,
  raio, ácido, veneno ou mente ganha a resistência sozinho (`resistencias`, no fim do `mundo/bestiario.py`).

Um ninho reconhece o dono pelo nome dos bichos do bestiário: uma aranha nova já entra no ninho de aranhas. Para outra família (escorpiões, por
exemplo), acrescente uma linha em `FAMILIAS`, no topo do `covil.js`: as palavras que dizem o nome dela, os sinais que ela deixa e quais bichos são dela.

Skill que só existe uma vez no mundo vai em `mundo/singulares.py`: `unica("Nome", "tipo", "o que é", em="besta")` ou `em="gente"` entra no sorteio; `dono="Nome no bestiário"` é a Unique Skill de um
renascido, e só passa para quem o matar. `dado="luta fuga"` diz em que tentativas ela ajuda. Gente da história que ele pode enfrentar leva `pessoa=True` no `bestiario.py`: só vira inimigo se ele a atacar pelo nome.

O que ele fabrica e por quanto vende (frascos, remédios, pano) está em `oficio.js`: para um veneno novo, acrescente o tipo em `BENS`.

## Textos e imagens só seus

O que estiver na pasta `privado/` vale no seu jogo e nunca vai para o Git:

- `privado/galeria.py`: linhas de imagem suas, no mesmo formato do `retratos/galeria.py`;
- `privado/textos.py`: `TROCAS = [("texto como está no repositório", "texto como você quer")]`, aplicado na hora de gerar o mundo.
