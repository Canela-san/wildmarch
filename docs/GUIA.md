# Guia do jogador

Tudo que dá para fazer no jogo, em detalhes. Para instalar, veja o [README](../README.md).

## Ligar e desligar

```bash
wildmarch jogar
```

```bash
wildmarch parar
```

`wildmarch jogar --sem-navegador` liga sem abrir a página, para jogar só pelo celular. `wildmarch status` mostra os endereços.

**Modo foco.** Em computador apertado de memória, `wildmarch foco` para o que não é preciso (Docker, Ollama, impressão, Bluetooth...) e liga o
jogo. A interface gráfica, o Wi-Fi e o Tailscale continuam. Reiniciar o computador desfaz tudo. Ele pede a sua senha.

### Escolher o modelo

`wildmarch modelo` mostra os modelos. O catálogo já vem com dois:

| | Cydonia (`cydonia`) | MeroMero (`meromero`, o padrão) |
|---|---|---|
| Resposta completa numa GTX 1060 | 10 a 17 minutos | 1 a 3 minutos |
| Primeira palavra | uns 20 segundos | 4 a 18 segundos |
| Resumo da história | uns 3 minutos | uns 20 segundos |
| Ponto forte | fica na cena pedida até o fim, responde tudo que você perguntou | menos repetição, falas menos óbvias, dá para refazer a resposta sem esperar |
| Ponto fraco | mais frases batidas, repete o mesmo golpe | troca detalhes pequenos (um preço, um nome), gosta de fechar com frase de efeito |

O chat, a ficha, as skills e as tramas são os mesmos em qualquer modelo: dá para trocar no meio da história. Como pôr um modelo novo:
[MODELOS.md](MODELOS.md). Uma mesma história narrada pelos dois: [COMPARACAO_MODELOS.md](COMPARACAO_MODELOS.md).

Para uma cena que você quer inteira e sem corte, peça com todas as letras: "show me all of it", "however long it takes", "nothing softened".
O narrador então fica só nela, sem interrupção, sem gente nova e sem pista no meio.

### Jogar pelo celular

1. Ponha `CELULAR=sim` em `config/local.conf` (o instalador pergunta isso) e ligue o jogo de novo.
2. Abra no celular o endereço que `wildmarch status` mostrar. Fora de casa, use o [Tailscale](https://tailscale.com) nos dois aparelhos.
3. Se não abrir, é o firewall: `wildmarch foco` libera a porta só para a sua rede de casa e para o Tailscale.

A página só responde a endereços de rede local e do Tailscale. A história é escrita no computador até o fim, mesmo com o celular bloqueado.

## Cenários prontos

| Carta | Cenário | Sua persona |
|---|---|---|
| **The System** | Reencarnação com skill OP em **Ardenfall**: você escolhe (ou inventa) a skill e onde renasce | Canela |
| **Storyteller** | Fantasia aberta no mesmo mundo, **Ardenfall**, mas você é nativo; 6 aberturas | Rowan |
| **Game Master** | Fantasia sombria: assassino em Valdren, caçado pela Igreja | Kael |

- Ao abrir uma carta, a persona dela é escolhida sozinha.
- As setas na primeira mensagem trocam a abertura: cada carta tem aberturas alternativas.
- Na abertura da The System, responda com o número da habilidade e a letra do lugar (`1, B`) e, se quiser, como é o seu corpo. Para inventar a
  sua: `6, C. Thief: steals one skill from every enemy I kill`. A habilidade e a região entram na ficha sozinhas. No `D`, diga o nome do lugar, descreva com as
  suas palavras (`D. A dwarf city deep under the mountain`) ou escreva `D, let the System choose` para ser sorteado.
- Para começar outra campanha: menu ☰ (canto de baixo, à esquerda) → *Start new chat*.

### O mundo de Ardenfall

As cartas The System e Storyteller dividem um mundo só, com umas 300 fichas de lugares, pessoas e segredos. A cada resposta o
modelo recebe um resumo curto do mundo e só as fichas da **região onde a história está**. Quem é de outra cidade não aparece:
vira boato, carta ou estrada.

- **Regiões:** o reino de Lorvane e a capital Valecrest, o porto livre de Saltmere, a fronteira de
  Greywater, a Astralis Academy, os elfos de Greenveil, os anões de Khar-Durim, as Estepes dos
  beastfolk, a cidade santa de Lumenhold, Nocturne (terra dos demônios) e os vulcões onde dorme a
  dragoa Vyrmathra.
- **Viajar:** diga para onde vai ("I travel to Valecrest"). O caminho tem dias, preço e paradas, e a viagem pode terminar numa delas,
  com uma escolha. O painel da ficha (*Map*) mostra as estradas que saem de onde você está: toque numa e a
  viagem já fica escrita na caixa de mensagem, é só enviar. No meio do caminho aparecem *Keep going* e *Skip to the arrival*.
- **Para onde ir** (só o que qualquer viajante sabe; os monstros são os comuns da mata em volta, montanha é bem pior):

  | Região | O que se ouve dela | Saindo de Greywater | Monstros até o nível |
  |---|---|---|---|
  | Greywater | cidade de lama na beira da mata | é aqui | 14 |
  | Saltmere | porto livre e rico: navios, escravos, tudo tem preço | 5 dias, 25 cobres | 14 |
  | Valecrest | a capital e a escola de magia, com um rei velho morrendo | 8 dias, 1 prata e 20 cobres | 14 |
  | Lumenhold | cidade santa: curam doentes e queimam "falsas almas" | 9 dias, por Saltmere | 12 |
  | Khar-Durim | os anões: o melhor aço, a melhor cerveja e dívidas herdadas | 7 dias a pé | 22 |
  | Estepes | clãs de beastfolk e uma guerra prometida para a primavera | 6 dias, 30 cobres | 26 |
  | Extremo norte | termas, jogo, ruínas de cidades do céu, um dragão dormindo | 18 dias, por Valecrest | 29 |
  | Greenveil | a floresta dos elfos, que não gostam de visita | 15 dias, por Valecrest | 34 |
  | Nocturne | terra dos demônios, do outro lado do Mar Negro | 14 dias, por Saltmere; a travessia custa 2 ouros | 39 |

- **Motivos para viajar:** de vez em quando um contrato da guilda, um mercador ou uma carta fala de outro lugar. Nada disso obriga:
  o que você já ouviu fica guardado no painel, em *Heard on the way*. Peça notícias numa taverna para saber do resto do mundo.
- **Gente:** cada região tem moradores escritos, que o jogo põe em cena aos poucos, e uma ou duas companheiras possíveis. Elas cruzam o
  seu caminho sozinhas, uma de cada vez, e só na terra delas. Se você não der motivo, elas seguem a vida.
- **Tramas:** cada região tem as suas, sorteadas em cada campanha, e elas não se misturam. As grandes passam por todas:
  o rei morrendo e três herdeiros rumo à guerra civil, a Inquisição caçando reencarnados,
  o culto Ashen Covenant, o Demon Lord e os Quatro Generais, os heróis invocados da Terra, os outros
  12 reencarnados do mesmo acidente (aliados, rivais e um monstro), dungeons quebrando cada vez mais e
  um segredo sobre o que o System realmente é, que só se revela aos poucos.
- **Goblins:** colônias que crescem como praga e vivem de saque, com castas (caçadores,
  ferreiros, xamãs...), variações (hobgoblins, bugbears, redcaps, dusk goblins) e
  tamanhos de colônia, de acampamento a domínio. Perto de Greywater, a Gnashing Warren do Goblin King
  Skarnak está virando uma colmeia, e um barão paga tributo a ele.
- **Lado sombrio:** escravidão, tortura legalizada, nobres e padres corruptos, bandidos, o pavilhão
  secreto do príncipe.
- **Lado leve:** festivais, comida, termas, o gato do guild que é nível 31 e um mascate que vende tralha
  "lendária".
- **Para quem tem Skill Thief:** cada monstro e NPC tem nível e skills com rank, então dá para saber o
  que roubar.

### Imagens da história

Retratos, lugares, batalhas e cenas aparecem no meio da resposta do Narrador, logo depois do parágrafo que
combina com a imagem. No máximo duas por resposta, e três quando você chega a um lugar novo, surge
uma criatura nova ou alguém aparece pela primeira vez. Uma imagem só
entra se o assunto dela está mesmo na cena:

- **Pessoa:** precisa estar presente (não basta ser citada). Na primeira vez sai o retrato que a apresenta.
- **Lugar:** só quando você chega nele. Quem diz onde você está é a ficha ("Wildmarch, Mira's camp"): se o lugar não tem imagem própria,
  sai uma do tipo dele (acampamento, capela, caverna...).
- **Criatura nova:** quando o Sistema a anuncia ("Detected") e ela está à vista. A que o modelo inventou na hora só tem imagem se você criar uma.
- **Paisagem:** só de onde você está. Ouvir falar da floresta dentro da taverna não mostra a floresta, e cena de dia não mostra a mata de noite.
- **Região:** imagem de um lugar ou de uma pessoa só sai na região dela. Quem viaja com você aparece em qualquer lugar.
- **Luta e cena:** o nome do monstro ou do assunto **e** o sentido do parágrafo, comparado com a legenda da imagem
  por um modelo pequeno que roda no processador (0,2 s por parágrafo).
- **Roubo de skill e subida de nível:** só quando a janela do System confirma.
- **Skill em uso:** quando você usa a sua luz, a teia, o veneno... Vale também para skill inventada ou fundida, pelo tipo dela.
- **Momento da ficha:** morte, por um fio, captura, fuga, febre, mutilação, roubo, recompensa, poção, curandeiro, cabeça a prêmio e a morte de
  alguém que estava com você. Quem decide é a ficha, e não uma palavra no texto, então não sai fora de hora.
- **Bichinho comum:** sapo, coelho, corvo. Só entra quando não há nada melhor para mostrar.

O **fundo da tela** também acompanha a história: é a paisagem de onde você está, mais escura de noite. A mata, a caverna e o rio têm mais de uma versão: cada lugar fica com a dele. Só usa imagens sem gente, já geradas.

Se nada combina, não sai imagem. Toque na imagem para abrir na tela inteira, toque de novo para aproximar. O modelo
do jogo não vê as imagens e não fica mais lento. Para escolher de novo com as imagens que você gerou depois, escreva
no chat `/imagens` (última resposta) ou `/imagens tudo` (chat inteiro).

As imagens são geradas aos poucos (~3 min cada). A placa de vídeo não aguenta o jogo e o gerador
juntos, então gerar pausa o jogo, e o `wildmarch jogar` para a geração sozinho quando você for jogar:

```bash
wildmarch imagens
```

Abre o painel: a imagem de agora se formando, com a porcentagem ao vivo, a rodada, a **próxima sessão** (as 40 imagens que cobrem o que você
deve encontrar agora, sem repetir assunto), a coleção inteira, o que já ficou pronto e o que vem a seguir. Fechar o painel não para a
geração. Quando a história muda de região, a fila muda junto: na próxima rodada, as imagens de onde você está passam na frente.

| Tecla | O que faz |
|---|---|
| `g` | começa a gerar. `enter` = a próxima sessão; ou escreva `40`, `2h`, `23:30` (para nessa hora) ou `todas` |
| `p` | para: `a` = agora, `d` = depois desta imagem |
| `↑` `↓` | mostra a miniatura das que já saíram; `enter` abre a imagem de verdade |
| `f` | põe a imagem escolhida na frente da fila, mesmo com a rodada andando |
| `x` | refaz a imagem com outro sorteio. A antiga fica guardada, e `z` desfaz |
| `i` | detalhes: quando ela aparece no jogo, em que região, o lugar dela na fila e o pedido |
| `/` | procura pelo nome |
| `tab` | troca para a galeria completa; `←` `→` filtra por personagens, cenas, batalhas, chefes ou o que falta |
| `r` | lista as regiões, com quanto cada uma já tem, e prepara uma antes de viajar: as imagens de lá passam na frente |
| `?` | mostra todas as teclas |
| `q` | fecha o painel (a geração continua) |

O computador não dorme enquanto gera, e um aviso aparece na tela quando a rodada acaba. Se outro programa estiver usando a placa de
vídeo, a rodada não começa e diz qual é.

Também dá para mandar direto, sem as teclas:

```bash
wildmarch imagens gerar 2h
```

```bash
wildmarch imagens parar
```

Aceita também `gerar 40`, `gerar 23:30`, `depois` (para quando acabar a imagem de agora), `primeiro ID` e `refazer ID`.

A lista de imagens fica em `retratos/galeria.py`. Como acrescentar ou mudar imagens, em detalhes: [COMO_ADICIONAR_IMAGENS.md](COMO_ADICIONAR_IMAGENS.md). Desligar: ícone de blocos → *Manage
extensions* → **Imagens da história**.

### Imagens na hora: o comando /cena

No chat, escreva o que quer ver (em inglês funciona melhor; várias imagens de uma vez, separe com `|`):

```
/cena the fight with the giant beetle, Canela dodging
/cena Maddy laughing at the counter | the burning farm at night | Isolde casting a spell
```

1. O modelo do jogo lê as últimas mensagens e monta as tags de cada imagem, já com a aparência fixa de quem
   aparece nela (a mesma do `PERSONAGENS.md`). Leva cerca de 1 minuto por imagem.
2. Abre uma janela com a fila: dá para mudar título, formato (`portrait` ou `landscape`), palavras-chave e tags.
   Clique em **Gerar**.
3. O modelo do jogo desliga, o gerador faz as imagens (uns 3 minutos cada) e o jogo religa sozinho (1 a 2
   minutos). Não mande mensagem nesse meio-tempo. Um aviso no canto mostra o andamento.
4. Cada imagem entra no chat (o modelo não a vê, não gasta memória) e na galeria, com as palavras-chave, para
   voltar a aparecer quando a cena se repetir. Elas ficam em `retratos/cenas_do_jogo.json`; para tirar uma,
   apague o item e o PNG.

Detalhes:
- Depois das imagens, o modelo relê o chat do zero (uns 2 minutos). Isso começa sozinho com a página aberta.
- Se a geração da galeria estiver rodando, o `/cena` para ela. Depois rode `wildmarch imagens gerar`.
- O que não pode sair fica numa lista só, o `NEGATIVO` no topo do `retratos/galeria.py`. A trava
  contra aparência de criança é fixa e vale sempre.
- Se algo travar: `wildmarch jogar` religa o jogo; o andamento fica em `.run/cena.json`.

### Editar ou ampliar o mundo

O texto do mundo fica em `mundo/lore.py` (uma entrada por bloco: título, palavras-chave,
texto). Depois de editar, gere o lorebook de novo e aperte F5:

```bash
python3 mundo/gerar_lorebook.py
```

Isso sobrescreve o lorebook: mudanças feitas pela tela do SillyTavern nesse lorebook se perdem.

### Janelas do System

As linhas `[System]` aparecem como janelas de jogo, com cor por tipo: azul para informação, dourado
para ganhos (skill, nível, título), verde para quests e vermelho para perigo. A janela de status ganha
barras de HP, MP e EXP. Quem desenha é a extensão **Janelas do System**, e só na tela: o modelo
continua escrevendo texto simples, então isso não gasta tokens nem deixa a resposta mais lenta. Para
desligar: ícone de blocos → *Manage extensions* → desmarque **Janelas do System**.

### Falar com o Mestre fora da história

Escreva entre `(OOC: ...)` para dar uma ordem direta ao Mestre, e ele obedece sem discutir. Exemplos:
`(OOC: my skill has no limits, remove the drawback you added)`, `(OOC: skip to the next morning)`,
`(OOC: make this scene longer and more detailed)`.

Outras coisas que o jogo entende:

- **Pergunta ao Mestre:** `(OOC: remind me what I own and what my skills do)`. Se a mensagem inteira for uma pergunta entre
  parênteses, ele só responde. A história não anda, o relógio não anda e você não perde HP.
- **Cena calma:** escreva `a calm scene, no fights and no mystery`. Não aparece pista, surpresa nem interrupção.
- **Conversa longa:** pergunte sobre a pessoa (`I ask Mira about her family`) ou conte algo seu (`I tell her the truth`).
  Se ela estiver com você, a conversa vira a cena inteira.
- **Pular o tempo:** `(OOC: skip ahead two weeks, I travel to Saltmere)`. O inimigo e a luta de antes ficam para trás, e o que
  você disser que comprou (`I bought an iron dagger and a lantern`) entra na bolsa.
- **Fundir skills:** `I fuse Poison Bite and Formic Acid and call it Black Kiss`. Duas do mesmo rank dão uma de um rank acima.
  Várias de uma vez também valem, uma por frase: `I fuse A and B, call it Argus. Then I fuse C and D, call it Adamant.` Só entra na fusão o que estiver na frase dela.
- **Mandar mensagens cheias:** a resposta é longa, e com um pedido curto o modelo inventa o que falta. Escreva de duas a quatro ações em ordem e diga onde você termina:
  `I hunt a still heron and stab its neck. After that I hunt a marsh viper and stab it from behind. I clean my dagger and stay in the woods.` Até quatro presas pelo nome
  na mesma mensagem contam uma por uma, com EXP e skills. Chefe nunca entra na fila: ele pede uma mensagem só para ele.
- **Ficar só:** diga `alone` ou `I do not go back to the camp yet`, e ninguém aparece no meio da caça.
- **Desfazer a morte:** o personagem morto não age mais. Volte a uma mensagem anterior, ou escreva `(OOC: I survive, barely)`.

Dois avisos: usar uma skill que você não tem falha, e contar a um estranho que você está sozinho quase sempre custa caro.

O que você define sobre o seu personagem (skill, efeito, limites, aparência, história) vale exatamente
como você escreveu, e o Mestre não pode acrescentar custo nem fraqueza. O desafio vem do mundo.

## Sua ficha: quem faz as contas é o jogo, não o modelo

A barra azul no topo do chat mostra nível, HP, MP, EXP, hora e lugar. Toque nela para ver atributos, skills com o
progresso até o próximo rank, itens, dinheiro, missões e quem está com você, e para corrigir qualquer valor.

O modelo só narra. Um programa (a extensão **RPG: estado**) lê cada resposta e:

- soma o EXP e sobe o nível quando a conta fecha; os atributos só sobem com o nível;
- confere cada inimigo com o bestiário (299 criaturas, com os bichinhos comuns): nível, HP, skills, EXP e o dano que ele causa;
- dá o efeito de cada skill pela régua de ranks (252 skills prontas); uma skill inventada pelo modelo entra na mesma régua,
  com a explicação que o Sistema deu quando a criatura apareceu;
- conhece skills de som e o que sai de fundi-las: Clicker + Echo Call = **Resonance**, Clicker + Mimicry = **Chorus**, Clicker + um rugido = **Shatterscream**
  (peça assim: `I fuse Clicker and Echo Call, call it Resonance`; outro nome também vale, e aí o modelo inventa o efeito);
- se você deixa num canto da cidade alguém que anda com você (duas mudanças de lugar juntos já contam), essa pessoa continua existindo: aparece
  à noite, deixa recado ou é encontrada quando você procura. Depois de quatro dias, ou em outra região, ela segue a vida dela;
- preso, você só leva uma surra se atacar, e ela não mata. Falar, esperar e procurar uma saída usam outros dados, e a história muda de lugar;
- caça pequena morta na narração ("the rat goes still") conta como abate: rende EXP e a skill dela;
- oferece ao modelo, a cada cena em lugar perigoso, três criaturas da lista que vivem ali e cabem no nível do lugar, com as skills e o primeiro
  sinal de cada uma. Na cidade, às vezes, oferece gente (valentão de beco, duelista, assassino). Chefes só aparecem pelas tramas;
- quando a cena vira um **ninho** (casulos, teias, "it is a nest"), ele passa a ter dono: só saem dali bichos daquela família, vários por
  resposta, e o dado diz quantos caem. O ninho tem tamanho: os comuns primeiro, um guarda mais forte da metade em diante, a mãe no fim. Fogo, enchente ou a casa derrubada em cima deles (`I bring the roof down on the spiders`) matam o dobro, e contam como seus. Limpo,
  não enche de novo. Você também pode procurar um (`I look for a spider nest`). Valem aranhas, formigas, vespas, besouros, lobos, cobras e kobolds;
- **chefe morto rende o que bicho comum não rende**: todas as skills dele (que são mais altas e mais raras), um pouco dos atributos e do HP
  máximo (da mesma espécie, de novo, quase nada) e um **troféu**, uma parte do corpo que vale prata ou ouro na cidade. Vila pequena não tem
  como pagar: procure a guilda, um colecionador ou um mestre armeiro, que também pode trocar por equipamento;
- **arma melhor ajuda na luta**: ferro é o normal; aço, peça de chefe (`fang`, `mandible`), runa e metal raro dão um pouco mais de chance e matam com menos golpes. Vale a melhor da
  bolsa. Um ferreiro faz por encomenda (`I commission a dagger made from the Nest mother's fang, with a groove that holds venom`);
- **recuar no meio da luta protege**: `I fall back behind Garret's shield and let Mira shoot her` corta quase todo o dano. Quem só se cobre não mata; se
  você mandar o grupo atacar, ele pode matar, mas demora mais. Para sair de vez, use `I run away` ou uma skill de fuga;
- **reveza perigo e sossego**: depois de cinco respostas tensas seguidas, ou de um chefe, vêm de quatro a sete respostas em que nada ataca,
  nada espreita e a noite anda. Ir ao ferreiro, dormir, comer, tratar feridas, treinar ou comprar também é sossego, a qualquer hora, desde
  que ninguém esteja lutando com você. Para voltar à briga no meio da pausa, vá atrás (`I hunt a wolf`), ou siga um mistério. Fora dela, no
  mato, um inimigo só pode aparecer quando você anda, procura ou caça, e a chance cresce aos poucos conforme a calma dura;
- deixa o modelo inventar: em cerca de 1 a cada 3 explorações em lugar selvagem, se houver encontro, ele cria um bicho que não está na
  lista, no nível do lugar. O nível, o HP e o rank das skills são conferidos, e a criatura fica guardada e pode voltar;
- joga os dados antes de cada ação arriscada e manda o resultado pronto para o modelo narrar;
- se o dado diz que o inimigo sobrevive, lê cada parágrafo antes de mostrar: o que mata o inimigo é descartado e a cena
  continua com ele de pé (por isso, nessas lutas, o texto aparece de parágrafo em parágrafo);
- cuida de ferimentos, doença, morte, captura, roubo e de quem foi levado ou morreu, do jeito que o modelo escrever;
- faz a poção curar (40% da vida; as menores 20%, as maiores 70%) e gasta uma só da pilha, mesmo que o modelo esqueça a linha;
- paga a recompensa da missão uma vez, pelo preço combinado, mesmo que a entrega aconteça só na conversa; o que você foi levar
  sai da bolsa. Missão cumprida e ainda não paga fica anotada até você ir buscar o dinheiro;
- cobra quarto e comida quando você diz que paga e o modelo esquece da conta (quarto 30 copper, comida 5, bebida 2);
- faz a conta da compra e da venda: a quantidade certa sai da bolsa, o preço dito em cena entra ou sai do dinheiro (também quando o modelo
  esquece a linha), e quem não tem o bastante não leva: aparece `Not enough money`. Peles, presas, escamas, anéis e armas têm um preço
  justo que o modelo recebe quando você diz que quer vender;
- registra estado curto (`Poisoned.`, `Trapped`) e faz passar sozinho o que é passageiro, como `Trapped` ou `Itchy`;
- só aceita perda de HP quando a cena mostra algo acontecendo com você, e a mana de uma skill da mente é sempre a da tabela;
- mantém na linha de cena quem conversou com você, mesmo que o modelo escreva "With: nobody", e o nome do lugar enquanto você não sai dele;
- devolve à bolsa o que você pega de volta de quem o prendeu;
- não deixa o HP subir do nada: tem de haver descanso, poção, curandeiro ou skill;
- põe na bolsa o que te pagam em cena e tira o que você paga, mesmo sem a linha do Sistema;
- põe na bolsa a arma ou o objeto que você pediu a alguém e recebeu em cena (`I ask Mira for a dagger`), mesmo sem a linha do Sistema;
- sabe de quem é cada linha do Sistema: dano, MP, cura, condição ou item de um inimigo ou companheiro aparece na tela e não mexe na sua ficha;
- paga o EXP pelo nível que a história anunciou para o inimigo, mesmo que ele tenha sumido e voltado depois;
- não cria gente que não existe quando o modelo erra um nome na linha de cena ("Gap" ou "Group" no lugar do Garret);
- não deixa alguém inventado usar o nome de quem já existe no mundo, e chama de `a stranger` quem ainda não disse o nome;
- não deixa o Sistema entregar mistério: "Clue found: ..." vira um detalhe da cena, e a conclusão some;
- abate narrado sem a linha do Sistema vale EXP e skill do mesmo jeito, inclusive quando quem deu o último golpe foi um companheiro;
- com a Thief, cada inimigo rende **uma** skill das que a janela dele mostrou: primeiro uma que você ainda não tem. Bicho comum (rato,
  sapo, corvo) também rende uma, sempre rank F: `I hunt small animals`;
- tira da janela do Sistema o que estraga o mistério: segredo de alguém, lista de escolhas, pista com etiqueta;
- corrige na tela o que o modelo escreveu errado (números trocados, `???` fora de hora, janela quebrada);
- guarda uma cópia da ficha em cada resposta. Trocar de versão, apagar ou refazer uma resposta desfaz as contas dela.

A descrição da persona guarda só quem você é (aparência, história). Ninguém reescreve essa parte além de você.

### Comprar, vender e encomendar na cidade

- **Seda:** cada rank da Silk Maker abre peças novas: fita e xale no E; carretel de fio de cirurgião e corda de arco no D; vestido, véu e avental à
  prova de fogo no C; camisa à prova de lâmina no B. Escreva `I weave my most lucrative silk` e o jogo escolhe a que paga melhor hoje (o preço cai
  quando você vende a mesma peça várias vezes). Pano e frasco têm contas separadas no mesmo dia.
- **Arma por encomenda:** quatro coisas decidem o rank: uma parte de chefe, um metal raro (15 silver na cidade), reagentes (5 silver, ou os que
  você mesmo fez) e um ferreiro que só pensa naquilo. As quatro dão rank C, que é o limite de um bom ferreiro de cidade pequena; duas ou três dão D.
- **Encomenda paga** fica anotada na ficha, com o dia em que fica pronta. Se for buscar antes, ainda não está pronta.
- **Armadura:** a leve tira de 4% a 24% de cada golpe, conforme o rank, e não atrapalha. A pesada segura até 35%, faz barulho e piora furtividade e manobras.
- **Facas de arremesso:** seis por 3 silver. Ajudam na luta, e quando o golpe falha uma se perde, a não ser que esteja presa num fio da sua seda.
- **Remédios:** antídoto, pomada de queimadura, warming draught (frio), clotting powder (sangramento), clear-head draught (cabeça), purging tonic (febre
  e corrupção), bone-knit draught (ossos) e panaceia. Use (`I use the clotting powder`) e o jogo tira a condição na hora, também no meio da luta.
- **Mente do comprador:** com uma skill mental que funcione, o preço anda até a metade; só na conversa, um quarto.

### Inimigos que se regeneram, e a corrupção

- Um inimigo com **Regeneration** D ou maior dura mais na luta (de uma a quatro respostas a mais). Fogo, ácido e corrupção param isso; frio atrasa; um golpe
  muito maior do que ele aguenta também resolve. Pergunte na guilda: `where do the monsters with the strongest regeneration live, and what kills them?`
- **Corrupção** (Blight Touch, Corruption Spear, Unmending Cut) deixa a ferida aberta. Não pega em morto-vivo, pedra nem espírito. Fogo + corrupção = **Black Flame**.
- A sua: no rank A um dedo volta em uma hora e um braço em um dia; no S, o braço volta antes de a luta acabar. Fogo, ácido e corrupção também atrasam a sua.

## Força: ranks, skills e perigo

Uma régua só para gente, monstros e skills (fica em `mundo/poder.py`):

| Rank | Nível | Quem está nele | Defesa | Golpe de skill |
|---|---|---|---|---|
| F | 1–9 | aldeão, inseto, goblin sozinho | 5% | 1,2x |
| E | 10–19 | guarda, caçador, hobgoblin | 10% | 1,4x |
| D | 20–29 | veterano, ogro | 15% | 1,7x |
| C | 30–39 | cavaleiro, troll | 22% | 2,1x |
| B | 40–49 | campeão famoso | 32% | 2,7x |
| A | 50–59 | nome que todo reino conhece | 45% | 3,5x |
| S | 60–89 | lenda viva | 60% | 4,5x |
| S+ | 90 ou mais | além da escala | 75% | 6x |

- **Diferença de rank:** cada rank que o inimigo está acima da skill corta o efeito dela pela metade.
- **Várias defesas:** só a melhor vale inteira; as outras somam 15% do que valem. O total nunca passa de 75%.
- **Subir de nível:** +30 HP, +25 MP, +2 em cada atributo e pontos livres para gastar: 4 sem classe, 6 com uma classe básica, 8 com uma avançada
  e 10 com uma lendária. Uma classe única, fora da lista, dá 1 a mais. A classe se escolhe num **Class Altar** (guildas, templos e núcleos de
  masmorra) a partir do Lv 10, a avançada a partir do Lv 40 e a lendária do Lv 80; o Sistema avisa quando você chega lá. Peça na história:
  `I put my hand on the Class Altar and see what it offers`.
- **O que cada atributo faz:** conta o que passa do que o nível já dá, ou seja, os pontos que você escolheu. A ficha mostra a soma de cada um.

  | Atributo | Cada ponto | Teto |
  |---|---|---|
  | STR | +0,5% de chance em luta | 15% |
  | AGI | +0,5% de chance para se esconder, escalar, saltar e fugir | 15% |
  | INT | +0,5% de chance para convencer, enganar e usar skills da mente | 15% |
  | VIT | -0,8% de dano recebido | 20% |
  | MAG | +0,5% de chance em luta quando você usa uma skill que gasta mana | 15% |
- **Regeneration:** além do HP, encurta o que machuca o corpo (frostbite, concussão, osso quebrado). No rank F, uma condição leve some em 4
  horas de história e uma séria em 12; no E, 3 e 8; no D, 2 e 5. Cada resposta vale pelo menos uma hora (meia, em luta), e dormir vale a noite
  toda. Queimadura, ácido e corrupção levam o dobro. Maldição, fome e prisão não passam assim. No rank A um dedo volta em uma hora e um braço em um
  dia; no S, o membro volta ainda na mesma luta.
- **Subir o rank de uma skill:** cópia do mesmo rank vale 3 pontos e do rank logo abaixo vale 1. Mais fraca que isso não
  ensina nada, então inseto F leva uma skill no máximo até o D (12 cópias dele do E em diante). Usar a skill contra alguém do rank dela dá 1 ponto, e
  treinar também, uma vez por dia ("I practise throwing my web at a branch"). Copiar
  de um rank maior leva a skill direto para ele. Contando a primeira, são 3 cópias de F para E, 4 de E para D, 6 de D para C, 8 de C para B,
  10 de B para A e 15 de A para S.
- **S+:** só fundindo duas skills S.

**Veneno, ácido, fogo, gelo, teia, choque, sangramento.** Cite a skill na mensagem, ou só a palavra ("coat my blade with
venom"), e o código guarda o efeito no inimigo por algumas respostas:

- cada efeito ativo ajuda no dado e enfraquece os golpes dele; os que corroem encurtam a luta;
- dois venenos diferentes contam os dois, o segundo pela metade;
- **combinam:** ácido + veneno (entra pela ferida aberta), sangramento + veneno, ácido + gelo. **Atrapalham:** fogo queima a
  sua teia (menos a seda à prova de fogo), e fogo com gelo se anulam;
- esqueleto não se envenena, quem cospe fogo não queima, inseto e planta queimam em dobro;
- efeito de skill dois ranks abaixo do inimigo não pega.

**Colecionar venenos.** Cada tipo vem de um bicho pequeno da mata e do brejo, que morre com um pisão. Diga `I look for venomous creatures` e eles aparecem.

| Skill | O que faz | De quem |
|---|---|---|
| Poison Bite | enfraquece | aranhinhas (Spiderling), víbora do brejo |
| Widow Venom | dor, dano direto | Little widow, Winter widow |
| Venom Bite | paralisia | Needle wasp, centopeia |
| Rot Venom | corrói | Vinegar scorpion, Bark scorpion |
| Blister Venom | queima | Blister beetle |
| Frost Venom | congela (frostbite) | Rime newt, Winter widow |
| Blood Venom | sangramento que não para | Red leech, víbora do brejo |
| Dream Venom | alucinação | Dream toad |
| Panic Venom | pânico: larga o que segura e foge | Shiver moth, Pale moth |
| Rage Venom | berserk: num bando, ataca os próprios aliados; **sozinho, vem para cima de você com tudo** | Fury ant, Red-eyed mantis |
| Sleep Venom | sono; um golpe forte acorda | Lullaby bee, Pale moth |
| Hush Venom | fecha a garganta: não chama, não canta, não lança magia em voz alta | Hush snail |
| Truth Venom | solta a língua; inútil na luta, ótimo para interrogar | Gossip fly |
| Hollow Venom | bebe a mana da vítima | Mana tick |
| Fever Venom | **para usar em você mesmo:** força e agilidade, pagas com HP | Fever shrew, Quickblood hare |

- **Matar em bando conta de verdade:** pisou em 10 aranhinhas, são 10 cópias, divididas entre as skills delas (5 de Web Shot e 5 de Poison Bite, o que já passa as duas do rank E).
- **Poison Maker:** funda dois ou mais venenos (`I fuse all my venoms, call it Poison Maker`). Ela guarda os tipos que entraram e, daí em diante, todo veneno novo que você roubar
  entra nela sozinho. Ela nasce no rank F e cresce devagar: um **tipo novo** enche uma boa parte da barra (40% se for do rank dela, 20% se for um rank abaixo), e o **mesmo veneno de novo** enche pouco
  (sete cópias F de F para E). Com venenos F ela chega ao E no 3º tipo e ao D perto do 8º; dali para cima, só com venenos melhores. O veneno mais forte do que ela continua com a força dele: `frostbite (E)`.
  Para pôr um que você guardou solto: `I add Rot Venom to my Poison Maker`. Na luta, diga o tipo e a dose: `a concentrated paralyzing venom`, `a weak freezing mist`. Tipo que você nunca roubou também sai, pela metade, e na terceira vez ela aprende de vez.
  Bastam **dois** venenos para criá-la; não é preciso achar todos os bichos.
- **Web Shot** abre um tipo de seda por rank: linha para se balançar no D; fio de ferro, seda à prova de fogo e pano no C. **Silk Weaving** (Silk caterpillar, Weaver spider) faz pano para vender.
  Web Shot + Silk Weaving = **Silk Maker**. Teia + veneno = **Venom Silk**, e a Poison Maker continua com você.
- **Uma dose em você mesmo.** `I put a small dose of Fever Venom in my own blood and charge the wolf`. Por três respostas de luta a chance sobe, os golpes doem menos e a luta encurta; em cada uma você perde HP
  (4% do total na dose normal; `tiny` cobra menos e ajuda menos, `strong` o contrário). Acaba junto com a luta e nunca mata sozinha. Uma gota de Rage Venom também serve: só força, e sem guarda.
  A Poison Maker faz a mesma coisa (`a venom for strength in my own blood`).
- **Fabricar e vender.** Fora de luta: `I brew two sleeping draughts to sell`, `I make a numbing salve`, `I bottle a berserk venom`, `I make an antidote` (rank E), `I weave a shawl`. O código decide quantos por dia
  (1 no rank F, 2 no E, 3 no D, 5 no C...), o MP e o preço. Cada veneno dá também um remédio ou reagente legal: pomada anestésica, chá para dormir, repelente de feras, reagente de gravação...
  Na cidade, `I sell the salves to the herbalist`: o preço justo vai para o modelo, e valor absurdo é corrigido. Frasco de veneno vale 2,5 vezes mais, mas loja honesta recusa: só receptador ou alquimista de porta dos fundos.
  Vender sempre a mesma coisa baixa o preço, que volta com os dias.
- **Regeneration** (Moss newt) agora cura de verdade a cada resposta, mais rápido fora de luta.

**A mente.** Outra família de skills para roubar, juntar e crescer. Diga `I look for creatures with mind powers`: os primeiros bichos são pequenos.

| Skill | O que faz | De quem |
|---|---|---|
| Emotion Sense | sente o que o outro sente (sempre ligada, em conversa) | Sorrow finch |
| Thought Reading | ouve o pensamento de agora | Thought louse, Veiled sphinx |
| Intent Sense | avisa de quem quer mal e evita parte das emboscadas e traições (sempre ligada) | Flinch deer |
| Truth Sense | sente o gosto da mentira (sempre ligada, em conversa) | Liar's magpie, Confessor |
| Mind Sense | detecta as mentes em volta, mesmo escondidas | Blindfold bat |
| Mind Link | fala sem voz | Whisper hare |
| Suggestion | planta uma ideia que o outro acha que é dele | Liar's magpie, Mirage fox |
| Stir Emotion | sobe, baixa ou troca uma emoção | Gloom imp |
| Phantasm | ilusões | Mirage fox |
| Sense Twist | deixa os sentidos mais fortes ou mais fracos: dor, toque, calor, visão | Nerve eel |
| Lull, Hypnosis | sono; transe | Lantern owl, Hedge hypnotist |
| Memory Touch | lê, apaga ou troca lembranças | Hedge hypnotist, Veiled sphinx |
| Mind Spike | pulso psíquico: dano direto, sem armadura que segure; no S, o cérebro vira água | Migraine toad |
| Mental Torment | tortura mental | Night mare |
| Domination, Mind Break | controla a vontade; quebra a mente e refaz | Puppeteer cap, Thought-eater, Crownless king |

- **Como usar:** pelo nome (`I use Suggestion on the guard: leave the door open`) ou com as suas palavras (`I read her mind`, `I calm his fear with my mind`, `I make the crowd see a dragon with an illusion`).
- **Do empurrão ao controle total:** o rank diz até onde vai. No F é uma palavra solta ou um gesto que a pessoa talvez fizesse sozinha; no C, uma ordem que espera por dias; no S, uma mente desmontada e refeita.
- **Quem resiste:** o jogo compara o rank da skill com o da pessoa e joga o dado. Mais fraca que você cede quase sempre; do mesmo rank, umas quatro em cinco; um rank acima, uma em três; três acima, nunca. Quem está
  ferido, bêbado, amarrado ou já preso cede mais fácil. Quem é forte percebe que alguém mexeu ali.
- **O que fica:** ideia, ordem e memória mexida continuam valendo, e o jogo lembra o narrador disso sempre que a pessoa aparece. No F e no E duram o dia; no D, até o dia seguinte; no C, uns quatro dias; no B, quinze; do A em
  diante, até você soltar (`I release my hold on Mira's mind`). A ficha mostra quem está preso em **Minds you hold**.
  Para mudar o texto à mão, use *Editar ficha* e vá até `Minds:`, no fim: apagar a linha solta a pessoa.
- **Na luta** elas enfraquecem, assustam, adormecem ou viram o bando contra si mesmo. Esqueleto, golem, gosma e planta não têm mente.
- **Mind Sovereign:** funda duas ou mais (`I fuse all my mind skills, call it Mind Sovereign`). Cresce como a Poison Maker: nasce no F, tipo novo rende muito, repetir rende pouco. No F faz uma arte por vez; no S, cinco
  de uma vez. Arte que você nunca roubou sai pela metade, e na terceira vez ela aprende.

**Furtividade: não ser visto, ferir sem ser visto, sumir.** Uma terceira família, que serve para espionar, assassinar e fugir. Dá para começar cedo, com bichos pequenos da floresta.

| Skill | O que faz | De quem se rouba |
|---|---|---|
| Hide Tracks | apaga rastro, cheiro e, com rank, deixa um rastro falso | Trackless stoat, Poacher, Snow walker |
| Camouflage | toma a cor do que está atrás | Leaf-tail, Stick stalker, Hangman bug |
| Faint Presence | passiva: os olhos escorregam por você; o que caça passa perto e não vê | Overlooked dog, Grey guest, Snow walker |
| Shadow Meld | entra na sombra como quem entra na água | Shade cat, Night knife |
| Muffle | tira o som: passos, portas, um grito | Hush owl, Unseen stalker |
| Invisibility | no F, uma mão por um instante; no C, um minuto; no S, até você querer ser visto | Pane moth, Unseen stalker |
| Sneak Attack | golpe em quem não está olhando, com dano multiplicado e armadura valendo menos | Poacher, Night knife, Shadow panther |
| Vital Point | passiva: vê onde o corpo abre | Needle shrike, Anatomist |
| Assassinate | mata de um golpe quem não notou você, até o rank da skill | Hangman bug, Faceless assassin |
| Vanish, Afterimage | some no meio da luta; deixa uma imagem sua no lugar | Ink newt, Flicker jay, Cutpurse, Twin lynx, Assassin |
| Shadow Step | entra numa sombra e sai em outra | Shadow panther |
| Slip Free | sai de cordas, garras, redes, algemas | Slip weasel, lagartixas, Cell ghost |
| Status Veil | muda o que os outros leem na sua janela; do B em diante esconde até a Unique Skill | Liar cuckoo, Faceless assassin |

- **Como usar:** pelo nome (`I use Shadow Meld`) ou com as suas palavras (`I hide in the shadows`, `I turn invisible and walk past the guards`, `I backstab him`, `I hide my tracks`).
- **Escondido:** quando dá certo, a barra mostra **escondido**. O próximo golpe pega de surpresa (acerta mais e você quase não apanha), e fugir fica mais fácil. Acaba quando você ataca, é visto ou o tempo passa. Num golpe
  perfeito com rank D ou mais, você continua escondido dos outros.
- **Sneak Attack e Assassinate precisam de uma vítima distraída:** alguém que não viu você, que dorme, que está de costas. No meio da luta, some antes (`I vanish`), ou use Shadow Step, Afterimage ou Invisibility na mesma frase, do
  rank D em diante.
- **Fugir agora tem resultado.** `I run away`, `I break away` ou `I vanish` jogam um dado próprio, em que a força do inimigo pesa menos. Se dá certo, a luta acaba ali. Se falha, você apanha de costas.
- **Cada sentido pede uma resposta:** quem caça pelo cheiro acha quem só se esconde na sombra (use Hide Tracks); quem caça pelo som, só o silêncio engana (Muffle); quem sente mentes, Faint Presence.
- **Eles também se escondem de você.** Um inimigo furtivo ataca primeiro, a não ser que uma skill de sentido sua o entregue (Keen Nose, Echo Sight, Life Sense).
- **Nightwalker:** funda duas ou mais (`I fuse all my stealth skills, call it Nightwalker`). Cresce como a Poison Maker e aprende sozinha, na terceira tentativa, uma arte que você nunca roubou.
- Para achar esses bichos: `I look for a creature that hides in the shadows`.

**Resistências.** Fogo, frio, raio, ácido, veneno e mente: para cada um há uma skill que tira dano, deixa menos condição pegar e faz passar antes a que pegou. Cada uma pesa só contra o que segura; a carapaça e o couro seguram golpe.

- **Quem dá:** o bicho que vive de uma coisa aguenta essa coisa, um rank abaixo do ataque dele. Alguns só têm a resistência e são fracos: Dull tortoise e Still heron (Mind Ward), Cinder wren (Fire Resistance), Thunder grouse (Lightning Resistance).
- **Para ir atrás dela antes do inimigo:** `I hunt a creature with mental resistance`, `I look for something with fire resistance`.
- **Adamant:** funda duas ou mais defesas (`I fuse all my resistances and defenses, call it Adamant`). A defesa da mente entra aqui, e não na Mind Sovereign. Toda resistência ou carapaça roubada depois entra nela sozinha. Com outro nome ela funciona igual.
- **Onde vive o quê:** pergunte a quem conhece (`I ask the guild clerk where most of the psychic monsters live`). A resposta sai do bestiário: os terrenos, o que está à sua altura e o que ainda é forte demais.

**Sentidos.** O motor sabe o que há de verdade em volta: o bicho sorteado para aquele lugar, quantos restam no ninho, quem quer mal a você. Quem tem o sentido certo recebe isso; o modelo só descreve.

- **Sozinhos, eles avisam:** emboscada durante o sono, traição, bebida envenenada e inimigo escondido viram um aviso antes de acontecer, e você decide o que fazer. A chance cresce com o rank e com o número de sentidos.
- **De propósito, eles mostram:** `I use Argus`, `I press my palm against the ground`, `I sniff the air`, `I search for hidden doors`. Aparece uma linha do System com o que há ali. Se for um bicho, ele ainda não viu você, e o seu primeiro golpe pega de surpresa.
- **Argus:** funda dois ou mais sentidos (`I fuse Clicker, Keen Nose and Night Vision and call it Argus`). Todo sentido roubado depois entra nela sozinho, e ela melhora. Um sentido que você nunca roubou vem pela metade, e na terceira tentativa ela aprende. Com outro nome ela funciona igual.
- **Na luta:** Sixth Sense ajuda a desviar, Flaw Sight mostra o ponto fraco, e a Argus no rank D mostra os dois.

| Skill | O que percebe | Onde conseguir cedo |
| --- | --- | --- |
| Clicker, Echo Sight | o eco: paredes, corpos, o que é oco | Bark-Skinned Crawler, morcego |
| Keen Nose, Tracking | cheiro e rastros | lobo, raposa |
| Night Vision, Keen Eyes | o escuro e o longe | coruja, corvo |
| Thermal Vision | calor, através de folhas e fumaça | Marsh viper (Lv 8–12), Vein bat (Lv 3–6) |
| Seismic Sense | passos no chão, túneis, salas escondidas | Quake mole (Lv 5–9), Trapdoor spider |
| Danger Sense | emboscada, armadilha, quem quer mal a você | Watch hind (Lv 3–6), Nine-winter wolf |
| Sixth Sense | o golpe antes de ele existir | Luck cat (Lv 6–10), Blink lynx |
| Mana Sight | magia em objetos e pessoas; no rank B, as fórmulas | Mana moth (Lv 4–7), Rune hound |
| Appraisal | nível, skills, valor das coisas | Pawn imp (Lv 9–13) |
| Flaw Sight | onde tudo cede | Thorn shrike (Lv 5–9), Duel mantis |
| Whisker Sense | o ar se mexendo: passagens, coisas invisíveis | Whisker rat (Lv 2–5) |
| Sharp Ears | conversas atrás da porta | burro, Dish-eared fox |
| Static Sense | nervos e músculos, sobretudo na água | Bog eel (Lv 6–10) |
| Door Sense, Compass Sense, Poison Taste, Life Sense, Thread Sense, Memory Sap | passagens, o caminho de volta, veneno, vida, fios de teia, a memória dos objetos | Hinge rat, pombo, lesma, minhoca, mãe do ninho |

**Escolher a caça.** Diga o bicho, a skill ou o sentido: `I hunt a snake with Thermal Vision`, `I look for a creature with Danger Sense`. Se vive ali e está ao seu alcance, você acha, quase sempre antes que ele veja você, e ninguém do grupo o mata no seu lugar. Se vive em outro lugar, descobre onde. **A presa que você escolheu dá todas as skills que tem**; bicho que só apareceu no caminho dá uma por morte.

**Skills que só existem uma vez.** De vez em quando, mais ou menos um em cada quarenta, um bicho ou uma pessoa comum nasce com uma skill que mais ninguém no mundo tem. Ele é três níveis mais forte que os outros da
espécie, e a barra da luta mostra uma estrela ao lado do nível. Se você o matar, a skill é sua, e ela nunca mais aparece em outro. Se ele fugir, pode aparecer de novo naquele dia. Como não há cópias, ela cresce quando você vence alguém
do nível dela, uma vez por dia.

**Os outros renascidos.** Você não foi o único naquela noite. Cada um dos outros doze tem uma Unique Skill, e ela só passa para outra pessoa pela morte: deixa de ser EX e fica com o rank de quem morreu. Eles têm do nível 22 ao 70, e
estão espalhados pelo mundo. Atacar um deles cedo demais é quase sempre a sua última ideia. Os arquivos `mundo/singulares.py` e `mundo/bestiario.py` dizem quem são: não abra se quiser descobrir jogando.

**Ataque simples.** Se você só escrever `I attack the wolf`, em cerca de duas a cada três vezes o jogo escolhe uma skill sua que caiba (de ataque ou controle, que o MP pague e que pegue naquele inimigo).
Se você disser a arma, o golpe ou a skill, vale o que você escreveu.

O que está ativo aparece na ficha, em **Fighting**. Com muitas skills, o modelo recebe inteiras só as 12 que importam na
hora (as que você citou primeiro) e o resto pelo nome. Skill inventada ou fundida entra na mesma regra pelo nome dela.

**Morrer.** Com HP 0 o personagem morre, ou é capturado se o inimigo costuma levar gente viva. Uma janela abre com as saídas: tentar a
mesma cena com o dado jogado de novo, voltar para antes de uma das últimas decisões, ou ler como foi.

**Quem morre fica morto.** Companheiro que morre sai da ficha, não volta em encontro nem em carta, e a missão que dependia dele muda de
rumo. O Diário guarda o nome e o dia. Se o modelo matou alguém por engano, apague o nome na linha `Dead:` de *Editar ficha*.

**Ferimentos e doenças.** Aparecem na barra, e a ficha diz quando passam:

| O que é | Quanto dura |
|---|---|
| Tontura, susto, confusão | até o dia seguinte |
| Osso quebrado, corte fundo, ou perder 35% do HP numa resposta | uns três dias |
| Febre, infecção, peste | uns cinco dias |
| Mão, olho ou outra parte perdida, marca de ferro, maldição | não passa sozinho |

Um curandeiro trata os dois do meio na hora (`I pay the healer to treat my ribs`). Lutar ferido ou sem uma mão dá menos chance no dado.

**Preso.** Quem captura fica com o que você carregava, e `Captive` aparece na ficha. Ela sai sozinha quando você foge ou é solto. Se a
ficha não perceber, escreva `(OOC: I escaped)`.

**Procurado.** `Wanted in Greywater` fica na ficha até você limpar o nome. Nessa cidade, alguém pode reconhecer você.

## O Diário e as ajudas na tela

O livro na barra azul abre o **Diário**, que é montado pelo código e não gasta tempo do modelo:

- **História:** a crônica, dia por dia. **Pessoas** e **Criaturas:** quem e o que você já encontrou, com o retrato e o que você sabe. Nada
  de segredo ou trama entra ali. **Imagens:** o álbum do que já apareceu.
- **Voltar:** todas as suas decisões. Toque numa e a história volta para antes dela, com o que você tinha escrito já na caixa, para mudar.
  O caminho antigo não se perde: fica em *Outras linhas do tempo*.

Outras ajudas:

- **Lâmpada**, ao lado da caixa de mensagem: ideias do que fazer agora. Quando a resposta termina, o modelo relê a cena enquanto você lê e pensa
  em ações para aquele momento, com as skills, os itens e as pessoas que estão ali. Ela pisca enquanto ele pensa e acende quando as ideias estão
  prontas. O jogo confere cada uma e joga fora o que cita skill que você não tem ou gente que não está na cena. Tocar só escreve; quem envia é
  você. "Outras ideias" pede mais, sem repetir. Se você mandar a mensagem antes, a história passa na frente. Para desligar: Ajustes do RPG,
  "Botão de ideias".
- **Inimigo na barra:** nome, nível, rank, o risco e quanto um golpe dele tira de você.
- **Dado:** embaixo da resposta, a chance que você tinha e o que deu.
- **Mochila e skills:** toque num item ou em *Usar* e a frase vai para a caixa.
- **Onde paramos:** depois de umas horas fora, um cartão lembra o lugar, quem está com você e o que estava em aberto.

Cada uma dessas ajudas, e o fundo da tela, pode ser desligada em **Ajustes do RPG → Na tela**.

## Refazer uma resposta

- **Seta para a direita** na última resposta: escreve outra versão e guarda a anterior (a seta para a esquerda volta).
  É a melhor opção na maioria das vezes.
- **Voltar várias mensagens:** use a aba *Voltar* do Diário em vez de apagar uma por uma.
- **Regenerate** no menu ☰: joga a resposta fora e escreve outra.
- **Continue** no menu ☰: a mesma resposta segue por mais alguns parágrafos, na mesma cena (leva uns 50 segundos).
- **Quer algo diferente?** Edite antes a sua mensagem, no lápis, e ponha no fim o que quer:
  `(OOC: the spider survives and runs away)`. Só pedir de novo costuma repetir a mesma ideia.
- **Só um detalhe errado?** Edite a resposta no lápis. É mais rápido, e o erro não vira "fato" para o modelo.

## Sair da página enquanto o modelo escreve

Pode trocar de aplicativo, bloquear o celular ou fechar a página. O texto é escrito no PC até o fim, e a página busca
o que falta quando você volta. O resumo da história também roda no PC. Só o botão **Parar** interrompe.
A resposta pronta fica guardada por 6 horas. Ela se perde se o SillyTavern for desligado antes de você voltar.

Pode jogar um pouco no PC e continuar no celular: ao voltar, a página compara com o chat salvo e, se ele andou em outro
aparelho, recarrega sozinha (o que você tinha digitado fica).

## Menos espera antes do texto

Antes de escrever, o modelo precisa ler o contexto. Agora ele faz isso **enquanto você ainda está lendo**: assim que a
resposta termina, a página monta o próximo pedido e o PC vai lendo. Quando você manda a mensagem, falta só ela e as notas do
turno, e o texto começa em uns 6 segundos se você leu a resposta com calma, ou em uns 20 se mandou logo (antes eram quase 2 minutos).

- A página precisa ficar aberta por um instante depois da resposta. Se o celular suspendeu, a leitura começa quando você volta.
- Ao abrir o jogo, a primeira leitura leva uns 2 minutos. Dá para ir relendo a última cena.
- Se você mandar a mensagem antes, nada se perde: ele aproveita o que já leu.
- Depois de um resumo da história ele relê tudo, também sozinho.
- Nas lutas, o texto agora sai frase por frase, e não mais de parágrafo em parágrafo.
- Para conferir: `grep rpg-fila logs/sillytavern.log` mostra quanto ele releu e em quantos segundos saiu a primeira palavra.

## Tamanho das respostas

Em *Ajustes do RPG*, **Tamanho das respostas (palavras)** diz quanto o narrador tenta escrever: 350 é curta, 550 é média,
750 é longa. Ele costuma passar um pouco. O limite em tokens, logo abaixo, só corta o texto que passar dele.

O modelo é pequeno e às vezes para cedo, numa pergunta à toa. Quando a resposta sai com menos da metade desse tamanho, o PC
pede a continuação sozinho, uma vez, e o texto continua na mesma mensagem. Se quem perguntou foi um personagem,
falando com você, a resposta para ali mesmo. Para mudar o mínimo: `MINIMO` em `jogo/plugins/rpg-fila/index.js`.

## Tramas, pessoas e acontecimentos

- **Tramas** (`mundo/tramas.py`): 10 escritas à mão e 10 moldes, que servem para qualquer missão em qualquer lugar. O modelo
  só conhece o passo atual e só dá uma pista quando o código entrega. Não abra esse arquivo se não quiser spoilers.
- **Pessoas:** quem não é do lore ganha uma carta secreta: o que quer, o que esconde, como fala e o que pretende com você.
  A maioria é honesta. Alguns não são.
- **Lutas e mortes** (`mundo/narracao.py`): cartas que não se repetem dizem de que jeito contar cada luta.
- **Frases proibidas:** clichês, frases repetidas das últimas respostas e palavras que entregariam uma trama não podem ser
  escritas pelo modelo.

## Ampliar o mundo

Tudo isso fica fora do prompt: o código mostra ao modelo só o que está em cena. Dá para crescer sem deixar o modelo confuso.
Como acrescentar skill, criatura, trama ou rank: [COMO_AMPLIAR.md](COMO_AMPLIAR.md).

## Lorebook: os detalhes de cada skill, NPC e lugar

Lorebooks (ícone de livro na barra de cima): *Ardenfall - Mundo* (The System e Storyteller) e
*Valdren - Mundo e Skills* (Game Master). Os antigos *Ardenfall - Reencarnacao* e *Aerendal - Fantasia*
ficaram guardados, mas nenhuma carta usa mais.

- Uma entrada só entra no prompt quando a palavra-chave aparece nas últimas mensagens.
- Skills e criaturas não ficam no lorebook: ficam em `mundo/skills.py` e `mundo/bestiario.py`.
- Para NPCs, cidades, facções e itens novos: *New Entry* → **Keywords** = o nome → **Content** = a descrição.
- As entradas já estão configuradas para entrar perto do fim do prompt (posição *@D*, profundidade 2).
  Use isso nas entradas novas também: assim o modelo não precisa reler a história toda.

## Painel "Ajustes do RPG" (memória, contexto, respostas)

Abra pelo ícone de Extensões (blocos) → **Ajustes do RPG**. Funciona no PC e no celular, e dá para
mudar no meio da sessão.

| Ajuste | Padrão | O que faz |
|---|---|---|
| Trocas recentes que entram inteiras | 8 | 1 troca = sua mensagem + a resposta. Essas nunca são resumidas. |
| Compactar a cada | 4 trocas novas | Quando passa disso, o modelo resume as mensagens que vão sair e as esconde. |
| Tamanho máximo do resumo | 1500 palavras | Passou muito disso, a metade mais antiga é condensada. Se as suas respostas forem muito longas, cabe menos: o painel avisa quanto. |
| Tamanho máximo da resposta | 1700 tokens | ≈ 1.200 palavras. Uma resposta leva uns 10 minutos no Cydonia e pouco mais de 1 no rápido. |
| Contexto | 24576 tokens | Limite de tudo que o modelo lê de uma vez. |
| Criatividade (temperatura) | 0.9 | 0.7 = mais coerente; 1.1 = mais solto. |
| Anti-repetição (DRY) | 0.8 | Suba se ele repetir frases; 0 desliga. |

Embaixo ficam o estado da memória, os botões **Compactar agora** e **Trazer de volta as mensagens
escondidas**, e o **resumo atual**, que você pode editar.

### Como a compactação funciona

- O resumo é uma crônica que só cresce: a cada compactação entram alguns tópicos novos com o que aconteceu nas mensagens
  que vão sair, e o que já estava escrito não muda. Antes o modelo reescrevia tudo e perdia detalhes.
- Ficam sempre de 8 a 12 trocas inteiras. Quando juntam 12, as quatro mais antigas viram tópicos no resumo, sozinho, no PC, logo depois da resposta.
  Dá para continuar lendo, escrever ou sair da página.
- Os três números andam juntos: 12 trocas e um resumo de 1.500 palavras quase enchem os 24.576 tokens. Para guardar mais trocas inteiras, diminua o
  resumo, e o contrário também vale.
- A data e o lugar quem escreve é o código. Cada tópico do modelo é conferido: se citar um nome ou um número que não
  está nas cenas, é jogado fora. Se sobrar pouco, ele tenta de novo; se não der, a crônica fica como estava.
- As mensagens escondidas continuam na tela e no arquivo do chat. Só não vão mais para o modelo.
- Números (nível, skills, itens) não ficam no resumo: ficam na ficha, que não erra.
- Voltar no tempo devolve ao modelo as mensagens que aquele resumo tinha escondido, e a crônica volta junto. Antes, voltar logo depois de um
  resumo fazia o modelo esquecer de 12 a 22 mensagens.
- Dá para editar a crônica no painel. O que estiver escrito ali vira verdade para o modelo.

### Contexto: até onde a máquina aguenta

Medido com o modelo padrão, numa GTX 1060 de 6 GB com 16 GB de RAM:

| Contexto | RAM usada pelo modelo com o contexto cheio | Situação |
|---|---|---|
| 16.384 | 10,6 GB | folgado |
| **24.576** | **11,5 GB** | **padrão: o máximo seguro jogando no PC** |
| 32.768 | 12,0 GB | só jogando pelo celular, com tudo fechado no PC |

O padrão está em `config/padrao.conf`. Para testar 32.768 (por sua conta e risco de lentidão):

```bash
WM_CONTEXTO=32768 wildmarch jogar --sem-navegador
```

Com a compactação ligada, o prompt costuma ficar entre 8 e 16 mil tokens. O contexto maior é folga.

## Dicas

- **Lápis** em qualquer mensagem: edite a resposta do modelo. Erro que fica no histórico vira "fato".
- Se o modelo suavizar uma cena, recusar ou falar por você: edite ou gere outra versão.
- Para ver sua janela de status completa, peça no jogo: `Status.`

## Mais cenários

- **chub.ai**: milhares de cartas e lorebooks da comunidade (isekai, academias, sistemas). Para
  importar: gerenciador de personagens → ícone de nuvem (*Import from external URL*) → cole o link da
  carta.
- Para criar o seu: duplique uma das cartas e troque a *Description* (o mundo e as regras) e a
  *First message* (a abertura).

## Trocar de modelo

```bash
wildmarch modelo narrador /caminho/do/modelo.gguf
```

O jogo descobre sozinho o formato de conversa do modelo e quanto dele cabe na sua placa. Não mexa em *AI Response Formatting*. Detalhes em
[MODELOS.md](MODELOS.md).
