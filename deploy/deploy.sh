#!/usr/bin/env bash
# يرفع الموقع إلى /var/www/kptc على خادمك. شغّله من داخل الخادم بعد فك الضغط:
#   sudo bash deploy/deploy.sh
set -e
DEST=/var/www/kptc
HERE="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$DEST"
for f in index.html manifest.webmanifest favicon-16.png favicon-32.png apple-touch-icon.png; do cp "$HERE/$f" "$DEST/"; done
for d in pages assets src icons; do rm -rf "$DEST/$d"; cp -r "$HERE/$d" "$DEST/$d"; done
chmod -R a+rX "$DEST"
echo "تم. الموقع في $DEST"
