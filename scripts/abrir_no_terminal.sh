#!/usr/bin/env bash
# Abre um comando do wildmarch numa janela de terminal. Usado pelo atalho do menu de aplicativos.
W="$(dirname "$(readlink -f "$0")")/../wildmarch"
for t in cosmic-term kitty alacritty wezterm foot; do command -v "$t" > /dev/null && exec "$t" -e "$W" "$@"; done
for t in gnome-terminal ptyxis; do command -v "$t" > /dev/null && exec "$t" -- "$W" "$@"; done
exec "${TERMINAL:-xterm}" -e "$W" "$@"
