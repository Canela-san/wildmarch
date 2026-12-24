# Usado pelos outros scripts: onde está o projeto e quais são as escolhas de config/.
RPG="$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")/.." && pwd)"; RUN="$RPG/.run"
mkdir -p "$RUN" "$RPG/logs"
# config/padrao.conf, depois config/local.conf (o que você mudou), depois variáveis WM_... do terminal
# shellcheck disable=SC1091
{ . "$RPG/config/padrao.conf"; [ -f "$RPG/config/local.conf" ] && . "$RPG/config/local.conf"; }
for _v in $(compgen -e WM_); do printf -v "${_v#WM_}" '%s' "${!_v}"; done; unset _v
COMFYUI="${COMFYUI:-$RPG/ComfyUI}"; COMFYUI="${COMFYUI/#\~/$HOME}"
[ -d "$RPG/.venv/bin" ] && PATH="$RPG/.venv/bin:$PATH"
NODE="$RPG/node/bin/node"; [ -x "$NODE" ] || NODE="$(command -v node || true)"
vivo() { [ -f "$RUN/$1.pid" ] && kill -0 "$(cat "$RUN/$1.pid")" 2>/dev/null; }
esquecer() { rm -f "${RUN:?}/${1:?}.pid"; }   # apaga só a anotação de que o programa está ligado
modelos() { python3 "$RPG/scripts/modelos.py" "$@"; }
