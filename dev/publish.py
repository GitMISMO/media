#!/usr/bin/env python3
"""MISMO Media: Publish a Version (CN-213, approved by Jonna Dec 5, 2026), the Member 360 way.
Run by .github/workflows/publish.yml (Actions > Publish a Version); nobody uploads index.html.

  publish            makes the test copy live: takes the test-only parts out of test/index.html (dev/test_copy.py),
                     checks the result (every script parses, no tokens, no test-only part left), saves it as
                     releases/<version>.html and makes it index.html
  rollback VERSION   makes an earlier saved version live again, and resets the test copy to match it

releases/index.json lists every version ever made live (version, sha256, when, who, how) and the history of publishes
and rollbacks. The live page as it stood before the first publish is saved too (…-before), so there is always something
to roll back to. Nothing in releases/ is ever deleted.
"""
import argparse, datetime, hashlib, json, os, re, subprocess, sys, tempfile
from zoneinfo import ZoneInfo

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.dont_write_bytecode = True
sys.path.insert(0, HERE)
import test_copy  # noqa: E402

REL = os.path.join(ROOT, 'releases')
IDX = os.path.join(REL, 'index.json')
LIVE = os.path.join(ROOT, 'index.html')
TEST = os.path.join(ROOT, 'test', 'index.html')
MSG = os.path.join(HERE, 'out', 'commit-message.txt')
NOW = datetime.datetime.now(datetime.timezone.utc)
STAMP = NOW.strftime('%Y-%m-%dT%H:%M:%SZ')
ET = NOW.astimezone(ZoneInfo('America/New_York'))

def sha(s): return hashlib.sha256(s.encode('utf-8')).hexdigest()
def read(p):
    with open(p, encoding='utf-8') as f: return f.read()
def write(p, s):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f: f.write(s)

def summary(line):
    p = os.environ.get('GITHUB_STEP_SUMMARY')
    if p:
        with open(p, 'a', encoding='utf-8') as f: f.write(line + '\n')
    print(line)

def stop(msg):
    print('::error::' + msg); summary('Nothing changed: ' + msg); sys.exit(1)

def load():
    if os.path.exists(IDX): return json.loads(read(IDX))
    return {'live': '', 'versions': [], 'history': []}

def save(idx): write(IDX, json.dumps(idx, indent=1, ensure_ascii=False) + '\n')

def new_name(idx, base):
    used = {v['version'] for v in idx['versions']}
    name, n = base, 0
    while name in used:
        n += 1; name = base + 'abcdefghijklmnopqrstuvwxyz'[n - 1]
    return name

def page_checks(live, label):
    """The same checks the Check MISMO Media action makes on a page: every inline script parses, no token, and (for
    the live page) no test-only part left."""
    bad = []
    for w in ('ghp_', 'github_pat_', 'Bearer ey'):
        if w in live: bad.append('something that looks like a token is in the page')
    if test_copy.is_test(live): bad.append('a test-only part is still in it')
    if 'var PREVIEW = false;' not in live: bad.append('it would not save (PREVIEW is not false)')
    blocks = re.findall(r'<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>', live, re.S)
    with tempfile.TemporaryDirectory() as d:
        for i, b in enumerate(blocks):
            p = os.path.join(d, 'b%d.js' % i); write(p, b)
            r = subprocess.run(['node', '--check', p], capture_output=True, text=True)
            if r.returncode: bad.append('script block %d does not parse: %s' % (i, r.stderr[:500]))
    if bad: stop('%s failed its checks, so nothing was published (the live page is unchanged): %s' % (label, '; '.join(bad)))
    print('%s: %d script blocks parse, no tokens, no test-only part.' % (label, len(blocks)))

def keep_current_live(idx, by):
    """The live page now, saved as a version if it isn't one yet (the first run, or a page built before this)."""
    live = read(LIVE); s = sha(live)
    for v in idx['versions']:
        if v['sha256'] == s: return v['version'], s
    name = new_name(idx, ET.strftime('%Y%m%d-%H%M') + '-before')
    write(os.path.join(REL, name + '.html'), live)
    idx['versions'].append({'version': name, 'sha256': s, 'savedAt': STAMP, 'by': by,
                            'how': 'the live page as it stood before this publish (it had not been saved as a version)'})
    return name, s

def publish(idx, by, note):
    if not os.path.exists(TEST): stop('There is no test copy yet (test/index.html). Push a change to main and let Check MISMO Media finish first.')
    was, live_sha = keep_current_live(idx, by)
    try: cand = test_copy.strip(read(TEST))
    except test_copy.Bad as e: stop("The test copy can't be published: " + str(e))
    if sha(cand) == live_sha:
        idx['live'] = was
        summary('The test copy is already live (version %s). Nothing to publish.' % was)
        return 'Publish a Version: the test copy is already live as version ' + was
    page_checks(cand, 'The page made from the test copy')
    name = new_name(idx, ET.strftime('%Y%m%d-%H%M'))
    write(os.path.join(REL, name + '.html'), cand)
    write(LIVE, cand)
    idx['versions'].append({'version': name, 'sha256': sha(cand), 'savedAt': STAMP, 'by': by,
                            'how': 'published from the test copy' + (': ' + note if note else '')})
    idx['history'].append({'at': STAMP, 'by': by, 'action': 'publish', 'version': name, 'replaced': was})
    idx['live'] = name
    summary('Published version %s (replacing %s). To undo, run Publish a Version again with %s.' % (name, was, was))
    return 'Publish MISMO Media version ' + name + ' (from the test copy)'

def rollback(idx, by, version):
    if not re.fullmatch(r'[0-9]{8}-[0-9]{4}[a-z]?(-before)?[a-z]?', version):
        stop("'%s' isn't a version name. Version names look like 20261205-1530; the list is in releases/index.json." % version)
    entry = next((v for v in idx['versions'] if v['version'] == version), None)
    path = os.path.join(REL, version + '.html')
    if not entry or not os.path.exists(path):
        stop("There's no saved version %s. Saved versions: %s" % (version, ', '.join(v['version'] for v in idx['versions']) or 'none yet'))
    was, _ = keep_current_live(idx, by)
    old = read(path)
    if sha(old) != entry['sha256']: stop("releases/%s.html doesn't match its fingerprint in releases/index.json, so it wasn't used." % version)
    page_checks(old, 'Version ' + version)
    try: test = test_copy.make(old)
    except test_copy.Bad as e: stop("Version %s can't be made live: %s" % (version, e))
    write(LIVE, old); write(TEST, test)
    idx['history'].append({'at': STAMP, 'by': by, 'action': 'rollback', 'version': version, 'replaced': was})
    idx['live'] = version
    summary('Rolled back to version %s (replacing %s). The test copy was reset to match it; the next change pushed to main '
            'rebuilds the test copy from dev/, and the changes are still in the repository history.' % (version, was))
    return 'Roll MISMO Media back to version ' + version

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('action', choices=['publish', 'rollback'])
    ap.add_argument('--version', default='')
    ap.add_argument('--by', default='')
    ap.add_argument('--note', default='')
    a = ap.parse_args()
    idx = load(); idx.setdefault('versions', []); idx.setdefault('history', [])
    msg = publish(idx, a.by, a.note) if a.action == 'publish' else rollback(idx, a.by, a.version.strip())
    save(idx); write(MSG, msg + '\n')
    return 0

if __name__ == '__main__':
    sys.exit(main())
