// CN-615 (from the Website, approved by Jonna Dec 17, 2026): MISMO Matters on the website, with no hand step.
// MISMO Media writes marketing-hq-data's data/feed-matters-web.json once an edition is marked Sent:
//   {"updatedAt","editions":{"YYYY-MM":{"month","label","sentOn","version","vieauxPoint":{"title","summary","html"},"html","at"}}}
// This writes each edition's web version to matters/YYYY-MM/index.html (resources.mismo.org/media/matters/YYYY-MM/)
// and puts the edition in matters/editions.json, newest first, which the website's Newsletter Editions pop-up and the
// About MISMO "President's Vieaux Point" card read.
//
//   node .github/matters-web.mjs <feed-matters-web.json> <repo root>
//
// editions.json shape (a contract with the website: add fields, never rename):
//   {"updated":"<ISO>","editions":[{"month","label","sentOn","url","vieauxPoint":{"title","summary","html"?}}]}
// Rules: editions already in the file that the feed doesn't have (older ones, the Axios links) are left exactly as they
// are; an edition in the feed replaces its own entry. Only a well-formed month, a full web page (doctype, the edition's
// title, under 3 MB) and https addresses are used. Nothing changes when the feed can't be read; files are rewritten
// only when they change ("updated" is then the time of that change).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

export const BASE = 'https://resources.mismo.org/media/matters/';
const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

// CN-620: vieauxPoint.html, the column's body as simple HTML. Only p, h3, h4, ul, ol, li, a (https, mailto), strong, em and br
// are kept; every other tag is dropped (its text stays), attributes are removed except a's href.
export function cleanHtml(h) {
  const keep = new Set(['p', 'h3', 'h4', 'ul', 'ol', 'li', 'a', 'strong', 'em', 'br', 'b', 'i']);
  let s = String(h || '').replace(/<(script|style|iframe|object|embed|svg|math)\b[\s\S]*?<\/\1\s*>/gi, '').replace(/<!--[\s\S]*?-->/g, '');
  s = s.replace(/<\/?([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>/g, (m, tag, attrs) => {
    tag = tag.toLowerCase(); if (!keep.has(tag)) return '';
    if (tag === 'b') tag = 'strong'; if (tag === 'i') tag = 'em';
    if (m.startsWith('</')) return '</' + tag + '>';
    if (tag === 'a') {
      const u = /\bhref\s*=\s*"([^"]*)"/i.exec(attrs) || /\bhref\s*=\s*'([^']*)'/i.exec(attrs);
      const href = u ? u[1].replace(/&amp;/g, '&') : '';
      return /^(https:\/\/|mailto:)/i.test(href.trim()) ? '<a href="' + href.trim().replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '">' : '<a>';
    }
    return '<' + tag + '>';
  });
  return s.replace(/<(p|h3|h4|li)>\s*<\/\1>/g, '').trim().slice(0, 20000);
}

export function plan(feed, before, pages, now = new Date()) {
  const eds = feed && feed.editions && typeof feed.editions === 'object' ? feed.editions : null;
  if (!eds) return { why: 'The MISMO Matters feed could not be read.' };
  const good = Object.values(eds).filter(e => e && /^\d{4}-(0[1-9]|1[0-2])$/.test(e.month || '') && /^\d{4}-\d{2}-\d{2}$/.test(e.sentOn || '')
    && typeof e.html === 'string' && /^<!doctype html>/i.test(e.html) && e.html.length < 3e6 && e.html.includes('MISMO Matters'));
  if (!good.length) return { why: 'No Sent edition in the feed yet.' };
  const list = (before && Array.isArray(before.editions)) ? before.editions.map(x => ({ ...x })) : [];
  const files = {};
  for (const e of good) {
    const entry = { month: e.month, label: clean(e.label, 40) || e.month, sentOn: e.sentOn, url: BASE + e.month + '/' };
    const vp = e.vieauxPoint;
    if (vp && clean(vp.title, 300)) entry.vieauxPoint = { title: clean(vp.title, 300), summary: clean(vp.summary, 400) };
    if (entry.vieauxPoint && vp && typeof vp.html === 'string' && cleanHtml(vp.html)) entry.vieauxPoint.html = cleanHtml(vp.html);
    const i = list.findIndex(x => x && x.month === e.month);
    if (i >= 0) {
      const old = list[i];
      // keep a summary someone already wrote for this same article
      if (entry.vieauxPoint && old.vieauxPoint && old.vieauxPoint.title === entry.vieauxPoint.title && old.vieauxPoint.summary && !entry.vieauxPoint.summary)
        entry.vieauxPoint.summary = old.vieauxPoint.summary;
      // keep a body already in the file when the feed has none for the same article
      if (entry.vieauxPoint && !entry.vieauxPoint.html && old.vieauxPoint && old.vieauxPoint.title === entry.vieauxPoint.title && old.vieauxPoint.html)
        entry.vieauxPoint.html = old.vieauxPoint.html;
      list[i] = entry;
    } else list.push(entry);
    if ((pages || {})[e.month] !== e.html) files['matters/' + e.month + '/index.html'] = e.html;
  }
  list.sort((a, b) => String(b.month).localeCompare(String(a.month)));
  const same = before && JSON.stringify(before.editions) === JSON.stringify(list);
  const out = { updated: same ? before.updated : now.toISOString(), editions: list };
  if (!same) files['matters/editions.json'] = JSON.stringify(out, null, 2) + '\n';
  return { files, months: good.map(e => e.month).sort().reverse() };
}

if (import.meta.url === 'file://' + process.argv[1]) {
  const [src, root] = process.argv.slice(2);
  let feed; try { feed = JSON.parse(readFileSync(src, 'utf8')); } catch { feed = null; }
  const ej = join(root, 'matters/editions.json');
  let before = null; if (existsSync(ej)) { try { before = JSON.parse(readFileSync(ej, 'utf8')); } catch { before = null; } }
  const pages = {};
  Object.keys((feed && feed.editions) || {}).forEach(m => { const p = join(root, 'matters', m, 'index.html'); if (/^\d{4}-\d{2}$/.test(m) && existsSync(p)) pages[m] = readFileSync(p, 'utf8'); });
  const r = plan(feed, before, pages);
  if (r.why) { console.log(r.why + ' Nothing changed.'); process.exit(0); }
  const names = Object.keys(r.files);
  if (!names.length) { console.log('Nothing new: ' + r.months.join(', ') + ' already on the website.'); process.exit(0); }
  for (const n of names) { const p = join(root, n); mkdirSync(join(p, '..'), { recursive: true }); writeFileSync(p, r.files[n]); }
  console.log('Updated: ' + names.join(', '));
}
