#!/usr/bin/env bash
# Deixa o notebook dedicado ao RPG local e já liga o jogo.
# Rode no terminal:  wildmarch foco
#   A interface gráfica continua ligada (dá para jogar no PC) e a rede, o Wi-Fi e o
#   Tailscale continuam ligados (dá para jogar pelo celular).
#   ATENÇÃO: para Docker e Ollama (containers e modelos rodando nesses serviços param) e
#   fecha os programas da lista FECHAR (config/local.conf). Salve o que estiver fazendo antes.
# Quase nada aqui é permanente: ao reiniciar o notebook, os serviços voltam ao normal.
# A única mudança que fica é a regra do firewall que libera a porta 8000 para a sua rede
# de casa e para o Tailscale (sem o jogo ligado, não há nada escutando nessa porta).
set -u

if [ "$(id -u)" -ne 0 ]; then
  exec sudo "$(readlink -f "$0")" "$@"
fi
USUARIO="${SUDO_USER:?rode com sudo, a partir do seu usuário}"
. "$(dirname "$(readlink -f "$0")")/comum.sh"

echo "== 1/4 Parando serviços que não são necessários =="
SERVICOS=(
  ollama docker docker.socket containerd                # IA local e containers (prendem RAM/GPU)
  smbd nmbd                                             # compartilhamento de arquivos Samba
  cups cups.socket cups.path cups-browsed               # impressão
  avahi-daemon avahi-daemon.socket                      # descoberta de rede
  bluetooth ModemManager switcheroo-control             # bluetooth, modem, troca de GPU
  fwupd fwupd-refresh.timer com.system76.SystemUpdater  # atualizações de firmware/sistema
  apt-daily.timer apt-daily-upgrade.timer unattended-upgrades packagekit
  apport whoopsie kerneloops                            # relatórios de erro
  cron anacron anacron.timer man-db.timer               # tarefas agendadas
  networkd-dispatcher
)
for s in "${SERVICOS[@]}"; do
  if systemctl is-active --quiet "$s" 2>/dev/null; then
    systemctl stop "$s" 2>/dev/null && echo "  parado: $s"
  fi
done
echo "  mantidos: interface gráfica, rede, Wi-Fi, Tailscale, temperatura/energia, driver NVIDIA"

echo "== 2/4 Fechando programas pesados =="
systemctl --user -M "$USUARIO@" stop \
  speech-dispatcher 'gvfs-*-volume-monitor' 'app-print*' \
  com.system76.SystemUpdater.Local flatpak-session-helper 2>/dev/null
for p in ${FECHAR:-}; do pkill -u "$USUARIO" -f "$p" 2>/dev/null && echo "  fechado: $p"; done
echo "  (o navegador fica aberto; para jogar no PC, use só uma aba)"

echo "== 3/4 Liberando o jogo para o celular no firewall =="
# Libera a rede local em que o notebook está agora (a faixa muda conforme o roteador).
for REDE in $(ip -4 -o route show scope link proto kernel | awk '$1 ~ /^(192\.168|10)\./ {print $1}'); do
  command -v ufw > /dev/null && ufw allow from "$REDE" to any port "$PORTA_JOGO" proto tcp comment 'wildmarch (Wi-Fi de casa)' > /dev/null
  echo "  rede local liberada: $REDE"
done
command -v ufw > /dev/null && ip link show tailscale0 > /dev/null 2>&1 && ufw allow in on tailscale0 to any port "$PORTA_JOGO" proto tcp comment 'wildmarch (Tailscale)' > /dev/null
echo "  porta $PORTA_JOGO liberada só para a rede de casa e o Tailscale"

echo "== 4/4 Ligando o jogo =="
sync
free -h | sed -n '1,2p'
sudo -u "$USUARIO" -H "$RPG/scripts/jogar.sh" --sem-navegador
echo
echo "No PC, abra o navegador em http://127.0.0.1:$PORTA_JOGO"
