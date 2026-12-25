<p align="center"><img src="docs/img/capa.webp" alt="Wildmarch" width="100%"></p>

<p align="center">
  <b>Um RPG de fantasia sombria em que você é o protagonista de uma light novel.</b><br>
  Quem narra é um modelo de IA que roda no seu próprio computador.
</p>

<p align="center">
  <a href="https://github.com/Canela-san/wildmarch/actions/workflows/testes.yml"><img src="https://github.com/Canela-san/wildmarch/actions/workflows/testes.yml/badge.svg" alt="Testes"></a>
  <img src="https://img.shields.io/badge/licen%C3%A7a-AGPL--3.0-3b6ea5" alt="Licença AGPL-3.0">
  <img src="https://img.shields.io/badge/Linux-x86__64-3b6ea5" alt="Linux x86_64">
  <img src="https://img.shields.io/badge/placa_de_v%C3%ADdeo-6_GB_ou_mais-3b6ea5" alt="Placa de vídeo com 6 GB ou mais">
  <img src="https://img.shields.io/badge/internet-s%C3%B3_para_instalar-3b6ea5" alt="Internet só para instalar">
</p>

<p align="center"><a href="README.en.md">English</a> · <a href="docs/GUIA.md">Guia do jogador</a> · <a href="docs/MODELOS.md">Trocar de modelo</a> · <a href="docs/COMO_AMPLIAR.md">Ampliar o mundo</a></p>

---

Você morreu num acidente de ônibus. No escuro, uma janela azul se abre: **escolha uma habilidade única**. Um instante depois você está na lama de
Greywater, uma cidade na beira de uma floresta que ninguém atravessa, com uma ficha de nível 1 e nenhum manual.

Você escreve o que o personagem faz, com as suas palavras. O narrador conta o que acontece, como num capítulo de livro. Não há lista de
respostas certas, e o mundo não espera por você: tem gente com segredos, criaturas que você não vence hoje e decisões que não voltam atrás.

<table>
  <tr>
    <td width="58%"><img src="docs/img/tela-luta.webp" alt="Uma luta, com a janela do System e a imagem da skill usada"></td>
    <td width="42%"><img src="docs/img/tela-celular.webp" alt="O jogo aberto no celular"></td>
  </tr>
  <tr>
    <td align="center"><sub>O texto do narrador, a janela do System e a imagem da cena</sub></td>
    <td align="center"><sub>A mesma história no celular</sub></td>
  </tr>
</table>

## O que tem no jogo

- **Uma história que lembra.** O modelo narra e um programa cuida do resto: HP, EXP, skills, dinheiro, dias, ferimentos, quem está com você e quem
  morreu. Os números não mudam porque o modelo se confundiu.
- **Skills para roubar, juntar e evoluir.** São mais de 200 prontas, em oito ranks, e o modelo pode inventar outras. Dá para roubar uma skill de cada inimigo,
  fundir duas e criar uma mestra dos venenos, da mente ou das sombras, que cresce com tudo que absorve. Algumas só existem uma vez no mundo.
- **Um mundo escrito à mão.** Ardenfall tem dez regiões, umas 350 fichas de lugares e pessoas, 268 criaturas e dezenas de tramas. Só entra em cena o
  que pertence ao lugar onde você está.
- **Mistérios que demoram.** O modelo só conhece o passo atual de cada trama. Ele não tem como entregar o final, porque não sabe qual é.
- **Consequências.** Dá para morrer, ser capturado, perder um companheiro ou virar procurado. Também dá para voltar a qualquer decisão e tentar de novo.
- **Imagens na hora certa.** Mais de 500 ilustrações aparecem no meio do texto quando combinam com a cena, e você pode gerar as suas.
- **No PC e no celular.** A história é escrita no computador até o fim, mesmo com o celular bloqueado.

<table>
  <tr>
    <td width="50%"><img src="docs/img/tela-ficha.webp" alt="A ficha: atributos, skills, missões, mapa e bolsa"></td>
    <td width="50%"><img src="docs/img/tela-diario.webp" alt="O Diário, na página de criaturas"></td>
  </tr>
  <tr>
    <td align="center"><sub>A ficha, com o progresso de cada skill</sub></td>
    <td align="center"><sub>O Diário anota tudo que você já encontrou</sub></td>
  </tr>
</table>

> [!NOTE]
> É fantasia sombria para adultos: tem violência, morte, crueldade e horror. O jogo é em inglês, a língua em que os modelos narram melhor. Os menus
> próprios e os guias estão em português. O que o jogo limita, e onde mudar: [docs/CONTEUDO.md](docs/CONTEUDO.md).

## O que você precisa

| | Mínimo testado | Observação |
|---|---|---|
| Sistema | Linux x86_64 | Feito no Pop!_OS. No Windows, deve funcionar pelo WSL 2, mas ninguém testou ainda |
| Memória | 16 GB | O modelo padrão ocupa uns 11 GB |
| Placa de vídeo | NVIDIA de 6 GB (GTX 1060) | Uma resposta de 800 palavras leva de 1 a 3 minutos nela |
| Disco | 17 GB | Mais 20 GB para gerar imagens novas |

## Instalar

```bash
git clone https://github.com/Canela-san/wildmarch.git
```

```bash
cd wildmarch && ./instalar.sh
```

O instalador baixa os programas, o modelo de 14 GB e as imagens prontas, e monta tudo dentro da pasta. Se a internet cair, rode de novo: ele
continua de onde parou. Depois:

```bash
wildmarch jogar
```

O navegador abre numa história nova. Escolha a carta **The System**, responda às perguntas do começo e jogue.

Para gerar as suas próprias imagens, instale também o gerador:

```bash
./instalar.sh imagens
```

## O comando `wildmarch`

| Comando | O que faz |
|---|---|
| `wildmarch jogar` | liga o jogo e abre no navegador |
| `wildmarch foco` | libera memória no computador e liga o jogo |
| `wildmarch parar` | desliga tudo |
| `wildmarch imagens` | abre o painel que gera as imagens |
| `wildmarch modelo` | mostra e troca os modelos de IA |
| `wildmarch historia` | guarda e carrega histórias |
| `wildmarch mudanca` | leva o seu jogo inteiro para outro computador |
| `wildmarch atualizar` | baixa a versão nova, sem mexer nas suas histórias |

## Trocar o modelo de IA

Modelos melhores aparecem o tempo todo, e trocar é um comando só:

```bash
wildmarch modelo narrador /caminho/do/modelo.gguf
```

O jogo lê o arquivo, descobre o formato de conversa e calcula quanto dele cabe na sua placa. O que narra, o que resume a história e o que desenha
são escolhidos separadamente, e a sua história continua de onde estava. Detalhes em [docs/MODELOS.md](docs/MODELOS.md).

## O mundo

<p align="center"><img src="docs/img/mundo.webp" alt="Lugares e criaturas de Ardenfall" width="100%"></p>
<p align="center"><img src="docs/img/gente.webp" alt="Alguns moradores da região de Greywater" width="100%"></p>

Greywater é só o começo. Há um porto livre onde tudo tem preço, uma capital com um rei morrendo, uma cidade santa que queima "falsas almas", anões que
herdam dívidas, uma floresta de elfos que não gostam de visita e, do outro lado do Mar Negro, a terra dos demônios. As estradas têm dias, custo e perigo.

O mundo é todo em arquivos de texto. Dá para acrescentar uma criatura, uma skill ou uma região inteira sem mexer no motor:
[docs/COMO_AMPLIAR.md](docs/COMO_AMPLIAR.md).

## Uma história de exemplo

A pasta [`historias/canela-o-ladrao-de-skills`](historias/canela-o-ladrao-de-skills/LEIA.md) tem uma campanha de verdade, ainda em andamento: um ladrão de
skills, uma patrulheira e uma floresta que está errada. Leia para ver como o jogo é, ou continue de onde ela parou:

```bash
wildmarch historia carregar canela-o-ladrao-de-skills
```

## Como funciona

```mermaid
flowchart LR
    V([Você escreve]) --> M[Motor do jogo<br>dados, ficha, mundo, tramas]
    M -->|só o que está em cena| N[Modelo narrador<br>KoboldCpp]
    N -->|texto| C[Conferência<br>números, nomes, mortes]
    C --> T([História na tela])
    C --> F[(Ficha e Diário)]
    F --> M
    T --> I[Escolha da imagem]
    I --> T
```

Modelos pequenos escrevem bem, mas erram contas, esquecem nomes e contam segredos cedo demais. Aqui eles não fazem nada disso. Antes de cada
resposta, o motor joga os dados e entrega ao modelo um resumo curto com o que importa agora. Depois, confere o que foi escrito e atualiza a ficha.

| Pasta | O que tem |
|---|---|
| `jogo/` | as extensões e os plugins do SillyTavern: a ficha, o Diário, as imagens, a fila de respostas |
| `mundo/` | o mundo em texto (regiões, criaturas, skills, tramas) e os testes do motor |
| `retratos/` | a lista das imagens, o painel e o gerador |
| `config/` | as escolhas de modelo, portas e versões |
| `scripts/` | o que o comando `wildmarch` usa |
| `docs/` | os guias |
| `historias/` | histórias guardadas |

São uns 30 testes automáticos, que rodam em cerca de 20 segundos sem precisar de modelo: `wildmarch testar`.

## Privacidade

O jogo roda inteiro na sua máquina. A internet serve só para instalar e atualizar, e nenhuma história sai do computador. Por padrão a página só
abre no próprio PC; o celular entra se você ligar `CELULAR=sim`, e só pela rede de casa ou pelo Tailscale.

## Feito com

[SillyTavern](https://github.com/SillyTavern/SillyTavern) (a tela),
[KoboldCpp](https://github.com/LostRuins/koboldcpp) (roda o modelo de texto),
[ComfyUI](https://github.com/comfyanonymous/ComfyUI) e [Animagine XL 4.0](https://huggingface.co/cagliostrolab/animagine-xl-4.0) (as imagens).
Os modelos são baixados das páginas dos autores e cada um tem a sua licença.

O código e o mundo de Wildmarch estão sob a [AGPL-3.0](LICENSE).
