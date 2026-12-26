#!/usr/bin/env bash
# Roda os testes numa cópia limpa do commit, sem as suas imagens, o seu privado/ nem nada que o Git ignora: é o que o GitHub vê.
# O que só funciona nesta máquina aparece aqui, antes do envio. Uso: ./como_no_github.sh [commit]
cd "$(dirname "$0")/../.." || exit 1
RAIZ=$PWD; C=$(git rev-parse --verify -q "${1:-HEAD}^{commit}") || { echo "Commit não encontrado: $1"; exit 1; }
# shellcheck disable=SC2046
unset $(git rev-parse --local-env-vars)   # dentro de um gancho, o Git aponta tudo para o repositório de origem
D=$(mktemp -d); trap 'rm -rf "${D:?}"' EXIT
git clone -q --shared --no-checkout "$RAIZ" "$D/copia" && git -C "$D/copia" checkout -q "$C" || exit 1
[ -d node ] && ln -s "$RAIZ/node" "$D/copia/node"
[ -d jogo/node_modules ] && ln -s "$(readlink -f jogo/node_modules)" "$D/copia/jogo/node_modules"
cd "$D/copia" || exit 1
{ python3 mundo/gerar_estado.py && python3 retratos/listar_personagens.py; } > "$D/gerar" 2>&1 || { cat "$D/gerar"; echo 'Não gerou o mundo numa cópia limpa.'; exit 1; }
./mundo/testes/rodar.sh > "$D/saida" 2>&1; r=$?
grep -v '^certo' "$D/saida" | sed '/^$/d'; [ $r = 0 ] || echo 'Numa cópia limpa isto falha, então falharia no GitHub também.'
exit $r
