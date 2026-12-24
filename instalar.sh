#!/usr/bin/env bash
# Instala o jogo nesta pasta. Pode rodar de novo quantas vezes quiser: continua de onde parou e não mexe nas suas histórias.
#   ./instalar.sh                  o jogo completo: programas, modelo que narra e imagens prontas
#   ./instalar.sh imagens          também o gerador de imagens (ComfyUI + Animagine, uns 15 GB)
#   ./instalar.sh --sem-modelo     não baixa o modelo de 14 GB (para usar um que você já tem)
#   ./instalar.sh --sem-pacote     não baixa as imagens prontas
#   ./instalar.sh --sem-perguntas  aceita as respostas padrão
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"
. scripts/comum.sh; . config/versoes.conf
GERADOR=; MODELO=1; PACOTE=1; PERGUNTA=1
for a in "$@"; do case $a in
  imagens) GERADOR=1 ;; --sem-modelo) MODELO= ;; --sem-pacote) PACOTE= ;; --sem-perguntas) PERGUNTA= ;;
  *) sed -n '2,8p' "$0" | sed 's/^# \?//'; exit 1 ;;
esac; done
passo() { printf '\n\033[1m== %s\033[0m\n' "$*"; }
falta() { command -v "$1" > /dev/null || FALTAM+=("$1"); }
sim() { local r; [ -n "$PERGUNTA" ] && [ -t 0 ] || return 1; read -rp "$1 [s/N] " r; [[ $r =~ ^[sSyY] ]]; }

passo "1/7 Conferindo o computador"
FALTAM=(); for c in git curl python3 tar unzip setsid; do falta "$c"; done
if [ ${#FALTAM[@]} -gt 0 ]; then
  echo "Faltam programas: ${FALTAM[*]}. No Ubuntu, Pop!_OS ou Debian:"; echo "  sudo apt install git curl python3 python3-venv tar unzip util-linux"; exit 1
fi
python3 -c 'import sys; sys.exit(sys.version_info < (3, 10))' || { echo "Precisa do Python 3.10 ou mais novo."; exit 1; }
case "$(uname -s)-$(uname -m)" in Linux-x86_64) ;; *) echo "Este instalador foi testado só em Linux de 64 bits (x86_64). No Windows, use o WSL 2."; exit 1 ;; esac
RAM=$(awk '/MemTotal/ {printf "%d", $2/1048576 + 0.5}' /proc/meminfo); VRAM=$(nvidia-smi --query-gpu=name,memory.total --format=csv,noheader 2>/dev/null | head -1 || true)
echo "  memória: $RAM GB | placa de vídeo: ${VRAM:-nenhuma NVIDIA (vai usar o processador ou o Vulkan, bem mais devagar)}"
[ "$RAM" -ge 15 ] || echo "  Atenção: o modelo padrão pede 16 GB de RAM. Com menos, escolha um menor: wildmarch modelo"
if ! python3 -c 'import PIL' 2> /dev/null; then   # só para converter as imagens
  python3 -m venv .venv && .venv/bin/pip install -q pillow; export PATH="$RPG/.venv/bin:$PATH"
fi

passo "2/7 Node.js $NODEJS"
if [ -x node/bin/node ] && [ "$(node/bin/node -v)" = "$NODEJS" ]; then echo "  já está aqui"
else mkdir -p node && curl -fL# "https://nodejs.org/dist/$NODEJS/node-$NODEJS-linux-x64.tar.xz" | tar -xJ --strip-components=1 -C node; fi
NODE="$RPG/node/bin/node"; export PATH="$RPG/node/bin:$PATH"

passo "3/7 KoboldCpp $KOBOLDCPP (roda o modelo)"
if [ -x koboldcpp/koboldcpp ]; then echo "  já está aqui"
else
  mkdir -p koboldcpp; V=koboldcpp-linux-x64; [ -n "$VRAM" ] || V=koboldcpp-linux-x64-nocuda
  curl -fL# -C - -o koboldcpp/baixando "https://github.com/LostRuins/koboldcpp/releases/download/$KOBOLDCPP/$V"; chmod +x koboldcpp/baixando; mv koboldcpp/baixando koboldcpp/koboldcpp
fi

passo "4/7 SillyTavern (a tela do jogo)"
if [ ! -f SillyTavern/server.js ]; then
  mkdir -p SillyTavern; git -C SillyTavern init -q; git -C SillyTavern remote add origin "$SILLYTAVERN_REPO" 2> /dev/null || true
  git -C SillyTavern fetch -q --depth 1 origin "$SILLYTAVERN"; git -C SillyTavern checkout -q FETCH_HEAD
fi
if [ -d SillyTavern/node_modules ]; then echo "  já está aqui"; else (cd SillyTavern && npm ci --omit=dev --no-audit --no-fund --loglevel=error); fi

passo "5/7 Montando o jogo"
python3 scripts/preparar.py
if [ ! -f config/local.conf ]; then
  if sim "Quer jogar também pelo celular, na rede de casa?"; then printf '%s\n' '# As suas escolhas. Vencem o config/padrao.conf e ficam fora do Git.' 'CELULAR=sim' > config/local.conf; fi
fi

passo "6/7 Imagens prontas da história"
if [ -z "$PACOTE" ]; then echo "  puladas"
elif [ -n "$(ls retratos/galeria 2> /dev/null | head -1)" ]; then echo "  já estão aqui"
elif curl -fL# -o .run/imagens.zip "$PACOTE_IMAGENS"; then
  python3 scripts/pacote.py abrir .run/imagens.zip && python3 retratos/exportar_galeria.py
else echo "  não consegui baixar agora. O jogo funciona sem elas; rode ./instalar.sh de novo depois."; fi

passo "7/7 Modelo que narra"
if [ -n "$MODELO" ]; then python3 scripts/modelos.py baixar || echo "  O jogo só liga com um modelo. Para continuar o download: wildmarch modelo baixar"
else echo "  pulado. Escolha o seu: wildmarch modelo narrador /caminho/do/modelo.gguf"; fi

if [ -n "$GERADOR" ]; then
  passo "Extra: gerador de imagens"
  [ -n "$VRAM" ] || { echo "  O gerador precisa de uma placa NVIDIA com pelo menos 6 GB."; exit 1; }
  command -v uv > /dev/null || { echo "  Instale o uv primeiro: https://docs.astral.sh/uv/getting-started/installation/"; exit 1; }
  if [ ! -f "$COMFYUI/main.py" ]; then git clone -q "$COMFYUI_REPO" "$COMFYUI" && git -C "$COMFYUI" checkout -q "$COMFYUI_VERSAO"; fi
  if [ ! -d "$COMFYUI/.venv" ]; then
    (cd "$COMFYUI" && uv venv -q --python 3.12 && uv pip install -q torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu126 && uv pip install -q -r requirements.txt)
  fi
  IP="$COMFYUI/custom_nodes/ComfyUI_IPAdapter_plus"; [ -d "$IP" ] || { git clone -q "$IPADAPTER_REPO" "$IP" && git -C "$IP" checkout -q "$IPADAPTER_VERSAO"; }
  pega() { [ -f "$2" ] || { mkdir -p "$(dirname "$2")"; echo "  $(basename "$2")"; curl -fL# -C - -o "$2.parte" "$1" && mv "$2.parte" "$2"; }; }
  pega https://huggingface.co/h94/IP-Adapter/resolve/main/sdxl_models/ip-adapter-plus_sdxl_vit-h.safetensors "$COMFYUI/models/ipadapter/ip-adapter-plus_sdxl_vit-h.safetensors"
  pega https://huggingface.co/h94/IP-Adapter/resolve/main/models/image_encoder/model.safetensors "$COMFYUI/models/clip_vision/CLIP-ViT-H-14-laion2B-s32B-b79K.safetensors"
  python3 scripts/modelos.py baixar imagens; python3 scripts/preparar.py > /dev/null
fi

passo "Comando wildmarch"
mkdir -p "$HOME/.local/bin" "$HOME/.local/share/applications"; ln -sfn "$RPG/wildmarch" "$HOME/.local/bin/wildmarch"
cat > "$HOME/.local/share/applications/wildmarch.desktop" <<T
[Desktop Entry]
Type=Application
Name=Wildmarch
Comment=RPG de fantasia narrado por IA local
Exec=$RPG/wildmarch jogar
Icon=applications-games
Terminal=false
Categories=Game;
Actions=imagens;parar;

[Desktop Action imagens]
Name=Gerar imagens
Exec=$RPG/scripts/abrir_no_terminal.sh imagens

[Desktop Action parar]
Name=Desligar o jogo
Exec=$RPG/wildmarch parar
T
case ":$PATH:" in *":$HOME/.local/bin:"*) ;; *) echo "  Ponha ~/.local/bin no PATH, ou use ./wildmarch nesta pasta." ;; esac
echo; echo "Pronto. Para jogar:  wildmarch jogar"
