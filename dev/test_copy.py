"""The test copy of MISMO Media (CN-213, approved by Jonna Dec 5, 2026), made the Member 360 way.

The test copy (test/index.html, served at resources.mismo.org/media/test/) is the live page with three test-only parts:
  1. right after <meta charset="utf-8">: test-copy-head.txt (keeps search engines out, sets window.MM_TEST and refuses
     every save, upload, email, Teams post, MyMISMO push, flow and file write; only reads and signing in get through)
  2. var PREVIEW = true; in the save-relay door (dev/shim.html) instead of var PREVIEW = false; (nothing saves, polls or uploads)
  3. right before the last </body></html>: test-copy-tail.txt (the TEST COPY ribbon and the tab title)
make() adds them, strip() takes them out again, and strip(make(page)) is always the page itself, so the file that was
tried in the test copy is exactly what Publish a Version makes live.

  python3 dev/test_copy.py make  <live page> <test copy>
  python3 dev/test_copy.py strip <test copy> <live page>
  python3 dev/test_copy.py check <test copy>            (it is a test copy and strips cleanly into a live page)
"""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)) + '/'
HEAD = open(D + 'test-copy-head.txt').read().rstrip('\n')
TAIL = open(D + 'test-copy-tail.txt').read().rstrip('\n')
CHARSET = '<meta charset="utf-8">'
LIVE_SW, TEST_SW = 'var PREVIEW = false;', 'var PREVIEW = true;'
END = '</body></html>'

class Bad(Exception): pass

def is_test(page): return HEAD in page or TEST_SW in page or TAIL in page

def make(page):
    if is_test(page): raise Bad('this page already has a test-only part')
    if page.count(CHARSET) < 1: raise Bad('no <meta charset="utf-8"> to put the test guard after')
    if page.count(LIVE_SW) != 1: raise Bad('expected exactly one "%s" (dev/shim.html)' % LIVE_SW)
    if END not in page: raise Bad('no </body></html> to put the ribbon before')
    out = page.replace(CHARSET, CHARSET + HEAD, 1).replace(LIVE_SW, TEST_SW, 1)
    i = out.rindex(END)
    out = out[:i] + TAIL + out[i:]
    if strip(out) != page: raise Bad('the test copy would not strip back into the same page')
    return out

def strip(page):
    if page.count(CHARSET + HEAD) != 1: raise Bad('the test guard (dev/test-copy-head.txt) is not right after <meta charset="utf-8"> exactly once')
    if page.count(TEST_SW) != 1: raise Bad('expected exactly one "%s"' % TEST_SW)
    i = page.rfind(TAIL + END)
    if i < 0 or page.count(TAIL) != 1: raise Bad('the ribbon (dev/test-copy-tail.txt) is not right before the last </body></html> exactly once')
    out = page[:i] + page[i + len(TAIL):]
    out = out.replace(CHARSET + HEAD, CHARSET, 1).replace(TEST_SW, LIVE_SW, 1)
    if is_test(out): raise Bad('a test-only part is still there after taking them out')
    return out

if __name__ == '__main__':
    a = sys.argv[1:]
    try:
        if len(a) == 3 and a[0] in ('make', 'strip'):
            src = open(a[1]).read()
            out = make(src) if a[0] == 'make' else strip(src)
            os.makedirs(os.path.dirname(os.path.abspath(a[2])), exist_ok=True)
            open(a[2], 'w').write(out)
        elif len(a) == 2 and a[0] == 'check':
            live = strip(open(a[1]).read())
            print('A test copy; it strips cleanly into a live page (%d characters).' % len(live))
        else:
            print(__doc__); sys.exit(2)
    except Bad as e:
        print('Test copy problem:', e); sys.exit(1)
