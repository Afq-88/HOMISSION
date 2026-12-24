#!/usr/bin/env python3
"""Build the public/presentation edition into ./public (no staff or control pages).
Usage: python3 tools/public.py [--keep-exec]
The staff edition (full site) is untouched."""
import os, re, shutil, sys, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public')
# control / staff pages that must not exist in the public edition
HIDE = ['portal', 'siteadmin', 'adminai', 'realestate', 'reai', 'tenant', 'staffid', 'exec']
if '--keep-exec' in sys.argv: HIDE.remove('exec')
for a in sys.argv:
    if a.startswith('--keep='):
        for k in a[7:].split(','):
            if k in HIDE: HIDE.remove(k)
FILES = {'portal':'KPTC_Portal.html','exec':'KPTC_Executive_Landing.html','siteadmin':'KPTC_SiteAdmin.html',
         'adminai':'KPTC_AdminAI.html','realestate':'KPTC_RealEstate.html','reai':'KPTC_RE_AI.html','tenant':'KPTC_Tenant.html','staffid':'KPTC_StaffID.html'}
SKIP_TOP = {'.git','public','tools','worker','deploy','node_modules','src','FIREBASE.txt','WALLET.txt','README.txt','firebase.json','firestore.rules','.firebaserc','firebase.public.json'}
if os.path.isdir(OUT): shutil.rmtree(OUT)
os.makedirs(OUT)
for n in os.listdir(ROOT):
    if n in SKIP_TOP or n.endswith('.zip'): continue
    s, d = os.path.join(ROOT, n), os.path.join(OUT, n)
    shutil.copytree(s, d) if os.path.isdir(s) else shutil.copy2(s, d)
for i in HIDE:
    p = os.path.join(OUT, 'pages', i + '.html')
    if os.path.exists(p): os.remove(p)
# shell
ip = os.path.join(OUT, 'index.html'); s = open(ip, encoding='utf-8').read()
m = re.search(r'var PAGES=(\[.*?\]);\n', s, re.S)
dec = json.JSONDecoder(); arr, end = dec.raw_decode(m.group(1))
arr = [p for p in arr if p['id'] not in HIDE]
s = s[:m.start(1)] + json.dumps(arr, ensure_ascii=False) + s[m.start(1)+end:]
a = re.search(r"var STAFF = \[.*?\];", s, re.S); assert a; s = s.replace(a.group(0), 'var STAFF = [];')
b = "h += '<details class=\"sv-d sv-sm\"><summary>للموظفين والإدارة</summary>"; assert b in s
s = s.replace(b, "if (STAFF.length) " + b, 1)
s = s.replace('<meta charset="UTF-8">', '<meta charset="UTF-8">\n<meta name="robots" content="noindex,nofollow">', 1)
open(ip, 'w', encoding='utf-8').write(s)
# inside pages: drop links to hidden pages (anchors and their <li>)
names = [FILES[i] for i in HIDE if i in FILES] + (['KPTC_Admin_AI.html','KPTC_RealEstate_AI.html','KPTC_RE_AI.html','KPTC_Client_Portal.html'] if True else [])
pat_name = '|'.join(re.escape(n) for n in names)
for fn in os.listdir(os.path.join(OUT, 'pages')):
    p = os.path.join(OUT, 'pages', fn); t = open(p, encoding='utf-8').read(); o = t
    t = re.sub(r'<li>\s*<a\b[^>]*href="(?:%s)[^"]*"[^>]*>.*?</a>\s*</li>' % pat_name, '', t, flags=re.S)
    t = re.sub(r'<a\b[^>]*href="(?:%s)[^"]*"[^>]*>.*?</a>' % pat_name, '', t, flags=re.S)
    hide = '<style>' + ('' if 'portal' not in HIDE else '.kp-staff,a[href^="KPTC_Portal"],') + '#sbAdmin,html body a[href^="KPTC_SiteAdmin"],a[href^="KPTC_Tenant"],a[href^="KPTC_RealEstate"],a[href^="KPTC_Admin_AI"],a[href^="KPTC_Client_Portal"]{display:none!important}</style>'
    t = t.replace('</head>', hide + '</head>', 1)
    if t != o: open(p, 'w', encoding='utf-8').write(t)
open(os.path.join(OUT, 'robots.txt'), 'w').write('User-agent: *\nDisallow: /\n')
print('public edition ->', OUT, '| hidden:', ', '.join(HIDE))
