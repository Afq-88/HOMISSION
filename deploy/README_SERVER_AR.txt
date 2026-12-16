تشغيل موقع KPTC على خادمك الشخصي بدومين مجاني وHTTPS
=======================================================
الموقع ملفات ثابتة فقط (لا يحتاج قاعدة بيانات ولا PHP ولا Node).
المطلوب: خادم لينكس (Ubuntu/Debian) له IP عام، والمنفذان 80 و 443 مفتوحان.

الخطوة 1 — ارفع الملفات
  - فك ضغط KPTC_Website_vXX.zip على جهازك، ثم انسخ المجلد إلى الخادم:
        scp -r KPTC_Website_vXX user@عنوان-الخادم:~/kptc
  - على الخادم شغّل:   sudo bash ~/kptc/deploy/deploy.sh
    (ينسخ الموقع إلى /var/www/kptc)

الخطوة 2 — دومين مجاني (DuckDNS)
  1. افتح https://www.duckdns.org وسجّل بحساب Google أو GitHub (مجاني).
  2. اكتب اسماً (مثل kptc-demo) واضغط add domain، ثم ضع عنوان IP العام لخادمك
     (تعرفه بالأمر:  curl ifconfig.me ) واضغط update ip.
  3. دومينك صار:  kptc-demo.duckdns.org  (غيّره في الملفات أدناه إلى اسمك).
  بدائل مجانية: freedns.afraid.org أو  no-ip.com

الخطوة 3 — شغّل الخادم مع شهادة HTTPS تلقائية (الطريقة الأسهل: Caddy)
        sudo apt update && sudo apt install -y caddy
        sudo cp ~/kptc/deploy/Caddyfile /etc/caddy/Caddyfile
        sudo nano /etc/caddy/Caddyfile      # غيّر الدومين إلى دومينك
        sudo systemctl restart caddy
  Caddy يطلب شهادة Let's Encrypt بنفسه ويجددها تلقائياً. افتح الدومين من الجوال.

  إن كان عندك Nginx بالفعل: استعمل deploy/nginx-kptc.conf بدل Caddy، ثم
        sudo certbot --nginx -d دومينك

التحديث لاحقاً: ارفع النسخة الجديدة وشغّل deploy.sh مجدداً (لا حاجة لإعادة تشغيل شيء).

ملاحظات
  - عرض قبل الاعتماد: الإعدادات تمنع فهرسة الموقع في محركات البحث (noindex). والأفضل تفعيل كلمة مرور
    للدخول (الأسطر المعلّقة في Caddyfile أو nginx-kptc.conf) حتى لا يراه إلا من تعطيه الرابط.
  - بدون دومين: يمكن تجربته على عنوان الخادم مباشرة بـ http (بعض الميزات كالتثبيت كتطبيق تحتاج HTTPS).
  - الخيار بالحاويات: deploy/docker-compose.yml (غير مجرَّب هنا).
  - الواجهة تعريفية: الدفع والحجز والحسابات تجريبية ومحفوظة في متصفح كل جهاز فقط.
  - لو كان خادمك خلف راوتر منزلي: افتح المنفذين 80 و 443 (Port Forwarding)، وإذا تغيّر
    IP بيتك فعّل تحديث DuckDNS التلقائي (ثبّت سكربت duckdns من موقعهم).
  - لا تضع مفاتيح أو كلمات مرور داخل الموقع.
