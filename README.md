# marketing-hq

MISMO Media (formerly Marketing HQ): Strategic Growth's one place for marketing and communications. The schedule across every channel, the MISMO Matters builder (sections, Amy's review, the Higher Logic HTML, stats), MISMO Mic'd Up's weekly run, LinkedIn, YouTube, Mailchimp, summit marketing, requests from staff and facilitators (form at https://resources.mismo.org/forms/request/), results, In the News, subscribers and downloaders, and the send lists.
Live at https://resources.mismo.org/media/ (sign-in required; https://resources.mismo.org/marketing-hq/ until Nov 22, 2026).

**Test copy** (CN-213, approved by Jonna Dec 5, 2026): https://resources.mismo.org/media/test/ is the same page, built from the same source, reading the real records but saving nothing and sending nothing (no email, Teams post, MyMISMO push, flow or file). Every change goes there first, after every check and browser test passes; **Actions › Publish a Version** makes it live once the checks pass, and can put an earlier version back. How: DEVELOPING.md, "Making a change".

Set up the same way as Member 360 and Summit HQ. The records live in the private `marketing-hq-data` repo and are read and saved through the resources.mismo.org relay under the project key `marketing-hq`. No token, secret, subscriber list or other record is ever kept in this repo.

`PREVIEW` in `dev/shim.html` is `false` on the live page. The test copy is the same build with `PREVIEW` `true` and a guard that refuses every save and send (`dev/test_copy.py`).

Mic'd Up episodes are marked "on YouTube", with their link, from /podcast/micdup.json, the list the home page already keeps.

Who can do what (set per person in People & Access):
- **Admin** and **Staff**: change anything.
- **View**: read-only.

Nobody uploads index.html or test/index.html by hand: change `dev/`, push to main, try it in the test copy, then run Publish a Version.
