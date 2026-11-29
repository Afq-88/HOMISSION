#!/usr/bin/env python3
"""يولّد public/route/data.js من route-data.json (حزمة «خط المباركية»). لا يغيّر المسار ولا موقع النقاط؛ يُنقّص دقة الإحداثيات إلى ٥ خانات (≈١ م) ويحسب تسلسل الشوارع التي يمر بها كل اتجاه.
الاستخدام: python3 scripts/build-route-data.py <مجلد-الحزمة>"""
import json, math, sys, os
src = sys.argv[1] if len(sys.argv) > 1 else '/tmp/mz/mubarakiya-route'
d = json.load(open(os.path.join(src, 'route-data.json')))
LAT0 = 29.37; KX = math.cos(math.radians(LAT0)) * 111320; KY = 110574
AR = {  # أسماء عربية للشوارع المعروفة فقط؛ غير المعروف لا يُسمّى
 'Abdulla Al- Mubarak Street': 'شارع عبدالله المبارك', 'Abdullah Al-Salem Street': 'شارع عبدالله السالم', 'Ahmed Al-Jaber Street': 'شارع أحمد الجابر',
 'Abdul Aziz Hamad Al Sager Street': 'شارع عبدالعزيز حمد الصقر', 'Omar Ibn Al-Khattab Street': 'شارع عمر بن الخطاب', 'Fahad Al Salem Street': 'شارع فهد السالم',
 "Shuhada'a Street": 'شارع الشهداء', 'Mubarak Al-Kabeer Street': 'شارع مبارك الكبير', 'Mubarak Al Kabeer Street': 'شارع مبارك الكبير', 'Khalid Ebn Al-Waleed Street': 'شارع خالد بن الوليد',
 'Al Soor Street': 'شارع السور', 'Ali Al-Salem Street': 'شارع علي السالم', 'Salhiya Street': 'شارع الصالحية', 'Othman Bin Affan Street': 'شارع عثمان بن عفان',
 'Maghreb Street': 'شارع المغرب', 'Sabah Al-Awal Road': 'طريق صباح الأول', 'Salah Aldin Al-Ayobi Street': 'شارع صلاح الدين الأيوبي', 'Oman Street': 'شارع عُمان',
 'Al-Wazzan Street': 'شارع الوزان', 'Thnayan Thnayan Al-Ghanim Street': 'شارع ثنيان الغانم', 'Abdul Minem Riyad Street': 'شارع عبدالمنعم رياض',
 'Monawer Motlaq Al Musailem Street': 'شارع منور مطلق المسيلم'}
def r5(c): return [round(c[0], 5), round(c[1], 5)]
def clean(cs):
    out = []
    for c in cs:
        p = r5(c)
        if not out or p != out[-1]: out.append(p)
    return out
roads = []; blds = []
for f in d['basemap']['features']:
    g = f['geometry']; p = f['properties']
    if p['type'] == 'road':
        if g['type'] == 'LineString': lines = [g['coordinates']]
        else: lines = g['coordinates']
        for ln in lines:
            c = clean(ln)
            if len(c) > 1: roads.append({'c': c, 'k': p.get('class', ''), 'n': p.get('name', '') or ''})
    else:
        polys = [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
        for pl in polys:
            c = clean(pl[0])
            if len(c) > 3: blds.append(c)
named = [r for r in roads if r['n'] and r['k'] not in ('footway', 'steps', 'pedestrian', 'track', 'service')]
def sd(p, a, b):
    ax, ay = a[0]*KX, a[1]*KY; bx, by = b[0]*KX, b[1]*KY; px, py = p[0]*KX, p[1]*KY
    dx, dy = bx-ax, by-ay; t = max(0, min(1, ((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy or 1e-9)))
    return math.hypot(px-(ax+t*dx), py-(ay+t*dy))
def nearest(p):
    best = (1e9, '')
    for r in named:
        cs = r['c']
        for i in range(len(cs)-1):
            dd = sd(p, cs[i], cs[i+1])
            if dd < best[0]: best = (dd, r['n'])
    return best[1] if best[0] < 22 else ''
def runs(route):
    pts = [r5(c) for c in route]; cum = [0.0]
    for a, b in zip(pts, pts[1:]): cum.append(cum[-1] + math.hypot((b[0]-a[0])*KX, (b[1]-a[1])*KY))
    segs = []
    for i in range(len(pts)-1):
        m = [(pts[i][0]+pts[i+1][0])/2, (pts[i][1]+pts[i+1][1])/2]; segs.append(nearest(m))
    rs = []
    for i, n in enumerate(segs):
        if rs and rs[-1]['n'] == n: rs[-1]['to'] = cum[i+1]
        else: rs.append({'n': n, 'from': cum[i], 'to': cum[i+1]})
    # دمج المقاطع القصيرة (ضجيج المطابقة) في السابق
    changed = True
    while changed:
        changed = False
        for i, r in enumerate(rs):
            if (r['to']-r['from'] < (18 if i == len(rs)-1 else 45) or not r['n']) and len(rs) > 1:
                if i > 0: rs[i-1]['to'] = r['to']
                else: rs[i+1]['from'] = r['from']
                rs.pop(i); changed = True; break
        merged = []
        for r in rs:
            if merged and merged[-1]['n'] == r['n']: merged[-1]['to'] = r['to']
            else: merged.append(dict(r))
        if len(merged) != len(rs): rs = merged; changed = True
    return [{'ar': AR.get(r['n'], ''), 'en': r['n'], 'from': round(r['from']), 'to': round(r['to'])} for r in rs], round(cum[-1])
out_runs, out_len = runs(d['out']); back_runs, back_len = runs(d['back'])
data = {'roads': roads, 'buildings': blds, 'out': clean(d['out']), 'back': clean(d['back']), 'start': r5(d['start']), 'drop': r5(d['drop']),
        'runs': {'out': out_runs, 'back': back_runs}, 'len': {'out': out_len, 'back': back_len}, 'names_ar': AR}
js = '/* بيانات خط المباركية — مولَّدة من route-data.json بـ scripts/build-route-data.py. الإحداثيات [lon, lat] WGS84.\n   خرائط الأساس © مساهمو OpenStreetMap (ODbL). المسار مستنتج من رسم ومطابق لشوارع OSM وليس مسار تشغيل معتمدًا؛ موضعا الوقوف تقريبيان. */\nwindow.MUB_DATA = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
open('public/route/data.js', 'w', encoding='utf8').write(js)
print('roads', len(roads), 'buildings', len(blds), 'size KB', len(js)//1024)
print('OUT', out_len, [(r['ar'] or r['en'], r['from'], r['to']) for r in out_runs])
print('BACK', back_len, [(r['ar'] or r['en'], r['from'], r['to']) for r in back_runs])
