#!/usr/bin/env bash
# Liga o jogo: KoboldCpp (roda o modelo que narra) + SillyTavern (a tela). Chame pelo comando `wildmarch`:
#   wildmarch jogar                  liga tudo e abre o navegador
#   wildmarch jogar --sem-navegador  liga tudo sem abrir o navegador (para jogar só pelo celular)
#   wildmarch parar                  desliga tudo
#   wildmarch status                 mostra se está ligado e os endereços
# O modelo e as portas vêm de config/. Para trocar o modelo: wildmarch modelo
set -u
. "$(dirname "$(readlink -f "$0")")/comum.sh"

enderecos() {
  local casa ts
  echo "  No PC:                http://127.0.0.1:$PORTA_JOGO"
  [ "$CELULAR" = sim ] || { echo "  Celular: desligado (CELULAR=sim em config/local.conf)"; return 0; }
  casa=$(ip -4 -o addr show 2>/dev/null | awk '$4 ~ /^(192\.168|10)\./ {sub(/\/.*/, "", $4); print $4; exit}')
  ts=$(tailscale ip -4 2>/dev/null | head -1)
  [ -n "$casa" ] && echo "  Celular no Wi-Fi:     http://$casa:$PORTA_JOGO"
  [ -n "$ts" ] && echo "  Celular (Tailscale):  http://$ts:$PORTA_JOGO"
  return 0
}

parar() {
  for p in sillytavern koboldcpp koboldcpp_fundo; do
    if vivo "$p"; then kill "$(cat "$RUN/$p.pid")" && echo "  parado: $p"; fi
    esquecer "$p"
  done
}

case "${1:-}" in
  parar) parar; exit 0 ;;
  status)
    for p in koboldcpp sillytavern; do if vivo "$p"; then echo "  $p: ligado"; else echo "  $p: desligado"; fi; done
    enderecos; exit 0 ;;
esac

[ -d "$RPG/SillyTavern/node_modules" ] && [ -x "$NODE" ] || { echo "O jogo ainda não está instalado. Rode: ./instalar.sh"; exit 1; }
MODELO=$(modelos caminho narrador) || { echo "$MODELO"; exit 1; }
[ -f "$MODELO" ] || { echo "Falta o modelo que narra ($MODELO). Baixe com: wildmarch modelo baixar"; exit 1; }
mapfile -t OPCOES < <(modelos opcoes narrador)
modelos anotar || exit 1   # o formato de conversa do modelo, para o plugin rpg-fila

# A placa de vídeo não aguenta o jogo e o gerador de imagens juntos: se estiver gerando, para primeiro.
if vivo galeria || curl -s -o /dev/null "http://127.0.0.1:$PORTA_IMAGENS/system_stats"; then
  echo "== Parando a geração de imagens para liberar a placa de vídeo =="
  "$RPG/scripts/imagens.sh" parar
  sleep 3
  curl -s -o /dev/null -m 2 "http://127.0.0.1:$PORTA_IMAGENS/system_stats" && echo "  Aviso: o ComfyUI de outro projeto está ligado e ocupa a placa de vídeo. O jogo pode ficar lento ou não ligar."
fi

ligar_modelo() {   # ligar_modelo NOME PORTA opções...
  local nome=$1 porta=$2; shift 2
  setsid "$RPG/koboldcpp/koboldcpp" "$@" --host 127.0.0.1 --port "$porta" --skiplauncher --quiet > "$RPG/logs/$nome.log" 2>&1 < /dev/null &
  echo $! > "$RUN/$nome.pid"
}
# outro modelo, ou outras opções: religa
if vivo koboldcpp && ! tr '\0' ' ' < "/proc/$(cat "$RUN/koboldcpp.pid")/cmdline" | grep -qF -- "${OPCOES[*]} "; then
  echo "== Trocando de modelo =="; kill "$(cat "$RUN/koboldcpp.pid")"; sleep 4
fi
if ! vivo koboldcpp; then
  echo "== Carregando $(basename "$MODELO") com contexto de $CONTEXTO (leva 1 a 2 minutos) =="
  ligar_modelo koboldcpp "$PORTA_NARRADOR" "${OPCOES[@]}"
fi
if modelos separado; then
  if ! vivo koboldcpp_fundo; then
    F=$(modelos caminho fundo); [ -f "$F" ] || { echo "Falta o modelo do resumo ($F). Baixe com: wildmarch modelo baixar fundo"; exit 1; }
    echo "== Carregando $(basename "$F") para os resumos =="; mapfile -t OF < <(modelos opcoes fundo); ligar_modelo koboldcpp_fundo "$PORTA_FUNDO" "${OF[@]}"
  fi
elif vivo koboldcpp_fundo; then kill "$(cat "$RUN/koboldcpp_fundo.pid")"; esquecer koboldcpp_fundo; fi

if ! vivo sillytavern; then
  echo "== Ligando o SillyTavern =="
  cd "$RPG/SillyTavern" || exit 1
  setsid "$NODE" server.js --port "$PORTA_JOGO" --listen "$([ "$CELULAR" = sim ] && echo true || echo false)" --browserLaunchEnabled false > "$RPG/logs/sillytavern.log" 2>&1 < /dev/null &
  echo $! > "$RUN/sillytavern.pid"
fi

printf "   esperando o modelo carregar"; TENTOU=
for _ in $(seq 1 240); do
  if curl -s -o /dev/null "http://127.0.0.1:$PORTA_NARRADOR/api/v1/model"; then break; fi
  if ! vivo koboldcpp && [ -z "$TENTOU" ]; then   # a conta da placa foi otimista (outro programa usando, driver diferente): deixa o KoboldCpp decidir
    TENTOU=1; echo; echo "  não coube com essas opções; ligando no ajuste automático"
    ligar_modelo koboldcpp "$PORTA_NARRADOR" --model "$MODELO" --gpulayers -1 --contextsize "$CONTEXTO" --usemmap; sleep 2
  fi
  if ! vivo koboldcpp; then echo; echo "O KoboldCpp fechou com erro. Fim do log:"; tail -20 "$RPG/logs/koboldcpp.log"; exit 1; fi
  printf "."; sleep 2
done
echo " pronto."
# a página também demora para abrir (na primeira vez ela é montada): só avisa quando responder
if ! curl -s -o /dev/null "http://127.0.0.1:$PORTA_JOGO/"; then
  printf "   esperando a página do jogo"
  for _ in $(seq 1 180); do
    curl -s -o /dev/null "http://127.0.0.1:$PORTA_JOGO/" && break
    if ! vivo sillytavern; then echo; echo "O SillyTavern fechou com erro. Fim do log:"; tail -20 "$RPG/logs/sillytavern.log"; exit 1; fi
    printf "."; sleep 1
  done
  echo " pronta."
fi

[ "${1:-}" = --sem-navegador ] || { command -v xdg-open > /dev/null && xdg-open "http://127.0.0.1:$PORTA_JOGO" > /dev/null 2>&1; }
echo; enderecos; echo
echo "Modelo: $(basename "$MODELO" .gguf)   (trocar: wildmarch modelo)"
echo "Para desligar:  wildmarch parar"
