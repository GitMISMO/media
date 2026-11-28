// CN-098 (approved by Jonna Nov 28, 2026): announcing the next summit moved from Summit HQ to MISMO Media. This builds
// the public file next-summit.json (resources.mismo.org/media/next-summit.json) that MyMISMO reads (CN-099) to know
// whether the next summit has been announced, the same way announcements-done.json is made for the MMS.
//
//   node .github/next-summit.mjs <nextsummit.json> <agenda.json> <next-summit.json>
//
// Inputs: MISMO Media's collection nextsummit (marketing-hq-data data/nextsummit.json, {docs:{<summit id>:{summit,
// announced, announceAt, ...}}}, saved by MyMISMO › Next Summit), and the public website agenda (upcoming.id is the
// next summit, published by Summit HQ).
// Shape (a contract with MyMISMO: add fields, never rename):
//   {"source":"MISMO Media","updated":"<ISO time>","summit":"<upcoming.id>","announced":"<ISO>"|null,"announceAt":"<ISO>"|null}
// Rules: summit is always the agenda's upcoming.id. Announced and announceAt come from that summit's record. Until
// MISMO Media has a record for it, what the agenda still carries from Summit HQ (upcoming.announced/announceAt) is
// copied, so the hand-over never un-announces a summit. "updated" changes only when summit, announced or announceAt
// do, so the file changes only when the announcement does. If either input can't be read, or the agenda has no
// upcoming summit, the file is left exactly as it is.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

export function isoOrNull(v) {
  if (v == null || v === '') return null;
  const d = new Date(v);
  return isNaN(d) ? null : d.toISOString();
}

export function build(records, agenda, before, now) {
  const up = agenda && agenda.upcoming;
  const id = up && typeof up.id === 'string' ? up.id.trim() : '';
  if (!id) return { changed: false, file: before, why: 'The website agenda has no upcoming summit.' };
  const docs = (records && records.docs && typeof records.docs === 'object') ? records.docs : {};
  const r = docs[id] && !docs[id]._deletedAt ? docs[id] : null;
  const src = r || up;
  const want = { summit: id, announced: isoOrNull(src.announced), announceAt: isoOrNull(src.announceAt) };
  const same = before && before.source === 'MISMO Media' && before.summit === want.summit &&
    (before.announced ?? null) === want.announced && (before.announceAt ?? null) === want.announceAt && before.updated;
  return { changed: !same, file: { source: 'MISMO Media', updated: same ? before.updated : now, ...want }, from: r ? 'MISMO Media' : 'the agenda (Summit HQ)' };
}

if (import.meta.url === 'file://' + process.argv[1]) {
  const [src, ag, out] = process.argv.slice(2);
  let records, agenda;
  try { records = JSON.parse(readFileSync(src, 'utf8')); if (!records || typeof records !== 'object') throw new Error('not a record file'); if (!records.docs) records = { docs: {} }; }
  catch (e) { console.log('::warning::The next summit records could not be read (' + e.message + '); next-summit.json is left as it is.'); process.exit(0); }
  try { agenda = JSON.parse(readFileSync(ag, 'utf8')); if (!agenda || typeof agenda.summits !== 'object') throw new Error('no summits'); }
  catch (e) { console.log('::warning::The website agenda could not be read (' + e.message + '); next-summit.json is left as it is.'); process.exit(0); }
  let before = null; if (existsSync(out)) { try { before = JSON.parse(readFileSync(out, 'utf8')); } catch { before = null; } }
  const r = build(records, agenda, before, new Date().toISOString());
  if (r.why) { console.log(r.why + ' next-summit.json is left as it is.'); process.exit(0); }
  if (!r.changed) { console.log('Nothing new: ' + r.file.summit + ', announced ' + r.file.announced + ', announceAt ' + r.file.announceAt + '.'); process.exit(0); }
  writeFileSync(out, JSON.stringify(r.file, null, 2) + '\n');
  console.log('next-summit.json: ' + r.file.summit + ', announced ' + r.file.announced + ', announceAt ' + r.file.announceAt + ' (from ' + r.from + ').');
}
