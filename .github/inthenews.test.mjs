// Checks .github/inthenews.mjs (CN-114). Run: node .github/inthenews.test.mjs
import assert from 'node:assert/strict';
import { build, MAX } from './inthenews.mjs';

const n = (i, extra) => ['news/n' + i, { id: 'n' + i, headline: 'Story ' + i, outlet: 'HousingWire', url: 'https://www.housingwire.com/s' + i,
  date: new Date(Date.UTC(2026, 9, 1) + i * 864e5).toISOString().slice(0, 10), kind: 'mention', notes: 'private note', summary: 'x', from: 'b@mba.org',
  subject: 'FYI', edition: '2026-11', updatedBy: 'Jonna', ...extra }];
const docs = Object.fromEntries([...Array.from({ length: 30 }, (_, i) => n(i)),
  n(40, { hidden: true }), n(41, { auto: true }), n(42, { kind: 'press' }), n(43, { url: 'http://insecure.example.com' }), n(44, { date: '' }), n(45, { headline: '  ' }),
  n(46, { kind: undefined })]);
const now = new Date('2026-11-29T23:00:00Z');
const a = build({ docs }, null, now);
assert.equal(a.changed, true);
assert.deepEqual(Object.keys(a.file), ['updated', 'items']);
assert.equal(a.file.updated, now.toISOString());
assert.equal(a.file.items.length, MAX);
assert.equal(a.file.items[0].headline, 'Story 46');                       // newest first; no kind counts as a mention
assert.ok(a.file.items.every((x, i, l) => !i || l[i - 1].date >= x.date));
assert.deepEqual(Object.keys(a.file.items[0]), ['headline', 'outlet', 'url', 'date']);
assert.ok(!/Story 4[0-5]\b/.test(JSON.stringify(a.file)));               // hidden, auto, press, http, no date, no headline left out
assert.ok(!/private note|b@mba\.org|FYI|2026-11"|Jonna/.test(JSON.stringify(a.file)));

// the same again: unchanged, same time
const b = build({ docs }, a.file, new Date('2026-11-30T10:00:00Z'));
assert.equal(b.changed, false); assert.equal(b.file.updated, a.file.updated);
// a story kept: changed
const c = build({ docs: { ...docs, 'news/n41': { ...docs['news/n41'], auto: false } } }, a.file, new Date('2026-11-30T10:00:00Z'));
assert.equal(c.changed, true); assert.equal(c.file.items[0].headline, 'Story 46'); assert.ok(c.file.items.some(x => x.headline === 'Story 41'));

// unreadable, or nothing kept: leave the file alone
assert.ok(build(null, a.file).why);
assert.ok(build({ docs: { 'news/x': { headline: 'a', url: 'https://a.b/c', date: '2026-11-01', auto: true } } }, a.file).why);
console.log('inthenews: all checks passed');
