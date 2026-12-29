#!/usr/bin/env bash
# Runs MISMO Media's browser tests against a fresh build. Needs python3, node and Playwright's Chromium.
#   bash dev/tests/run.sh
set -euo pipefail
cd "$(dirname "$0")"
# Date-proof (CN-280): MM_TEST_NOW=<ISO time> runs every test as if it were that moment (clock.cjs). Prove a change
# with it set to a month-end and to Dec 31 as well as today.
export NODE_OPTIONS="${NODE_OPTIONS:-} --require $(pwd)/clock.cjs"
if [ -n "${MM_TEST_NOW:-}" ]; then echo "Clock set to $MM_TEST_NOW"; fi
# Test records: MISMO's real sample (sample-data.html, kept in the PRIVATE repo marketing-hq-data/dev/) when it
# is next to this script; otherwise fixture.html, the same records with every name, note, link and picture
# made up, so the tests run on every change. Rebuild it with make-fixture.py if the real sample changes shape.
if [ -f sample-data.html ]; then DATA=sample-data.html; echo "Using the private sample records"; else DATA=fixture.html; echo "Using the made-up test records"; fi
python3 ../build.py >/dev/null
cat "$DATA" ../out/plain.html > preview.html                          # sample records, no saving
python3 mkmerge.py ../shim.html merge.html                            # the relay door's merge rules, for the stand-in
cat "$DATA" merge.html mockdb.html ../out/plain.html > live.html      # sample records + a stand-in for the save relay
fail=0
# a test that stops with an error still prints what it found, so a failed run says which check broke
out=$(node fulltest.js 2>&1) || true; echo "$out" | tail -3; echo "$out" | grep -q "ALL TABS CLEAN" || fail=1
out=$(node interact.js 2>&1) || true; echo "$out" | grep -c "^PASS" | sed 's/$/ interaction checks passed/'; if echo "$out" | grep -q "^FAIL"; then echo "$out" | grep "^FAIL"; fail=1; fi
out=$(node save.js 2>&1) || true; echo "$out"; if echo "$out" | grep -q '": false'; then fail=1; fi; echo "$out" | grep -q "errors \[\]" || fail=1
out=$(node stalesave.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node recurring.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node thursday.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node monthlypop.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node certlogos.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node nmpost.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node sqlogo.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node canvasretry.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node kitli.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node liname.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node mymtabs.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node sponsorposts.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node personalemail.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node contenthub.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node micplan.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node surveymail.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node mcbuilder.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node mumatters.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node unsub.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node remind.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node sponsors.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node downloads.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node lilink.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node txupload.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node certpic.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node ctabtn.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node rqyt.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node emsize.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node press.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node rqdone.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node mlposts.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node results.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node webframe.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node thumbs.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node webtraffic.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node sponsorfeed.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node mattersweb.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node phonefit.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node liapi.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node liposted.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node certnews.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node informz.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node writerjson.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node pressahead.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node prcancel.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node teamevents.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node sumphotos.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node webhl.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node brandkit.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node amyreply.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node calfil.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node rsdl.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node rsperiod.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node ratelimit.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node kitfiles.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node spell.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node mypush.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node schedule.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node campaigns.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node micoff.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node tilelinks.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node rssrc.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node mcapi.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node botswitch.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node trimfields.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node tabicon.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node backbtn.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node tour.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node mymismo.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node myslides.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node mymsg.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node mysurvey.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node nextsummit.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node quietbg.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node library.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node bootcamp.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node webinars.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node guest.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node cmsbadges.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node sessiongfx.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node merch.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node certposts.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node testcopy.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node picsizes.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node newmembers.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node hhreport.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
out=$(node a11y.js 2>&1) || true; echo "$out"; echo "$out" | grep -q '"ok":true' || fail=1
exit $fail
