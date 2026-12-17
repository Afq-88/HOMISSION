#!/usr/bin/env bash
# يحدّث عنوان IP لدومين DuckDNS تلقائياً (لأن IP البيت قد يتغير).
# الإعداد مرة واحدة:
#   1) sudo nano /etc/kptc-duckdns.env    ثم اكتب سطرين:
#        DOMAIN=kptc-demo          (الاسم فقط بدون .duckdns.org)
#        TOKEN=الرمز-الظاهر-في-صفحتك-على-duckdns
#   2) sudo chmod 600 /etc/kptc-duckdns.env
#   3) sudo cp deploy/duckdns-update.sh /usr/local/bin/ && sudo chmod +x /usr/local/bin/duckdns-update.sh
#   4) sudo crontab -e   وأضف السطر:   */5 * * * * /usr/local/bin/duckdns-update.sh >/dev/null 2>&1
# (غير مجرَّب هنا لأن الشبكة في بيئة التطوير لا تصل إلى duckdns.)
set -e
. /etc/kptc-duckdns.env
curl -fsS "https://www.duckdns.org/update?domains=${DOMAIN}&token=${TOKEN}&ip=" -o /dev/null
