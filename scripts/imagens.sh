#!/usr/bin/env bash
# Gera as imagens da galeria do RPG (NPCs, lugares, batalhas) no ComfyUI, aos poucos.
#   wildmarch imagens          abre o painel: progresso ao vivo, imagens prontas, começar e parar por tecla
#   wildmarch imagens gerar    pausa o modelo do jogo, gera as imagens que faltam e abre o painel
#   wildmarch imagens gerar 30 gera só as 30 primeiras da fila, publica no jogo e desliga o gerador
#   wildmarch imagens gerar 2h      gera o que couber em 2 horas (também serve 90min, ou 23:30 = até essa hora)
#   wildmarch imagens parar    para de gerar e publica no jogo as imagens prontas
#   wildmarch imagens depois   termina a imagem de agora e só então para
#   wildmarch imagens primeiro ID [ID...]   põe essas imagens na frente da fila (vale até com a geração andando)
#   wildmarch imagens refazer ID [ID...]    tira a imagem da galeria e põe uma versão nova na frente da fila; a antiga vai para retratos/descartadas
#   wildmarch imagens publicar     manda para o jogo mudanças de legenda ou palavras-chave (as imagens novas vão sozinhas)
#   wildmarch imagens status   mostra o progresso uma vez, sem abrir o painel
#   wildmarch imagens fazer ID [ID...]   faz (ou refaz) só essas imagens e desliga o gerador
#                                          (ID:semente tenta outra versão, ex.: maddy2:123)
#   wildmarch imagens regiao saltmere    põe na frente da fila as imagens de uma região, para preparar uma viagem
#                                          (sem nome mostra a lista; "auto" volta a seguir a história; no painel é a tecla r)
# Fechar o painel não para a geração: ela roda em segundo plano, o computador não dorme no meio e um aviso aparece quando acaba.
# A placa de vídeo não aguenta o jogo e o gerador juntos. O `wildmarch jogar` para a geração sozinho.
# A lista de imagens fica em retratos/galeria.py.
set -u
. "$(dirname "$(readlink -f "$0")")/comum.sh"; LOG="$RPG/logs/galeria.log"
export RPG_PREVIA="$RUN/previa.ppm"
# medido na GTX 1060 (22/12): 9% mais rápido por passo e a mesma imagem. --fp16-unet e --force-channels-last não mudam nada,
# --force-fp16 fica 3,5x mais LENTO e a compilação (TorchCompile) não existe para esta placa.
RAPIDO="--disable-dynamic-vram"
PORTA="$PORTA_IMAGENS"; export COMFY_API="http://127.0.0.1:$PORTA"
no_terminal() { [ -t 0 ] && [ -t 1 ]; }
painel() { exec python3 -I "$RPG/retratos/painel.py" "$@"; }

# Só para o que este script ligou: um ComfyUI de outro projeto seu nunca é tocado. A marca fica no ambiente do processo.
meu_comfy() { local p; for p in $(pgrep -f "main.py --listen 127.0.0.1 --port $PORTA"); do grep -qzx "RPG_GALERIA=1" "/proc/$p/environ" 2>/dev/null && echo "$p"; done; }
comfy_parar() {   # o ComfyUI não tem nada a salvar: as imagens prontas já estão na pasta
  local p; p=$(meu_comfy); [ -n "$p" ] && kill $p 2>/dev/null
  rm -f "${RUN:?}/comfyui.pid"
}

publicar() { python3 -I "$RPG/retratos/exportar_galeria.py" | sed 's/^/  /'; }

acordado() {   # o computador não suspende no meio da rodada (a tela pode apagar normalmente)
  if systemd-inhibit --what=sleep --who=teste --why=teste --mode=block true 2>/dev/null; then
    systemd-inhibit --what=sleep --who="Galeria do RPG" --why="Gerando imagens" --mode=block "$@"
  else "$@"; fi
}

placa_ocupada() {   # MB que OUTROS programas estão usando na placa de vídeo; falha se ela está livre
  local mb; mb=$(nvidia-smi --query-gpu=memory.used --format=csv,noheader,nounits 2>/dev/null | head -1); [ "${mb:-0}" -gt 1200 ] && echo "$mb"
}

comfy_ligar() {
  curl -s -o /dev/null "$COMFY_API/system_stats" && return 0
  [ -f "$COMFYUI/main.py" ] || { echo "O gerador de imagens não está instalado. Rode: ./instalar.sh imagens"; return 1; }
  cd "$COMFYUI" || return 1
  # sem herdar outro ambiente Python ativo no terminal: vale o .venv do ComfyUI
  setsid env -u VIRTUAL_ENV -u PYTHONPATH -u PYTHONHOME RPG_GALERIA=1 uv run --no-project main.py --listen 127.0.0.1 --port "$PORTA" --preview-method none $RAPIDO \
    > "$RPG/logs/comfyui.log" 2>&1 < /dev/null &
  echo $! > "${RUN:?}/comfyui.pid"
  cd - > /dev/null || true
  for _ in $(seq 1 90); do
    curl -s -o /dev/null "$COMFY_API/system_stats" && return 0
    vivo comfyui || break
    sleep 2
  done
  echo "O gerador não ligou. O motivo está em logs/comfyui.log"; return 1
}

# Põe uma rodada para andar em segundo plano: comecar QUANTAS (0 = todas; ou "2h", "23:30") [ID...]
comecar() {
  if vivo galeria; then echo "Já está gerando."; return 1; fi
  local conta; conta=$(python3 -I "$RPG/retratos/quanto.py" "$RPG/logs/galeria_feitas.jsonl" "$([ "$1" = 0 ] || echo "$1")" 2>&1) || { echo "Não entendi \"$1\": $conta. Use 40, 2h, 90min ou 23:30."; return 1; }
  shift; set -- "$conta" "$@"
  if vivo koboldcpp; then
    kill "$(cat "$RUN/koboldcpp.pid")"; rm -f "${RUN:?}/koboldcpp.pid"
    echo "  modelo do jogo pausado (para jogar de novo: wildmarch jogar)"; sleep 4
  fi
  if [ -z "$(meu_comfy)" ] && curl -s -o /dev/null -m 2 "$COMFY_API/system_stats"; then
    echo "O ComfyUI já está ligado por outro projeto. Feche ele antes, para um não atrapalhar o outro."; return 1
  fi
  local mb; if [ -z "$(meu_comfy)" ] && mb=$(placa_ocupada) && [ -z "${FORCA:-}" ]; then
    echo "Outro programa está usando a placa de vídeo ($mb MB). Feche ele antes, ou use FORCA=1 na frente do comando para gerar mesmo assim."; return 1
  fi
  rm -f "${RUN:?}/galeria.parado" "${RUN:?}/galeria_estado.json" "${RUN:?}/galeria.erro"
  setsid "$0" _rodar "$@" < /dev/null >> "$LOG" 2>&1 &
  echo $! > "${RUN:?}/galeria.pid"
}

case "${1:-painel}" in
  painel) if no_terminal; then painel; else painel --foto; fi ;;
  status) painel --foto ;;
  gerar)
    vivo galeria || comecar "${2:-0}" || exit 1
    if no_terminal; then painel; else echo "Gerando em segundo plano. Progresso: wildmarch imagens"; fi ;;
  fazer)
    shift
    if [ $# -eq 0 ]; then echo "uso: wildmarch imagens fazer ID [ID...]   (os ids ficam no galeria.py)"; exit 1; fi
    if vivo galeria; then echo "Tem uma geração rodando. Pare antes: wildmarch imagens parar"; exit 1; fi
    comecar 0 "$@" || exit 1
    if no_terminal; then painel; fi
    while vivo galeria; do sleep 2; done; tail -n $(( $# + 2 )) "$LOG" | sed 's/^/  /' ;;
  parar)
    if vivo galeria; then pkill -P "$(cat "$RUN/galeria.pid")" 2>/dev/null; kill "$(cat "$RUN/galeria.pid")" 2>/dev/null; fi
    pkill -f "$RPG/retratos/gerar_galeria.py" 2>/dev/null
    rm -f "${RUN:?}/galeria.pid"; touch "${RUN:?}/galeria.parado"; comfy_parar
    echo "  geração parada"; publicar ;;
  depois)
    if vivo galeria; then touch "$RUN/galeria.depois"; echo "  a geração para depois da imagem de agora"; else echo "  não tem nada sendo gerado"; fi ;;
  primeiro|refazer)
    [ $# -gt 1 ] || { echo "uso: wildmarch imagens $1 ID [ID...]"; exit 1; }
    (cd "$RPG/retratos" && python3 - "$@" <<'PY'
import sys, fila, galeria
ids = {g[0] for g in galeria.GALERIA}
for i in reversed(sys.argv[2:]):   # o primeiro que você escreveu fica na frente
    if i not in ids: print(f"  {i}: esse id não existe no galeria.py"); continue
    if sys.argv[1] == "refazer": g = fila.refazer(i); print(f"  {i}: vai ser refeita" + (f" (a antiga está em {g.relative_to(fila.SAIDA.parent.parent)})" if g else ""))
    elif (fila.SAIDA / f"{i}.png").exists(): print(f"  {i}: já está pronta. Para outra versão: wildmarch imagens refazer {i}")
    else: fila.por_na_frente(i, tirar=False); print(f"  {i}: na frente da fila")
PY
    ) ;;
  publicar) publicar ;;
  regiao)
    (cd "$RPG/retratos" && python3 - "${2:-}" <<'PY'
import sys, fila
r = sys.argv[1].lower().replace("-", "_")
if r in fila.NOMES or r == "auto":
    fila.escolher("" if r == "auto" else r); print("  A fila segue a história." if r == "auto" else f"  Na frente da fila: {fila.NOMES[r]}.")
else:
    print("  uso: wildmarch imagens regiao NOME\n  nomes: " + ", ".join(fila.NOMES) + ", auto\n  agora: " + (fila.escolhida() or "auto (segue a história)"))
PY
    ) ;;
  _comecar) shift; comecar "$@" ;;   # usado pelo painel
  _rodar)                            # a rodada em si, já em segundo plano
    read -r N ATE <<< "$2"; shift 2; export ATE
    trap 'comfy_parar; rm -f "${RUN:?}/galeria.pid"' EXIT
    if ! comfy_ligar; then   # o painel mostra este recado
      grep -v "^\s*$" "$RPG/logs/comfyui.log" | tail -1 | cut -c1-200 > "${RUN:?}/galeria.erro"; exit 1
    fi
    # gera o que falta (duas passadas: a segunda pega imagens acrescentadas à lista durante a primeira) e publica no jogo
    export LIMITE=$N; acordado python3 -I "$RPG/retratos/gerar_galeria.py" "$@"
    publicar
    if [ "$N" -eq 0 ] && [ $# -eq 0 ] && ! grep -q '"porque": "[^"]' "${RUN:?}/galeria_estado.json" && [ "$(SO_LISTAR=1 python3 -I "$RPG/retratos/gerar_galeria.py" | head -c 2)" != "0 " ]; then
      acordado python3 -I "$RPG/retratos/gerar_galeria.py"; publicar
    fi ;;
  *) echo "uso: wildmarch imagens [painel | gerar [40 | 2h | 23:30] | parar | depois | status | publicar | regiao [NOME] | fazer ID... | primeiro ID... | refazer ID...]" ;;
esac
