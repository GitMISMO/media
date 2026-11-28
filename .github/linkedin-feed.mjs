// CN-105 (approved by Jonna Nov 28, 2026): MISMO's latest LinkedIn posts for MyMISMO's "MISMO on LinkedIn" tile and
// window. This builds the public file linkedin.json (resources.mismo.org/media/linkedin.json) from what the LinkedIn
// page workflow in marketing-hq-data already reads every 3 hours (data/linkedin.json, read only with the LinkedIn API).
//
//   node .github/linkedin-feed.mjs <marketing-hq-data linkedin.json> <linkedin.json>
//
// Shape (a contract with MyMISMO: add fields, never rename):
//   {"updated":"<ISO>","followers":<number>,"posts":[{"url","date":"YYYY-MM-DD","text","media","likes","comments"}]}
// Rules: the newest 15 posts, newest first, only posts public on MISMO's page (the read marks each post public:
// visibility PUBLIC and on the page's feed, not a sponsored "dark" post; a post not yet marked is left out). text is
// the post's own words, up to 700 characters, with mentions as plain names (@[Name](urn:li:...) -> Name), hashtags as
// #Tag and LinkedIn's backslash escapes removed. Nothing else (no impressions, clicks, shares or engagement). The file
// is left exactly as it is when the last read failed, the input can't be read or no public post is known; it is
// rewritten only when followers or the posts change, and "updated" is then the time of the read.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

export const MAX = 15, CHARS = 700;

export function plain(raw) {
  let s = String(raw || '');
  s = s.replace(/\{hashtag\|\\?#\|((?:\\.|[^}\\])*)\}/g, '#$1');                 // {hashtag|\#|Tag} -> #Tag
  s = s.replace(/@\[((?:\\.|[^\]\\])*)\]\(urn:li:[^)]*\)/g, '$1');                // @[Name](urn:li:...) -> Name
  // the read keeps the first 700 characters, so a mention or hashtag can be cut in half at the end: drop that piece
  s = s.replace(/\{hashtag(?:\|[^}]*)?$/, '').replace(/@\[(?:\\.|[^\]\\])*(?:\](?:\([^)]*)?)?$/, '');
  s = s.replace(/\\(.)/gs, '$1').replace(/\\$/, '');                              // LinkedIn's backslash escapes
  return s.replace(/\s+$/, '').slice(0, CHARS);
}

const num = v => (Number.isFinite(+v) && +v >= 0 ? Math.round(+v) : 0);

export function build(store, before) {
  const docs = store && store.docs && typeof store.docs === 'object' ? store.docs : null;
  if (!docs) return { why: 'The LinkedIn records could not be read.' };
  const run = docs['linkedin/_run'] || {};
  if (!run.ok) return { why: 'The last LinkedIn page read did not work (' + (run.error || 'no read yet') + ').' };
  const posts = Object.keys(docs).filter(k => k.startsWith('linkedin/post-')).map(k => docs[k])
    .filter(p => p && p.public === true && !p._deletedAt && /^https:\/\/www\.linkedin\.com\//.test(p.url || '') && /^\d{4}-\d{2}-\d{2}$/.test(p.date || ''))
    .sort((a, b) => String(b.at || b.date).localeCompare(String(a.at || a.date)))
    .slice(0, MAX)
    .map(p => ({ url: p.url, date: p.date, text: plain(p.text), media: String(p.media || 'text'), likes: num(p.likes), comments: num(p.comments) }));
  if (!posts.length) return { why: 'No public post is known yet.' };
  const want = { followers: num(run.followers), posts };
  const same = before && before.updated && JSON.stringify({ followers: before.followers, posts: before.posts }) === JSON.stringify(want);
  return { changed: !same, file: { updated: same ? before.updated : new Date(run.at || Date.now()).toISOString(), ...want } };
}

if (import.meta.url === 'file://' + process.argv[1]) {
  const [src, out] = process.argv.slice(2);
  let store;
  try { store = JSON.parse(readFileSync(src, 'utf8')); } catch (e) { store = null; }
  let before = null; if (existsSync(out)) { try { before = JSON.parse(readFileSync(out, 'utf8')); } catch { before = null; } }
  const r = build(store, before);
  if (r.why) { console.log(r.why + ' linkedin.json is left as it is.'); process.exit(0); }
  if (!r.changed) { console.log('Nothing new: ' + r.file.posts.length + ' posts, ' + r.file.followers + ' followers.'); process.exit(0); }
  writeFileSync(out, JSON.stringify(r.file, null, 2) + '\n');
  console.log('linkedin.json: ' + r.file.posts.length + ' posts (newest ' + r.file.posts[0].date + '), ' + r.file.followers + ' followers.');
}
