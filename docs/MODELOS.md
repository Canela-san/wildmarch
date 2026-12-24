# Trocar os modelos de IA

O jogo não depende de um modelo específico. O texto e as imagens usam modelos separados, escolhidos na pasta `config/`. Quando sair um
modelo melhor, troque só ele: a história, a ficha e o mundo continuam os mesmos.

| Papel | O que faz | Padrão |
|---|---|---|
| `narrador` | escreve a história | MeroMero 26B-A4B |
| `fundo` | resume o que já aconteceu, para o narrador não esquecer | o mesmo do narrador |
| `imagens` | desenha retratos, lugares e lutas | Animagine XL 4.0 |

```bash
wildmarch modelo
```

## Usar um modelo de texto novo

Qualquer modelo em formato **GGUF** serve. Se você já tem o arquivo:

```bash
wildmarch modelo narrador /caminho/do/modelo.gguf
```

Para baixar de um link (por exemplo, do Hugging Face) e deixar no catálogo:

```bash
wildmarch modelo novo meu-modelo https://huggingface.co/.../modelo.Q4_K_M.gguf
```

```bash
wildmarch modelo narrador meu-modelo
```

```bash
wildmarch modelo baixar narrador
```

Vale na próxima vez que o jogo ligar. Para voltar: `wildmarch modelo narrador meromero`.

### O que acontece por trás

1. O `scripts/gguf.py` lê o cabeçalho do arquivo e descobre a família do modelo, quantas camadas ele tem e se é MoE.
2. O `scripts/modelos.py` calcula quanto dele cabe na sua placa de vídeo. Se a conta falhar, o jogo liga no ajuste automático do KoboldCpp.
3. O jogo escreve todos os pedidos num formato só. O `jogo/plugins/rpg-fila/formato.js` traduz para o formato daquele modelo na hora de enviar.

| Família | Exemplos | Formato |
|---|---|---|
| Mistral | Mistral Small, Cydonia | `mistral` |
| Gemma 4 | MeroMero | `gemma4` |
| Gemma 2 e 3 | | `gemma` |
| ChatML | Qwen, Hermes | `chatml` |
| Llama 3 | | `llama3` |
| Command R | | `command` |
| GLM 4 | | `glm` |

Testados jogando: Mistral e Gemma 4. As outras famílias têm testes do formato, mas ainda não foram jogadas. Se um modelo novo responder
esquisito, ponha `FORMATO=chatml` (ou outro da tabela) na ficha dele em `config/catalogo/texto/`. Para uma família que não está aqui,
acrescente uma linha em `FAMILIAS`, no `formato.js`, e a marca dela no `gguf.py`.

### Como escolher

- **Memória:** o arquivo precisa caber na soma da RAM com a memória da placa, com uns 3 GB de folga.
- **Velocidade:** em placa pequena, prefira os **MoE** (nome com `A4B`, `A3B`). Só uma parte deles trabalha em cada palavra. Um 26B MoE responde em
  1 a 3 minutos numa GTX 1060; um 24B comum, em 10 a 17.
- **Conteúdo:** o mundo tem guerra, crueldade e morte. Modelos que recusam cenas pesadas quebram a história.
- **Idioma:** as regras do mestre e o mundo estão em inglês, e o jogo foi testado em inglês.

## Um modelo só para os resumos

```bash
wildmarch modelo fundo /caminho/de/um/modelo-pequeno.gguf
```

Ele roda em outro servidor, no processador, e deixa a placa de vídeo para o narrador. Precisa de RAM para os dois. Com 16 GB, deixe o padrão:

```bash
wildmarch modelo fundo narrador
```

## Trocar o modelo de imagens

Serve qualquer checkpoint da família **SDXL** (Illustrious, NoobAI, Pony...). Copie `config/catalogo/imagens/animagine-xl-4.conf`, troque os campos
e escolha:

```bash
wildmarch modelo imagens NOME
```

Os pedidos usam etiquetas no estilo do Danbooru, então modelos treinados com elas funcionam melhor. Cada um entende outras palavras de
qualidade: ajuste `QUALIDADE`, `PASSOS` e `CFG` na ficha. Trocar de modelo não refaz as imagens prontas.

## Ajuste fino

Copie qualquer linha de `config/padrao.conf` para `config/local.conf` e mude lá. As mais úteis:

- `CONTEXTO`: quanto da história o modelo lê por vez. Mais contexto usa mais memória.
- `OPCOES_NARRADOR`: opções do KoboldCpp escritas à mão, no lugar das calculadas. Por exemplo, `OPCOES_NARRADOR="--gpulayers 99 --moecpu 20"`.
