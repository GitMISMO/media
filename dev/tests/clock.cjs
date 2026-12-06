// Date-proof tests (CN-280, approved by Jonna Dec 6, 2026): run the browser tests as if it were another day.
//   MM_TEST_NOW=2026-12-31T15:00:00-05:00 bash dev/tests/run.sh
// run.sh loads this file into every test (NODE_OPTIONS=--require). With MM_TEST_NOW set, the clock starts at that
// moment and keeps ticking, both in the test itself (Node's Date) and in every page Playwright opens (an init
// script added before the page first loads). A test that sets the page's own clock (page.clock) first keeps it.
// Without MM_TEST_NOW nothing changes. No test may assume today's date, month or year, or which month is open.
'use strict';
const at = process.env.MM_TEST_NOW;
if (at) {
  const target = Date.parse(at);
  if (isNaN(target)) throw new Error('MM_TEST_NOW is not a date: ' + at);
  const offset = target - Date.now();
  const shift = off => {
    const R = Date;
    if (R.__mmShifted) return;
    function D(...a) {
      if (!new.target) return new D().toString();
      return a.length ? new R(...a) : new R(R.now() + off);
    }
    D.prototype = R.prototype;
    Object.setPrototypeOf(D, R);
    D.now = () => R.now() + off;
    D.parse = R.parse; D.UTC = R.UTC;
    D.__mmShifted = true;
    globalThis.Date = D;
  };
  shift(offset);
  const src = `(${shift.toString()})(${offset});`;   // the same offset in every page
  const Module = require('module');
  const load = Module._load;
  const done = new WeakSet();
  // The shift goes onto a page just before it first loads something, and only if the test hasn't set the page's own
  // clock (page.clock) by then; a test that does owns the time on that page.
  const OWN = ['install', 'setFixedTime', 'setSystemTime', 'pauseAt'];
  const LOAD = ['goto', 'setContent'];
  const wrapPage = p => {
    if (!p || done.has(p)) return p;
    done.add(p);
    let own = false, added = false;
    if (p.clock) for (const k of OWN) if (typeof p.clock[k] === 'function') {
      const f = p.clock[k].bind(p.clock);
      p.clock[k] = (...a) => { own = true; return f(...a); };
    }
    for (const k of LOAD) {
      const f = p[k].bind(p);
      p[k] = async (...a) => {
        if (!own && !added) {
          added = true; await p.addInitScript(src);
          if (k === 'setContent') await p.goto('about:blank');   // setContent alone runs no init script
        }
        return f(...a);
      };
    }
    return p;
  };
  const wrapCtx = ctx => {
    if (ctx && !done.has(ctx)) {
      done.add(ctx);
      const np = ctx.newPage.bind(ctx); ctx.newPage = async (...a) => wrapPage(await np(...a));
    }
    return ctx;
  };
  const wrapBrowser = b => {
    if (!b || done.has(b)) return b;
    done.add(b);
    const nc = b.newContext.bind(b), np = b.newPage.bind(b);
    b.newContext = async (...a) => wrapCtx(await nc(...a));
    b.newPage = async (...a) => wrapPage(await np(...a));
    return b;
  };
  Module._load = function (req, ...rest) {
    const m = load.call(this, req, ...rest);
    if (req === 'playwright' && m && m.chromium && !m.chromium.__mmClock) {
      const l = m.chromium.launch.bind(m.chromium);
      m.chromium.launch = async (...a) => wrapBrowser(await l(...a));
      const lp = m.chromium.launchPersistentContext && m.chromium.launchPersistentContext.bind(m.chromium);
      if (lp) m.chromium.launchPersistentContext = async (...a) => wrapCtx(await lp(...a));
      m.chromium.__mmClock = true;
    }
    return m;
  };
}
