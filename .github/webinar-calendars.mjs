// CN-399 (Dec 8, 2026, from Perry; waiting for Jonna's OK): the public files for MISMO-hosted webinars, published at
// resources.mismo.org/media/webinars/ from marketing-hq-data's data/webinars.json (the webinars staff add on MISMO
// Media's Channels › Webinars page).
//
//   node .github/webinar-calendars.mjs <marketing-hq-data webinars.json> <out folder, webinars/>
//
// <id>.ics: one calendar file per webinar (archived ones too, so links already sent keep working), METHOD PUBLISH, the
//   same UID as the invitation in the sign-up email, the Zoom link as the location and in the details (as the
//   workgroup calendars at meeting-trackers/calendars/ do). For the email's Add to Your Calendar: Apple Calendar
//   (webcal://) and Download the .ics file.
// webinars.json: the MISMO-hosted webinars still to come, for the website's Upcoming MISMO Webinars pop-up (CN-400).
//   A contract with the Website: add fields, never rename. No join link (people get it by email when they sign up).
//   {"source":"MISMO Media","updated","signup":{"form":"webinar-signup","fields":["webinar","email","page","website"]},
//    "webinars":[{"id","title","date","start","end","startsAt","endsAt","when","time","description","host","ics","webcal",
//                 "slug","signupUrl"}]}
//   slug and signupUrl (CN-402, Dec 8, 2026): the short name in the webinar's shareable sign-up link and the link itself,
//   https://www.mismo.org/events/education#signup-<slug>, which the Website opens with that webinar's sign-up (CN-401).
//   The pop-up still sends the id as `webinar`.
// Files change only when their contents do; nothing is written when the records can't be read.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { buildIcs, etDate, dayLabel, timeLabel, icsUrl, webcalUrl, okId, signupSlug, signupUrl } from './webinar-lib.mjs';

const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
export function webinars(store) {
  const docs = store && store.docs && typeof store.docs === 'object' ? store.docs : null;
  if (!docs) return null;
  return Object.entries(docs).filter(([k, w]) => k.startsWith('webinars/') && w && !w._deletedAt && w.title && /^\d{4}-\d{2}-\d{2}$/.test(w.date || '') && /^\d\d:\d\d$/.test(w.start || ''))
    .map(([k, w]) => Object.assign({}, w, { id: k.slice(9), title: clean(w.title, 200), description: clean(w.description, 1500), joinUrl: /^https:\/\/\S+$/.test(w.joinUrl || '') ? w.joinUrl : '' }))
    .filter(w => okId(w.id)).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
}
export function build(store, now = new Date()) {
  const list = webinars(store); if (!list) return null;
  const files = {};
  for (const w of list) files[w.id + '.ics'] = buildIcs(w, { method: 'PUBLISH', now: new Date(w.updatedAt || '2026-12-08T00:00:00Z') });
  const up = list.filter(w => !w.archived && etDate(w.date, w.end || w.start) > now).map(w => ({
    id: w.id, title: w.title, date: w.date, start: w.start, end: w.end || '', startsAt: etDate(w.date, w.start).toISOString(), endsAt: etDate(w.date, w.end || w.start).toISOString(),
    when: dayLabel(w.date), time: timeLabel(w), description: w.description, host: 'MISMO', ics: icsUrl(w.id), webcal: webcalUrl(w.id),
    slug: signupSlug(w), signupUrl: signupUrl(w) }));
  return { files, list: { source: 'MISMO Media', signup: { form: 'webinar-signup', fields: ['webinar', 'email', 'page', 'website'] }, webinars: up } };
}
const [, , input, outDir] = process.argv;
if (input && outDir) {
  let store; try { store = JSON.parse(readFileSync(input, 'utf8')); } catch { console.log('The webinar records could not be read; nothing changed.'); process.exit(0); }
  const r = build(store); if (!r) { console.log('No webinar records; nothing changed.'); process.exit(0); }
  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
  let n = 0;
  for (const [name, text] of Object.entries(r.files)) { const p = join(outDir, name); if (!existsSync(p) || readFileSync(p, 'utf8') !== text) { writeFileSync(p, text); n++; } }
  const lp = join(outDir, 'webinars.json');
  let before = null; try { before = JSON.parse(readFileSync(lp, 'utf8')); } catch {}
  const body = x => JSON.stringify([x.source, x.signup, x.webinars]);
  const same = before && body(before) === body(r.list);
  if (!same) { writeFileSync(lp, JSON.stringify(Object.assign({ source: r.list.source, updated: new Date().toISOString() }, r.list), null, 1) + '\n'); n++; }
  console.log(n ? 'Updated ' + n + ' file(s).' : 'Nothing new.');
}
