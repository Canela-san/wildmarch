<p align="center"><img src="docs/img/capa.webp" alt="Wildmarch" width="100%"></p>

<p align="center">
  <b>A dark fantasy RPG where you are the main character of a light novel.</b><br>
  The narrator is an AI model running on your own computer.
</p>

<p align="center"><a href="README.md">Português</a></p>

---

You died in a bus crash. In the dark, a blue window opens: **choose one Unique Skill**. A moment later you are standing in the mud of Greywater, a town at
the edge of a forest nobody crosses, with a level 1 status sheet and no manual.

You write what your character does, in your own words. The narrator tells what happens, like a chapter of a book. There is no list of correct answers, and
the world does not wait for you: people keep secrets, some creatures are far beyond you today, and some decisions cannot be taken back.

<table>
  <tr>
    <td width="58%"><img src="docs/img/tela-luta.webp" alt="A fight, with the System window and an image of the skill being used"></td>
    <td width="42%"><img src="docs/img/tela-celular.webp" alt="The game on a phone"></td>
  </tr>
</table>

## What is in the game

- **A story that remembers.** The model narrates and a program handles the rest: HP, EXP, skills, money, days, wounds, who is with you and who has died. Numbers
  do not change because the model got confused.
- **Skills to steal, merge and raise.** There are more than 200 ready-made skills across eight ranks, and the model can invent more. You can steal one from each enemy,
  fuse two together, or build a master of poisons, minds or shadows that grows with everything it absorbs. Some exist only once in the world.
- **A handwritten world.** Ardenfall has ten regions, about 350 entries for places and people, 268 creatures and dozens of plots. Only what belongs to your
  current location enters the scene.
- **Slow mysteries.** The model only knows the current step of each plot. It cannot spoil the ending, because it has not been told what it is.
- **Consequences.** You can die, be captured, lose a companion or become wanted. You can also go back to any decision and try again.
- **Images at the right moment.** More than 500 illustrations appear inside the text when they match the scene, and you can generate your own.
- **On PC and phone.** The story keeps being written on the computer even if your phone is locked.

> [!NOTE]
> This is dark fantasy for adults, with violence, death, cruelty and horror. The story is played in English. The game's own menus, the `wildmarch` command and
> the guides are in Brazilian Portuguese.

## Requirements

| | Smallest setup tested | Notes |
|---|---|---|
| System | Linux x86_64 | Built on Pop!_OS. WSL 2 should work on Windows, but nobody has tested it yet |
| Memory | 16 GB | The default model takes about 11 GB |
| Graphics card | 6 GB NVIDIA (GTX 1060) | An 800-word reply takes 1 to 3 minutes on it |
| Disk | 17 GB | 20 GB more to generate new images |

## Install

```bash
git clone https://github.com/Canela-san/wildmarch.git
```

```bash
cd wildmarch && ./instalar.sh
```

The installer downloads the programs, the 14 GB model and the ready-made images, and keeps everything inside the folder. If your connection drops, run it
again: it continues where it stopped. Then:

```bash
wildmarch jogar
```

Your browser opens on a new story. Pick the card **The System**, answer the opening questions and play. To generate your own images, also run
`./instalar.sh imagens`.

## Commands

| Command | What it does |
|---|---|
| `wildmarch jogar` | starts the game and opens the browser |
| `wildmarch foco` | frees memory on the computer, then starts the game |
| `wildmarch parar` | stops everything |
| `wildmarch imagens` | opens the image generation panel |
| `wildmarch modelo` | lists and changes the AI models |
| `wildmarch historia` | saves and loads stories |
| `wildmarch mudanca` | moves your whole game to another computer |
| `wildmarch atualizar` | gets the new version without touching your stories |

## Changing the AI model

```bash
wildmarch modelo narrador /path/to/model.gguf
```

The game reads the file, finds out its chat format and works out how much of it fits on your card. The models that narrate, summarize and draw are chosen
separately, and your story continues where it was. See [docs/MODELOS.md](docs/MODELOS.md).

## How it works

Small models write well, but they get sums wrong, forget names and give secrets away too early. Here they do none of that. Before each reply, the engine rolls
the dice and hands the model a short summary of what matters right now. Afterwards it checks what was written and updates the sheet.

About 30 automated tests run in roughly 20 seconds without a model: `wildmarch testar`.

## Privacy

Everything runs on your machine. The internet is only used to install and update, and no story leaves the computer.

## Built with

[SillyTavern](https://github.com/SillyTavern/SillyTavern) (interface), [KoboldCpp](https://github.com/LostRuins/koboldcpp) (text model),
[ComfyUI](https://github.com/comfyanonymous/ComfyUI) and [Animagine XL 4.0](https://huggingface.co/cagliostrolab/animagine-xl-4.0) (images). Models are downloaded
from their authors' pages, each under its own license.

The code and the world of Wildmarch are under the [AGPL-3.0](LICENSE).
