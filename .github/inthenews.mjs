// CN-114 (approved by Jonna Nov 29, 2026): the stories MISMO Media keeps on its In the News list, for the In the News
// section of MyMISMO's News window. This builds the public file inthenews.json (resources.mismo.org/media/inthenews.json)
// from marketing-hq-data's data/news.json, the list the MISMO team keeps on the In the News page.
//
//   node .github/inthenews.mjs <marketing-hq-data news.json> <inthenews.json>
//
// Shape (a contract with MyMISMO: add fields, never rename):
//   {"updated":"<ISO>","items":[{"headline","outlet","url","date":"YYYY-MM-DD"}]}
// Rules: other outlets writing about MISMO only (kind mention, never a press release), and only stories a person has
// kept: anything hidden (Removed) or still marked auto (found by the web search, LinkedIn or email and not yet checked)
// is left out. Newest first, at most 24, https links only. Public fields only: no notes, summary, from, subject,
// edition or who saved it. The file is left exactly as it is when the input can't be read or nothing is kept yet, and
// rewritten only when the list changes ("updated" is then the time of that change).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

export const MAX = 24;
const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

export function build(store, before, now = new Date()) {
  const docs = store && store.docs && typeof store.docs === 'object' ? store.docs : null;
  if (!docs) return { why: 'The In the News records could not be read.' };
  const items = Object.keys(docs).filter(k => k.startsWith('news/')).map(k => docs[k])
    .filter(n => n && !n.hidden && !n.auto && (n.kind || 'mention') === 'mention' && /^https:\/\//i.test(String(n.url || '').trim())
      && /^\d{4}-\d{2}-\d{2}$/.test(n.date || '') && clean(n.headline, 300))
    .sort((a, b) => b.date.localeCompare(a.date) || clean(a.headline, 300).localeCompare(clean(b.headline, 300)))
    .slice(0, MAX)
    .map(n => ({ headline: clean(n.headline, 300), outlet: clean(n.outlet, 120), url: String(n.url).trim().slice(0, 1000), date: n.date }));
  if (!items.length) return { why: 'No In the News story has been kept yet.' };
  const same = before && before.updated && JSON.stringify(before.items) === JSON.stringify(items);
  return { changed: !same, file: { updated: same ? before.updated : now.toISOString(), items } };
}

if (import.meta.url === 'file://' + process.argv[1]) {
  const [src, out] = process.argv.slice(2);
  let store; try { store = JSON.parse(readFileSync(src, 'utf8')); } catch { store = null; }
  let before = null; if (existsSync(out)) { try { before = JSON.parse(readFileSync(out, 'utf8')); } catch { before = null; } }
  const r = build(store, before);
  if (r.why) { console.log(r.why + ' inthenews.json is left as it is.'); process.exit(0); }
  if (!r.changed) { console.log('Nothing new: ' + r.file.items.length + ' stories.'); process.exit(0); }
  writeFileSync(out, JSON.stringify(r.file, null, 2) + '\n');
  console.log('inthenews.json: ' + r.file.items.length + ' stories (newest ' + r.file.items[0].date + ').');
}
