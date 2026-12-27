#!/usr/bin/env bash
# Roda todos os testes do jogo que não precisam de modelo nenhum, quatro de cada vez (P=7 ./rodar.sh muda isso) e com prioridade baixa. Uso: ./rodar.sh   ou   ./rodar.sh perdas.mjs morte.mjs
cd "$(dirname "$0")" || exit 1
NODE=../../node/bin/node; [ -x "$NODE" ] || NODE=$(command -v node); S=$(mktemp -d); trap 'rm -rf "${S:?}"' EXIT; export NODE S
SEM_MODELO=1 python3 todas.py > "$S/0lista" 2>&1 || cat "$S/0lista"
um() { local n; n=$(printf %s "$1" | tr ' /' '__'); case $1 in *.py) nice -n 19 python3 $1;; *) nice -n 19 "$NODE" $1;; esac > "$S/$n" 2>&1; local r=$?; echo "$r" > "$S/$n.rc"; [ $r = 0 ] && ! grep -qE '^ERRO|(^|[^0-9])[1-9][0-9]* (errad|aviso)' "$S/$n" && m='certo' || m='ERRO '; printf '%s  %-18s %s\n' "$m" "$1" "$(tail -1 "$S/$n" | cut -c1-110)"; [ "$m" = certo ] || grep -A2 '^ERRO' "$S/$n" | cut -c1-300 | head -12; }
export -f um
MEUS=$(ls ../../privado/testes/*.mjs ../../privado/testes/*.py 2>/dev/null)   # testes das suas linhas, se houver
IMAGENS=(); [ -f ../../jogo/extensoes/rpg-imagens/vetores.json ] && IMAGENS=('imagens.mjs 1/4' 'imagens.mjs 2/4' 'imagens.mjs 3/4' 'imagens.mjs 4/4')   # só com imagens já publicadas
# shellcheck disable=SC2086
[ $# = 0 ] && set -- "${IMAGENS[@]}" $MEUS 'fuzz.mjs 3 0' 'fuzz.mjs 3 3' 'fuzz.mjs 2 6' regioes.mjs mundo.mjs fila_regiao.py vivo.mjs morte.mjs perdas.mjs ganhos.mjs donos.mjs sons.mjs companhia.mjs venenos.mjs mestre.mjs mente.mjs sombra.mjs unicas.mjs antigos.mjs pergunta.mjs gente.mjs oficio.mjs cidade.mjs febre.mjs cena.mjs motor.mjs efeitos.mjs covil.mjs atributos.mjs cura.mjs chefe.mjs ritmo.mjs sentidos.mjs resiste.mjs cheia.mjs balanco.mjs poderes.mjs momentos.mjs glitch.mjs fundo.mjs diario.mjs ideias.mjs memoria.mjs voltar.mjs lugares.mjs continuacao.cjs formato.cjs
printf '%s\n' "$@" | xargs -P "${P:-4}" -I{} bash -c 'um "{}"' | tee "$S/tudo"
if grep -q '^ERRO' "$S/tudo"; then echo; echo 'Tem coisa errada acima.'; exit 1; fi; echo; echo "Tudo certo: $(grep -c '^certo' "$S/tudo") testes."
