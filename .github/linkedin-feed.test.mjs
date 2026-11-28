// Checks .github/linkedin-feed.mjs (CN-105). Run: node .github/linkedin-feed.test.mjs
import assert from 'node:assert/strict';
import { build, plain, MAX } from './linkedin-feed.mjs';

// words: mentions, hashtags, escapes
assert.equal(plain('Thanks @[Brian Vieaux, CMB](urn:li:person:yHTtke2z0R) and @[Veros \\(Veros\\)](urn:li:organization:108655)!'), 'Thanks Brian Vieaux, CMB and Veros (Veros)!');
assert.equal(plain('Hi @[Erin](urn:li:person:\\_Skp4aW6R1). mismo.org/mcd'), 'Hi Erin. mismo.org/mcd');
assert.equal(plain('{hashtag|\\#|MISMOMatters} {hashtag|\\#|VieauxPoint}'), '#MISMOMatters #VieauxPoint');
assert.equal(plain('Nov 19 \\| 1:00 p.m. ET \\(MCD\\) \\*new\\* 2\\_3'), 'Nov 19 | 1:00 p.m. ET (MCD) *new* 2_3');
assert.equal(plain('Cut here {hashtag|\\#'), 'Cut here');
assert.equal(plain('Cut here @[Suha Beidas Zehl, CMB®, AMSP™](urn:li:person:x4vV7yrp'), 'Cut here');
assert.equal(plain('Cut here @[Suha Bei'), 'Cut here');
assert.equal(plain('x'.repeat(800)).length, 700);
assert.equal(plain(null), '');

const post = (i, extra) => ['linkedin/post-' + i, { urn: 'urn:li:share:' + i, url: 'https://www.linkedin.com/feed/update/urn:li:share:' + i + '/',
  at: new Date(Date.UTC(2026, 9, 1) + i * 864e5).toISOString(), date: new Date(Date.UTC(2026, 9, 1) + i * 864e5).toISOString().slice(0, 10),
  text: 'Post ' + i + ' @[MBA](urn:li:organization:1)', media: 'image', impressions: 999, uniqueImpressions: 5, clicks: 7, likes: i, comments: 1, shares: 2, engagement: 0.1, statsAt: 'x', public: true, ...extra }];
const run = { at: '2026-11-28T17:47:42.498Z', ok: true, followers: 4864 };
const docs = Object.fromEntries([...Array.from({ length: 20 }, (_, i) => post(i)), post(30, { public: false }), post(31, { public: undefined }),
  ['linkedin/day-2026-11-01', { date: '2026-11-01', impressions: 5 }], ['linkedin/_run', run]]);

const a = build({ docs }, null);
assert.equal(a.changed, true);
assert.deepEqual(Object.keys(a.file), ['updated', 'followers', 'posts']);
assert.equal(a.file.updated, '2026-11-28T17:47:42.498Z');
assert.equal(a.file.followers, 4864);
assert.equal(a.file.posts.length, MAX);
assert.equal(a.file.posts[0].text, 'Post 19 MBA');                            // newest first, not-public ones left out
assert.ok(a.file.posts.every((p, i, l) => !i || l[i - 1].date >= p.date));
assert.deepEqual(Object.keys(a.file.posts[0]), ['url', 'date', 'text', 'media', 'likes', 'comments']);
assert.ok(!JSON.stringify(a.file).match(/impressions|clicks|engagement|shares|statsAt|urn:li:organization/));

// the same again: unchanged
const b = build({ docs: { ...docs, 'linkedin/_run': { ...run, at: '2026-11-28T20:47:00.000Z' } } }, a.file);
assert.equal(b.changed, false); assert.equal(b.file.updated, a.file.updated);
// a like more: changed, updated = that read
const c = build({ docs: { ...docs, 'linkedin/post-19': { ...docs['linkedin/post-19'], likes: 50 }, 'linkedin/_run': { ...run, at: '2026-11-28T20:47:00.000Z' } } }, a.file);
assert.equal(c.changed, true); assert.equal(c.file.updated, '2026-11-28T20:47:00.000Z'); assert.equal(c.file.posts[0].likes, 50);

// a failed read, an unreadable file or no public post: leave the file alone
assert.ok(build({ docs: { ...docs, 'linkedin/_run': { ...run, ok: false, error: 'LinkedIn 401' } } }, a.file).why);
assert.ok(build(null, a.file).why);
assert.ok(build({ docs: { 'linkedin/_run': run, 'linkedin/post-1': post(1, { public: undefined })[1] } }, a.file).why);
console.log('linkedin-feed: all checks passed');
