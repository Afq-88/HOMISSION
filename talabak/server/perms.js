'use strict';
// نظام الصلاحيات: المدير (role=admin) يملك كل شيء دائمًا؛ بقية المستخدمين يحملون قائمة صلاحيات محددة.
// الخادم هو المرجع النهائي — وواجهة اللوحة تُخفي ما لا يملكه المستخدم فقط للراحة.
const CATALOG = [
  { k: 'requests.all', g: 'الطلبات', l: 'عرض كل الطلبات', d: 'بدونها يرى الموظف طلبات إدارته والمسندة له فقط' },
  { k: 'requests.edit', g: 'الطلبات', l: 'تعديل الطلبات', d: 'الحالة والنتيجة والمتابعة وبيانات العميل وتوثيق التواصل' },
  { k: 'requests.create', g: 'الطلبات', l: 'تسجيل طلب نيابة عن الزائر', d: '' },
  { k: 'requests.assign', g: 'الطلبات', l: 'إسناد الطلبات لموظفين آخرين', d: 'بدونها يُسند الموظف الطلب لنفسه فقط' },
  { k: 'requests.manage', g: 'الطلبات', l: 'أرشفة الطلبات وتصنيف المكرر والتجريبي', d: '' },
  { k: 'requests.delete', g: 'الطلبات', l: 'حذف الطلبات نهائيًا', d: 'للتجريبي والمؤرشف فقط، ويتطلب إعادة تأكيد كلمة المرور' },
  { k: 'reports.view', g: 'التقارير والبيانات', l: 'عرض التقارير', d: '' },
  { k: 'duplicates.manage', g: 'التقارير والبيانات', l: 'صفحة الطلبات المكررة', d: '' },
  { k: 'export.data', g: 'التقارير والبيانات', l: 'تصدير التقارير والطلبات (بلا بيانات تواصل)', d: '' },
  { k: 'export.pii', g: 'التقارير والبيانات', l: 'تصدير بيانات التواصل (أسماء وهواتف)', d: 'حسّاسة: تتطلب إعادة تأكيد كلمة المرور' },
  { k: 'dashboard.view', g: 'الإدارة', l: 'مركز التحكم ولوحة المؤشرات', d: 'المؤشرات وحالة النظام وعدد الزوار الآن (المتصلون من الموظفين للمدير فقط)' },
  { k: 'announcements.manage', g: 'الإدارة', l: 'إعلانات الموظفين والزوار', d: 'شريط إعلان يظهر للموظفين أو للزوار' },
  { k: 'kiosks.manage', g: 'الإدارة', l: 'أجهزة الجناح وملصق QR والروابط', d: '' },
  { k: 'services.manage', g: 'الإدارة', l: 'الخدمات والحقول وخياراتها', d: '' },
  { k: 'departments.manage', g: 'الإدارة', l: 'الإدارات', d: '' },
  { k: 'settings.manage', g: 'الإدارة', l: 'إعدادات الفعالية والنصوص', d: '' },
  { k: 'users.manage', g: 'الإدارة', l: 'المستخدمون والصلاحيات', d: 'لا يستطيع منح صلاحية لا يملكها ولا تعديل المديرين' },
  { k: 'shifts.use', g: 'الفريق والمناوبات', l: 'تسجيل الحضور في الجناح وملاحظة التسليم', d: 'يبدأ مناوبته وينهيها ويكتب ما يحتاج زميله القادم معرفته' },
  { k: 'shifts.manage', g: 'الفريق والمناوبات', l: 'جدول المناوبات وساعات الحضور', d: 'للمشرف: من حضر ومتى وكم ساعة، لكل يوم' },
  { k: 'team.view', g: 'الفريق والمناوبات', l: 'أداء الفريق', d: 'للمشرف: الطلبات المفتوحة والمنجزة وسرعة أول تواصل لكل موظف' },
  { k: 'templates.manage', g: 'الفريق والمناوبات', l: 'إدارة الردود الجاهزة', d: 'نصوص رسائل موحّدة يستخدمها الفريق مع العملاء' },
  { k: 'privacy.manage', g: 'الأمان والبيانات', l: 'الاحتفاظ وإخفاء الهوية', d: 'إخفاء الهوية والأرشفة والحذف حسب المدة' },
  { k: 'backups.manage', g: 'الأمان والبيانات', l: 'النسخ الاحتياطي', d: '' },
  { k: 'audit.view', g: 'الأمان والبيانات', l: 'سجل التدقيق', d: '' },
];
const KEYS = new Set(CATALOG.map(x => x.k)), ALL = CATALOG.map(x => x.k);
const DEFAULT_STAFF = ['requests.edit', 'requests.create', 'shifts.use'];
// قوالب جاهزة لتسهيل التعيين (يمكن تعديلها بعد اختيارها)
const PRESETS = [
  { id: 'staff', name: 'موظف', perms: DEFAULT_STAFF },
  { id: 'viewer', name: 'مشاهد (قراءة فقط)', perms: ['requests.all', 'reports.view'] },
  { id: 'supervisor', name: 'مشرف', perms: ['requests.all', 'requests.edit', 'requests.create', 'requests.assign', 'requests.manage', 'reports.view', 'duplicates.manage', 'export.data', 'shifts.use', 'shifts.manage', 'team.view', 'templates.manage', 'dashboard.view'] },
  { id: 'coordinator', name: 'منسّق الجناح', perms: ['requests.edit', 'requests.create', 'kiosks.manage', 'shifts.use', 'shifts.manage'] },
];
const parse = v => { try { const a = JSON.parse(v); return Array.isArray(a) ? a : null; } catch { return null; } };
const sanitize = list => [...new Set((Array.isArray(list) ? list : []).filter(k => KEYS.has(k)))];
let enabledFn = () => true; const configure = o => { if (o && o.enabled) enabledFn = o.enabled; };
const userPerms = u => (!u ? [] : u.role === 'admin' ? ALL : (enabledFn() && parse(u.perms) ? sanitize(parse(u.perms)) : DEFAULT_STAFF));
const can = (u, k) => !!u && (u.role === 'admin' || userPerms(u).includes(k));
module.exports = { configure, CATALOG, PRESETS, ALL, DEFAULT_STAFF, KEYS, sanitize, userPerms, can };
