# التحكم بالخادم عن بُعد (آمن، عبر Tailscale فقط)

**المبدأ:** لا تفتح أي منفذ على الراوتر ولا على الإنترنت العام. كل دخول إداري يمر عبر شبكتك الخاصة في Tailscale، وبحسابك أنت فقط.

## الخطوة ١ — تثبيت الأمرين على الماك (مرة واحدة، وأنت قريب منه)
```
git -C ~/HOMISSION pull
```
```
sudo bash ~/HOMISSION/talabak/deploy/install-remote-tools.sh --tailscale-ssh
```
هذا يثبّت أمرين ويفعّل **Tailscale SSH** (دخول بلا كلمات مرور ولا مفاتيح، ويتحكم به حسابك):
- `talabak-status` — لقطة صحة: الخادم، الخدمات، الإنترنت، القرص، البطارية، آخر نسخة احتياطية، آخر الأخطاء.
- `talabak-update` — تحديث بأمر واحد: نسخة احتياطية ← سحب آخر نسخة ← تحديث ← فحص صحة، مع رجوع للنسخة السابقة عند الحاجة.

> بديل: إن فضّلتَ OpenSSH التقليدي استخدم `--openssh` بدل `--tailscale-ssh`. لا تفتح المنفذ 22 على الراوتر أبدًا.

## الخطوة ٢ — السماح بالمنفذ 22 في سياسة Tailscale
افتح `login.tailscale.com/admin/acls/file`، **حدّد الكل والصق** النص التالي ثم Save. الفرق الوحيد عن النص الحالي: أُضيف `"tcp:22"` إلى قاعدة الماك.
```
// Example/default ACLs for unrestricted connections.
{
	"grants": [
		// AURA Private HTTPS Access - Allow authorized user access to AFQ90PC on TCP port 443 only.
		{
			"src": ["ahmedaanie.007@gmail.com"],
			"dst": ["100.75.118.99/32"],
			"ip":  ["tcp:443"],
		},

		// talabak (خادم طلبك معنا): لوحة الموظفين (443) + SSH للإدارة (22) — لحسابي أنا فقط
		{
			"src": ["ahmedaanie.007@gmail.com"],
			"dst": ["100.76.167.103/32"],
			"ip":  ["tcp:443", "tcp:22"],
		},
	],

	"ssh": [
		// الدخول بـ Tailscale SSH إلى أجهزتي أنا فقط، مع تأكيد دوري (check)
		{
			"action": "check",
			"src":    ["autogroup:member"],
			"dst":    ["autogroup:self"],
			"users":  ["autogroup:nonroot", "root"],
		},
	],

	"nodeAttrs": [
		{
			// Funnel policy, which lets tailnet members control Funnel
			// for their own devices.
			"target": ["autogroup:member"],
			"attr":   ["funnel"],
		},
	],
}
```

## الخطوة ٣ — جهاز التحكم (الآيباد/الجوال/لابتوب)
1. ثبّت تطبيق **Tailscale** وسجّل الدخول بنفس الحساب وشغّله.
2. ثبّت تطبيق SSH مثل **Termius** أو **Blink Shell** (للآيباد)، أو استخدم Terminal على اللابتوب.
3. اتصل بـ `ssh <اسم-المستخدم-على-الماك>@talabak` (أو عنوان Tailscale `100.76.167.103`). عند طلب تأكيد (check) افتح الرابط الذي يظهر وأكّد بحسابك.

## الخطوة ٤ — الاستخدام اليومي (عبر SSH)
| الغرض | الأمر |
|---|---|
| حالة الخادم | `talabak-status` |
| هل توجد تحديثات؟ | `talabak-update --check` |
| تحديث | `talabak-update` |
| تراجع للنسخة السابقة | `talabak-update --rollback` ثم لاحقًا `talabak-update --latest` |
| إعادة تشغيل الخدمة | `sudo systemctl restart talabak` |
| آخر السجلات | `sudo journalctl -u talabak -n 40 --no-pager` |
| كلمة مرور مدير جديدة | `sudo talabak-admin create-admin --username=admin --prompt` |
| إعادة تعيين 2FA لمستخدم | `sudo talabak-admin reset-2fa --username=اسم` |
| نسخة احتياطية الآن | `sudo talabak-admin backup` |
| إعادة تشغيل الجهاز | `sudo reboot` (يعود الخادم وTailscale تلقائيًا) |

## ما لا تحتاج SSH له (من لوحة المدير مباشرة)
الإعدادات، المستخدمون والصلاحيات، الخدمات والحقول وخياراتها، الإدارات، الأجهزة، التقارير والتصدير، النسخ الاحتياطي اليدوي، وسجل التدقيق.

## المراقبة حين تكون بعيدًا
1. **تنبيهات الجوال (ntfy):** فعّلها من لوحة المدير ← الإعدادات، فتصلك طلبات جديدة وتنبيه عند توقف النبض.
2. **نبض خارجي مجاني (Healthchecks.io):** أنشئ فحصًا وأعطِ رابطه للتثبيت `--heartbeat-url=…`؛ فإن انقطع الماك أو الإنترنت أو الكهرباء تصلك رسالة.
3. **منع الانقطاع من Tailscale:** في لوحة Tailscale ← Machines ← talabak ← **Disable key expiry**.
4. **السكون:** تأكد من تعطيله (`sudo systemctl mask sleep.target suspend.target hibernate.target hybrid-sleep.target`) وأن الجهاز موصول بالكهرباء.

## قواعد أمان
- لا تفتح SSH على الراوتر ولا عبر Funnel. الدخول عبر Tailscale فقط.
- حساب Tailscale هو مفتاح الخادم كله: فعّل التحقق بخطوتين عليه (Google/Apple/Microsoft).
- إن فُقد جهاز التحكم: من لوحة Tailscale احذف الجهاز فورًا (Machines ← Remove) وغيّر كلمات المرور.
- لا تشارك رموز الاسترداد ولا كلمات المرور في أي محادثة.

## إذا انقطع الوصول بالكامل
اطلب من أحد قريب من الماك فتح Terminal وتنفيذ `tailscale status` ثم `sudo tailscale up`، أو إعادة تشغيل الجهاز بالزر. كل شيء يعود تلقائيًا.
