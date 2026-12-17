"""Builds MISMO Media from src/ into two pages:
  - the copy served at resources.mismo.org/media/ (the repo's index.html; /marketing-hq/ until Nov 22, 2026), with the sign-in gate and the
    save-relay door (shim.html) wrapped around it
  - a plain copy with no sign-in, which the tests open with sample data
  - the test copy (out/test.html; test/index.html at resources.mismo.org/media/test/ once published), the live page
    with the test-only parts from test_copy.py (CN-213): it reads the real records and saves and sends nothing
Run: python3 build.py   (in the repo it lives in dev/; see DEVELOPING.md at the top of the repo)"""
import os, re, hashlib, datetime
from zoneinfo import ZoneInfo
B=os.path.dirname(os.path.abspath(__file__))+'/'
def first(*paths):
    for p in paths:
        if os.path.exists(B+p): return B+p
    raise SystemExit('missing: '+' or '.join(paths))
LOCAL=os.path.isdir(B+'resources')            # the working copy keeps the old layout; the repo's dev/ folder is flat
SHIM=first('resources/shim.html','shim.html'); LOGO=first('dev/logo.txt','logo.txt'); GATE=first('dev/gate.html','gate.html')
OUT_PLAIN=B+('index.html' if LOCAL else 'out/plain.html'); OUT_SITE=B+('resources/index.html' if LOCAL else 'out/site.html')
os.makedirs(os.path.dirname(OUT_SITE), exist_ok=True)
head=open(B+'src/head.html').read(); body=open(B+'src/body.html').read(); logo=open(LOGO).read()
ORDER=['app1.js','app2.js','app4.js','app5.js','app6.js','app7.js','app8.js','app9.js','app10.js','app11.js','app12.js','app13.js','app14.js','app15.js','app16.js','app17.js','app18.js','app19.js','app20.js','app21.js','app22.js','app23.js','app24.js','app25.js','app26.js','app27.js','app28.js','app29.js','app30.js','app31.js','app32.js','app33.js','app34.js','app35.js','app36.js','app37.js','app38.js','app39.js','app40.js','app41.js','app42.js','app43.js','app44.js','app45.js','app46.js','app47.js','app48.js','app49.js','app50.js','app51.js','app52.js','app53.js','app54.js','app55.js','app56.js','app3.js']
app=''.join(open(B+'src/'+f).read() for f in ORDER)
# the version shown on Help > System Health: build date (Eastern) + a short fingerprint of the code
et=datetime.datetime.now(ZoneInfo('America/New_York'))
if os.environ.get('BUILD_TIME'): et=datetime.datetime.fromisoformat(os.environ['BUILD_TIME'])
BUILD=et.strftime('%Y-%m-%d %H:%M ET')+' · '+hashlib.sha1(app.encode()).hexdigest()[:7]
app=app.replace('const BUILD = "__BUILD__";','const BUILD = "'+BUILD+'";')
# the plain copy (no sign-in), for the tests
open(OUT_PLAIN,'w').write(head+'\n'+logo+'</defs></svg>'+body+'<script>'+app+'</script>')
# resources.mismo.org copy
gate=open(GATE).read().rstrip('\n')  # the hide-until-signed-in block + session.js + sync (copied from Member 360)
shim=open(SHIM).read()
h2=head.replace('<title>Artifact - MISMO Media</title>\n','').replace('<meta name="claude:viewport-fit-sides" content="cover">\n','')
extra='''<meta http-equiv="Content-Security-Policy" content="object-src 'none'; base-uri 'self'">
<style>
/* the skeleton the Claude copy is wrapped in */
:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
body{margin:0}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}
/* sign-in, access and connection notices (resources.mismo.org) */
/* account button: squared corners, same as Team HQ */
#rs-account{flex:0 0 auto;display:inline-flex;align-items:center}
#rs-account .rs-who,#rs-account .rs-signin{border-radius:4px}
.banner{background:var(--warn-soft);color:var(--warn);border:1px solid var(--warn);border-radius:6px;padding:10px 14px;margin-bottom:16px;font-size:13px}
</style>'''
b2=body.replace('<span class="hqtop-r"><span class="eyebrow-m">Strategic Growth</span></span>','''<span class="hqtop-r"><span class="eyebrow-m">Strategic Growth</span>
    <!-- The shared account bubble every tool shows in this spot (session.js fills it). -->
    <div id="rs-account"></div></span>''')
b2=b2.replace('<main id="main">','<main id="main">\n  <div class="banner" id="savebanner" hidden></div>')
assert 'rs-account' in b2 and 'savebanner' in b2
# The page's safety list (Content-Security-Policy, Nov 7, 2026): the only places it may load code from or send
# data to. Pictures may come from any https site (news stories, YouTube), but data only goes to the save relay,
# the image flow, Higher Logic's picture store and the spreadsheet reader. Anything else is blocked and shows in
# System Health's error log. Add a site here (and test) before the page needs it.
CSP = "; ".join([
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://cdn.sheetjs.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "media-src 'self' data: blob: https:",
  "connect-src 'self' data: blob: https://rgvdi67cg27o5kcmiytcqbqnrm0hmztx.lambda-url.us-east-1.on.aws https://default867e5d11bde4499fb45e61572f9f33.7c.environment.api.powerplatform.com https://higherlogicdownload.s3.amazonaws.com https://cdn.sheetjs.com",
  "frame-src 'self' blob: https://collaborate.mismo.org https://www.mismo.org",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
])
top='''<!doctype html>
<!--
  MISMO Media (formerly Marketing HQ), resources.mismo.org/media/ (resources.mismo.org/marketing-hq/ until Nov 22, 2026)
  BEFORE UPLOADING A NEW COPY OF THIS FILE: download the current index.html from GitHub first
  and make your changes to that copy. Uploading an older copy silently undoes everything that
  changed since.
  Built the same way as Member 360, Summit HQ and the IIF Planning HQ: the shared resources.mismo.org
  sign-in (/assets/session.js) and the one door to the save relay (project key "marketing-hq", data
  in the PRIVATE repository GitMISMO/marketing-hq-data). No GitHub token or other secret ever goes
  in this file, and no records either: they all arrive from marketing-hq-data after sign-in.
-->
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="'''+CSP+'''">
<title>MISMO Media</title>
<link rel="icon" type="image/png" sizes="48x48" href="https://resources.mismo.org/assets/favicon-48x48.png">
'''
out=top+gate+'\n'+shim+'\n'+h2+'\n'+extra+'\n</head><body>\n'+logo+'</defs></svg>'+b2+'<script>'+app+'</script>\n</body></html>\n'
for bad in ['ghp_','github_pat_','Bearer ey']: assert bad not in out
open(OUT_SITE,'w').write(out)
# the test copy (CN-213, Dec 5, 2026): the same page with the test-only parts, made and checked by test_copy.py
import sys; sys.dont_write_bytecode = True; sys.path.insert(0, B); import test_copy
open(os.path.join(os.path.dirname(OUT_SITE), 'test.html'),'w').write(test_copy.make(out))
print(len(out), BUILD)
