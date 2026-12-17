// Checks .github/matters-web.mjs (CN-615). Run: node .github/matters-web.test.mjs
import assert from 'node:assert/strict';
import { plan, BASE } from './matters-web.mjs';

const page = m => '<!doctype html><html><head><title>MISMO Matters | ' + m + '</title></head><body>MISMO Matters ' + m + '</body></html>';
const before = { updated: '2026-11-20T01:19:24Z', editions: [
  { month: '2026-11', label: 'November 2026', sentOn: '2026-11-19', url: 'https://resources.mismo.org/marketing-hq/matters/2026-11/',
    vieauxPoint: { title: 'MCD: Moving From an Industry Idea to a Regulatory Expectation', summary: 'Hand-written summary.' } },
  { month: '2026-10', label: 'October 2026', sentOn: '2026-10-21', url: 'https://mortgage-bankers-association.read.axioshq.com/p/x' } ] };
const dec = { month: '2026-12', label: 'December 2026', sentOn: '2026-12-17', version: 'ABC', html: page('December 2026'),
  vieauxPoint: { title: 'Your Vote Will Shape MISMO’s Eight Business Domains', summary: 'Brian Vieaux explains why the vote matters.' }, vieauxSig: 's', at: 'x' };
const now = new Date('2026-12-17T20:00:00Z');

// a new edition: its page, and it goes first in editions.json; older ones untouched
const a = plan({ editions: { '2026-12': dec } }, before, {}, now);
assert.deepEqual(Object.keys(a.files).sort(), ['matters/2026-12/index.html', 'matters/editions.json']);
const ej = JSON.parse(a.files['matters/editions.json']);
assert.equal(ej.updated, now.toISOString());
assert.deepEqual(ej.editions.map(e => e.month), ['2026-12', '2026-11', '2026-10']);
assert.deepEqual(ej.editions[0], { month: '2026-12', label: 'December 2026', sentOn: '2026-12-17', url: BASE + '2026-12/',
  vieauxPoint: { title: 'Your Vote Will Shape MISMO’s Eight Business Domains', summary: 'Brian Vieaux explains why the vote matters.' } });
assert.deepEqual(ej.editions.slice(1), before.editions);                         // left exactly as they were
assert.ok(!/version|vieauxSig|"at"|html/.test(a.files['matters/editions.json'])); // public fields only

// the same again: nothing to write
const b = plan({ editions: { '2026-12': dec } }, ej, { '2026-12': dec.html }, new Date('2026-12-18T10:00:00Z'));
assert.deepEqual(b.files, {});
// corrected after sending: the page is rewritten, editions.json isn't
const c = plan({ editions: { '2026-12': { ...dec, html: page('December 2026') + ' ' } } }, ej, { '2026-12': dec.html });
assert.deepEqual(Object.keys(c.files), ['matters/2026-12/index.html']);
// an edition already listed (by hand) is replaced by the feed's, but a hand summary stays when the feed has none
const d = plan({ editions: { '2026-11': { ...dec, month: '2026-11', label: 'November 2026', sentOn: '2026-11-19', html: page('November 2026'),
  vieauxPoint: { title: before.editions[0].vieauxPoint.title, summary: '' } } } }, before, {}, now);
const dj = JSON.parse(d.files['matters/editions.json']);
assert.equal(dj.editions[0].url, BASE + '2026-11/');
assert.equal(dj.editions[0].vieauxPoint.summary, 'Hand-written summary.');
// bad input changes nothing
assert.ok(plan(null, before).why);
assert.ok(plan({ editions: { '2026-13': { ...dec, month: '2026-13' } } }, before).why);
assert.ok(plan({ editions: { '2026-12': { ...dec, html: '<html>not a page</html>' } } }, before).why);
assert.ok(plan({ editions: { '2026-12': { ...dec, sentOn: '' } } }, before).why);
console.log('matters-web: all checks pass');

// CN-620: vieauxPoint.html, the column body as simple HTML, cleaned
import { cleanHtml } from './matters-web.mjs';
assert.equal(cleanHtml('<p class="x" style="a">Hi <b>there</b> <a href="https://x.org/a?b=1&c=2" target="_blank">l</a><script>alert(1)</script><img src=x></p><a href="javascript:1">j</a>'),
  '<p>Hi <strong>there</strong> <a href="https://x.org/a?b=1&amp;c=2">l</a></p><a>j</a>');
const d2 = plan({ editions: { '2026-12': { ...dec, vieauxPoint: { ...dec.vieauxPoint, html: '<p>Body <em>text</em>.</p><ul><li>One</li></ul>' } } } }, before, {}, now);
const e2 = JSON.parse(d2.files['matters/editions.json']).editions[0];
assert.equal(e2.vieauxPoint.html, '<p>Body <em>text</em>.</p><ul><li>One</li></ul>');
// a feed without html keeps the body already in the file for the same article
const d3 = plan({ editions: { '2026-12': dec } }, JSON.parse(d2.files['matters/editions.json']), { '2026-12': dec.html }, now);
assert.equal(d3.files['matters/editions.json'], undefined);
console.log('CN-620 ok');
