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


======================================================================
دليلك أنت: خادم لينكس في البيت (راوتر منزلي) + دومين مجاني
======================================================================
1) ثبّت الملفات:  sudo bash ~/kptc/deploy/deploy.sh

2) الدومين المجاني (DuckDNS):
   - www.duckdns.org ← سجّل بحساب Google أو GitHub ← أضف اسماً (مثل kptc-demo).
   - انسخ "token" الظاهر في صفحتك.
   - لأن IP البيت يتغير: ثبّت التحديث التلقائي بالسكربت deploy/duckdns-update.sh (خطواته في أعلاه).

3) الراوتر (Port Forwarding):
   - ادخل لوحة الراوتر (غالباً 192.168.1.1) ← Port Forwarding / Virtual Server.
   - وجّه المنفذين 80 و 443 (TCP) إلى عنوان الخادم الداخلي (مثل 192.168.1.50).
   - ثبّت للخادم عنواناً داخلياً ثابتاً (DHCP Reservation) حتى لا يتغير.

4) خادم الويب مع HTTPS:
        sudo apt update && sudo apt install -y caddy
        sudo cp ~/kptc/deploy/Caddyfile /etc/caddy/Caddyfile
        sudo nano /etc/caddy/Caddyfile   # غيّر kptc-demo.duckdns.org إلى دومينك، وفعّل basic_auth
        sudo systemctl restart caddy

5) الفحص: من الجوال (بيانات الجوال لا الواي فاي) افتح  https://اسمك.duckdns.org

إذا لم يفتح من خارج البيت:
   - بعض مزودي الإنترنت يضعون شبكتك خلف CGNAT، فلا يصلح Port Forwarding. اسأل المزود عن "IP عام" أو
     استعمل بديلاً لا يحتاج فتح منافذ:  Cloudflare Tunnel (مجاني)  أو  Tailscale Funnel.
   - بعض المزودين يحجبون المنفذ 80، وهو يلزم لشهادة HTTPS التلقائية.
   - تأكد من جدار الحماية في الخادم:  sudo ufw allow 80,443/tcp

أمان البيت:
   - لا تفتح إلا 80 و 443، ولا تفتح SSH للعموم.
   - فعّل كلمة المرور (basic_auth) ما دام العرض قبل الاعتماد.
