// Checks .github/next-summit.mjs (CN-098). Run: node .github/next-summit.test.mjs
import assert from 'node:assert/strict';
import { build, isoOrNull } from './next-summit.mjs';

const agenda = (up) => ({ updated: 'x', summits: { nola: {} }, upcoming: up });
const UP = { id: 'spring-2027', name: '2027 Spring Summit', register: 'https://www.mismo.org/r', announced: null, announceAt: null };
assert.equal(isoOrNull(''), null); assert.equal(isoOrNull('nonsense'), null);
assert.equal(isoOrNull('2027-02-23T15:00:00Z'), '2027-02-23T15:00:00.000Z');

// no upcoming summit: nothing is written
assert.equal(build({ docs: {} }, agenda(null), null, 'T0').changed, false);
assert.ok(build({ docs: {} }, agenda(null), null, 'T0').why);

// no record yet: nulls (or whatever Summit HQ still carries)
const a = build({ docs: {} }, agenda(UP), null, 'T1');
assert.equal(a.changed, true);
assert.deepEqual(a.file, { source: 'MISMO Media', updated: 'T1', summit: 'spring-2027', announced: null, announceAt: null });
const carried = build({ docs: {} }, agenda({ ...UP, announced: '2027-02-23T15:10:00Z' }), null, 'T1');
assert.equal(carried.file.announced, '2027-02-23T15:10:00.000Z');

// same again: unchanged, same updated time
const b = build({ docs: {} }, agenda(UP), a.file, 'T2');
assert.equal(b.changed, false); assert.equal(b.file.updated, 'T1');

// Announce At set in MISMO Media: the record wins over the agenda
const rec = { summit: 'spring-2027', announced: null, announceAt: '2027-02-23T15:30:00.000Z', announceAtBy: 'x@mismo.org' };
const c = build({ docs: { 'spring-2027': rec, nola: { announced: '2026-01-01T00:00:00Z' } } }, agenda({ ...UP, announced: '2027-01-01T00:00:00Z' }), b.file, 'T3');
assert.equal(c.changed, true);
assert.deepEqual(c.file, { source: 'MISMO Media', updated: 'T3', summit: 'spring-2027', announced: null, announceAt: '2027-02-23T15:30:00.000Z' });

// Announce Now, then Take Back
const d = build({ docs: { 'spring-2027': { ...rec, announced: '2027-02-23T15:12:00.000Z' } } }, agenda(UP), c.file, 'T4');
assert.equal(d.file.announced, '2027-02-23T15:12:00.000Z'); assert.equal(d.file.updated, 'T4');
const e = build({ docs: { 'spring-2027': { ...rec, announced: null, announceAt: null } } }, agenda({ ...UP, announced: '2027-02-23T15:12:00Z' }), d.file, 'T5');
assert.deepEqual([e.changed, e.file.announced, e.file.announceAt], [true, null, null]);   // a taken-back record beats Summit HQ's old value

// a record put aside with Delete is ignored
const f = build({ docs: { 'spring-2027': { ...rec, _deletedAt: 'x' } } }, agenda(UP), null, 'T6');
assert.equal(f.file.announceAt, null);

// the agenda moves on to a later summit
const g = build({ docs: { 'spring-2027': rec } }, agenda({ ...UP, id: 'fall-2027' }), c.file, 'T7');
assert.deepEqual([g.changed, g.file.summit, g.file.announceAt], [true, 'fall-2027', null]);

console.log('next-summit: all checks passed');
