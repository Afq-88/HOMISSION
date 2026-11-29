#!/usr/bin/env bash
# تحديث التطبيق المثبَّت: ينسخ الشيفرة من مجلد المشروع إلى /opt/talabak (الذي تعمل منه الخدمة) ثم يعيد التشغيل.
# الاستخدام (بعد git pull):  sudo bash ~/HOMISSION/talabak/deploy/update.sh
# لا يمس البيانات (/var/lib/talabak) ولا ملف الأسرار ولا حسابات المستخدمين.
set -euo pipefail
[ "$(id -u)" -eq 0 ] || { echo "شغّل السكربت بـ sudo"; exit 1; }
SRC="$(cd "$(dirname "$0")/.." && pwd)"; APP_DIR=/opt/talabak
[ -d "$APP_DIR" ] || { echo "لا يوجد $APP_DIR — ثبّت أولًا بـ vm-setup.sh"; exit 1; }
tar --exclude=./data --exclude=./node_modules --exclude=./.git -C "$SRC" -cf - . | tar -C "$APP_DIR" -xf -
chown -R root:talabak "$APP_DIR"; chmod -R g-w,o-rwx "$APP_DIR"
systemctl restart talabak
for i in 1 2 3 4 5 6 7 8; do sleep 1; if curl -fsS http://127.0.0.1:3000/healthz >/dev/null 2>&1; then echo "✓ تم التحديث والخدمة تعمل"; exit 0; fi; done
echo "✗ الخدمة لم تستجب بعد التحديث — شغّل: sudo journalctl -u talabak -n 30 --no-pager"; exit 1
