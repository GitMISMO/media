# MISMO Media Data Inventory

What personal data MISMO Media holds, under MISMO's rule in GitMISMO/mismo-connections `DATA-RETENTION.md` (Jonna,
Dec 5, 2026: cleared after 5 years without activity; 2 years for email-only contacts). Written Dec 6, 2026 for To
Rock Solid item media-inventory (CN-231). Writing it changed no data and cleared nothing.

## Where It Is

All records are in the private repository **GitMISMO/marketing-hq-data** (`data/`), reached only through the save
relay after sign-in. This public repository (GitMISMO/media) holds no records.

| File | Who | Personal Details | Activity Date Used |
| --- | --- | --- | --- |
| `data/signups.json` | Website MISMO Matters sign-ups | Name, email, organization, title, topics | `at` (latest sign-up), `firstAt` |
| `data/audience-subscribers-1.json` | Website subscribers export (May 1 to Sept 8, 2026) | Name, email, organization, title | None per person; the export's end, Sept 8, 2026 |
| `data/audience-downloaders-1.json` | Website downloaders export (same period) | Name, email, organization, title, what they downloaded | `l` (last download), `f` |
| `data/wpdl.json` and its copy `data/member-360/downloads.json` | Work-product downloads (Before You Download pop-up) | Name, email, organization, title, product, licence accepted | `at`, `firstAt` |
| `data/frameregs.json`, its copy `data/member-360/regulators.json`, and `data/imports/frame-regulators-smartsheet-2026-12-01.json` | FRAME for Regulators requests | Agency, name, title, email, note | `requestedAt`, `sentAt` |
| `data/instructors.json` (and staff notes on who used a free registration in `data/bootcamp.json`) | People who offered to teach MISMO Boot Camp (CN-382) | Name, email, company, title, phone (optional), lessons and sessions offered, their note; teammate names in `usedBy` | `lastSentAt`, `sentAt` |
| `data/webinarsignups.json` | People who signed up for a MISMO-hosted webinar (CN-399) | Email, the webinar, the page they signed up on | `at`, `firstAt` |
| `data/unsubs.json`, `data/unsubhl.json`, and the unsubscribed list in `data/mailchimp.json` | People who unsubscribed (website, Higher Logic, Mailchimp) | Email, reason | `at`, `hlAt`, Mailchimp's `last_changed` |
| `data/inbox.json`, `data/requests.json`, `data/aifeedback.json` (and the weekly `aifeedback-email.json`) | People who sent a request or a comment | Name, email, role | `at` |
| `data/member-360/library/` | Member 360's monthly copy of Higher Logic's Library Entry Access History (from Jan 2025) | Name, company, Aptify id | `accessedOn` |

Also held, but not contact records: staff names in `updatedBy`, `owner`, `savedBy` and the health log; staff test addresses (MISMO and MBA only) in `data/mcdrafts.json` and `data/mcsend.json` (Mailchimp Email Builder, Dec 15, 2026); guest and
speaker names in published content (Mic'd Up episodes and kits, MISMO Matters sections, press releases). Those are the
work itself, not people MISMO keeps in touch with.

## What Counts as Activity Here

A website sign-up, a download, a FRAME request, a Boot Camp instructor offer, a webinar sign-up, a request or comment sent to MISMO Media, a library download, and an
unsubscribe (the person's own action). Someone known only from a MISMO Matters sign-up or an unsubscribe list is an
**email-only contact** (2 years); anyone with any other activity here is on the 5-year rule.

## How Long It Keeps It Today

Forever. MISMO Media archives and never deletes what people made; Delete only puts a record aside (`_deletedAt`), and
it stays in the file. Nothing clears personal details on a schedule yet.

## How Many People the Rule Would Clear Now

Counted Dec 6, 2026, across the files above, one person per email address (the library copy by name and Aptify id):

| Group | People Held | Would Be Cleared Now |
| --- | --- | --- |
| Email-only contacts (2 years) | 1,086 | 0 |
| People with other activity (5 years) | 990 | 0 |
| Library downloaders (Member 360's copy, 5 years) | 1,494 | 0 |

**Nobody would be cleared today.** The oldest activity held is from April 2026 (the library copy, January 2025):
these records only begin in 2026. The first clearings would come in spring 2028 (email-only contacts).

## What the Data Can't Tell, and What to Decide Later

- **Opens and clicks:** MISMO Media has no per-person opens or clicks (Higher Logic and Mailchimp keep those), so for
  email-only contacts the count uses their own sign-up or unsubscribe date. A person who opened an email recently
  would look older here than they are.
- **The subscriber export** has no date per person; the export's end date was used.
- **Unsubscribe lists** keep MISMO from emailing someone who asked to stop. Clearing them would lose that; Jonna should
  decide whether they stay (or keep only a one-way fingerprint of the email) when she sees the first list.
- **Copies clear together:** `member-360/downloads.json` and `member-360/regulators.json` are made from `wpdl.json`
  and `frameregs.json`, so they clear when those do.

## What the Rule Doesn't Cover Here

- The same people in **Mailchimp, Higher Logic and Aptify**: those are the vendors' and MBA's to clear.
- **GitHub history:** every earlier version of these files stays in marketing-hq-data's history; trimming it is a
  separate step with Jonna's OK, after the clean-up jobs run.
