#!/usr/bin/env bash
# يثبّت أمرَي talabak-update وtalabak-status على الخادم (مرة واحدة).
#   sudo bash install-remote-tools.sh                  تثبيت الأمرين
#   sudo bash install-remote-tools.sh --tailscale-ssh  + تفعيل Tailscale SSH (بلا مفاتيح ولا فتح منفذ للإنترنت)
#   sudo bash install-remote-tools.sh --openssh        + تفعيل خدمة OpenSSH (للدخول عبر Tailscale فقط)
set -euo pipefail
[ "$(id -u)" -eq 0 ] || { echo "شغّله بـ sudo"; exit 1; }
HERE="$(cd "$(dirname "$0")" && pwd)"; U="${SUDO_USER:-root}"; HOMEDIR=$(getent passwd "$U" | cut -d: -f6)
REPO="$(cd "$HERE/../.." && pwd)"; [ -d "$REPO/.git" ] || REPO="$HOMEDIR/HOMISSION"
for f in talabak-update talabak-status; do sed "s#__REPO__#$REPO#g" "$HERE/$f" > "/usr/local/bin/$f"; chmod 755 "/usr/local/bin/$f"; chown root:root "/usr/local/bin/$f"; done
mkdir -p /var/lib/talabak
echo "✓ ثُبِّت: talabak-update و talabak-status (المستودع: $REPO)"
for a in "$@"; do case "$a" in
  --tailscale-ssh) tailscale set --ssh && echo "✓ فُعّل Tailscale SSH (يتحكم به قسم \"ssh\" في سياسة Tailscale)";;
  --openssh) (apt-get install -y openssh-server >/dev/null 2>&1 || true); systemctl enable --now ssh 2>/dev/null || systemctl enable --now sshd; echo "✓ فُعّلت خدمة OpenSSH — لا تفتح المنفذ 22 على الراوتر أبدًا";;
esac; done
echo; echo "جرّب الآن:  talabak-status"
