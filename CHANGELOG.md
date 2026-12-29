# MISMO Media Changes

Newest first. One line per change people would notice, plus anything that changes how data is saved.

## 2026-12-29 · MISMO Matters Numbers Come From Higher Logic by Themselves Again

- The automatic read from Higher Logic is back on (paused since Dec 5, CN-187). It signs in with Jonna's Informz user and sends its request compressed the way Higher Logic requires; its first read matched the November and December numbers in Higher Logic's reports.
- Each edition's Sent To, Delivered, Opens, Clicks, Bounces and Unsubscribes fill in every 6 hours. The most-clicked links, total opens, total forwards and webmail, browser and unknown shares still come from Record Stats, and what's typed there stays.
- Unsubscribes are Higher Logic's plus MISMO's own unsubscribe page (as typed in Record Stats), and Bounces include blocked, the same as the typed numbers.
- Results, the monthly numbers checklist and Help say MISMO Matters is now Partly by Hand; they go back to By Hand by themselves if the read stops working.

## 2026-12-29 · Product Certifications Have a Badge (CN-792)

- New Certifications draws Product certifications with the Product Integration badge, the one the CMS uses. Help and System Health no longer say there is no Product badge.

## 2026-12-29 · Email Builder Card Tidied

- The Email Builder card's explanation now has room around it and reads at normal size, and the empty state is one short line under it (no empty space).
- The note beside the title says when Mailchimp was last checked ("Mailchimp connected · checked …"). It used to say the Mailchimp sends job hadn't reported in whenever its last check was over an hour old, though the job was fine.

## 2026-12-29 · LinkedIn Posts Show Posted Everywhere They Belong

- A MISMO Matters post Amy rewords before posting is now matched to its draft (from the day before the edition went out to 45 days after), so the draft shows Posted with its link and numbers. The November Member Highlight and Sponsor Highlight now show Posted.
- A Mic'd Up post is matched to its episode by the guest's name or the YouTube link, near the day YouTube published it, even when the episode has no air date yet. Season 2, Episode 6 now shows Posted on LinkedIn (Dec 23).
- Session Graphics (LinkedIn page and each Summit's page) show **Posted** with the date and See the Post once MISMO's LinkedIn page has a post naming the session's speakers.
- Saved data: when the read had already added one of these posts as its own record, that copy gets `sameAs` (the record that now has the post) and is left out of lists and counts, so nothing is counted twice. Nothing is deleted.

## 2026-12-27 · Help: Email Builder Is Jonna's Only for Now (Map Check, CN-772)

- Help now says the Mailchimp Email Builder card shows only to Jonna until she has gone over it with Amy and tested it. Nothing else changes.

## 2026-12-27 · Help Brought Up to Date (Map Check, CN-740)

- Help now matches how things work today: Amy's quote answer goes to Perry and is recorded on the release; LinkedIn posts are posted in LinkedIn (the never-used posting flow is gone); the Boot Camp lineup and its email to Perry; Mailchimp reports are read by themselves; MISMO Media sends the summit survey emails; and the old Claude-version notes are gone. Nothing else changes.

## 2026-12-26 · The Health Report Is Written on Short Visits Too

- System Health's report for the Failure Watcher was only written if MISMO Media was in front at a 5-minute mark, so short or background visits never reported. It now also checks just after the first two minutes and when you come back to the tab. Nothing on screen changes.

## 2026-12-17 · Survey Phone Alerts Go Out by Themselves (CN-623)

- Connected Systems refresh, Dec 17, 2026: MBA Relay Request 17 is live (relay requests 32 and 33), so Summit Survey › Emails and Alerts and Help now say an approved phone alert goes to phones by itself at its time, with no "until then, press Send to Phones" words, so no alert is sent twice.

## 2026-12-17 · MISMO Matters Fits a Phone (CN-621)

- Website, approved by Jonna Dec 17, 2026 (she also pointed out Sponsor Highlight and the Certification Spotlight): on a phone, a small picture beside its text (President’s Vieaux Point, Sponsor Highlight, Certification Spotlight, any section with a headshot) now sits above the text, so the text has the whole width; on a computer it stays beside the text. The edition no longer scrolls sideways on a phone: logos, badges and half-width pictures shrink to fit, and the page and card margins get smaller on narrow screens. Both the email and the web version (which MyMISMO and the website show) carry it; December’s web version is rebuilt with it.

## 2026-12-17 · Vieaux Point Column Body on the Website (CN-620)

- Website, approved by Jonna Dec 17, 2026: each edition in matters/editions.json can carry `vieauxPoint.html`, Brian's full column as simple HTML (p, h3, ul/ol/li, a, strong, em; no pictures, styles or scripts; without the title, byline and #VieauxPoint, which the website's page adds). MISMO Media writes it into data/feed-matters-web.json as part of each edition it shares, and the website workflow copies it (cleaned) into editions.json. December 2026 is filled in; title and summary are unchanged.

## 2026-12-17 · MISMO Matters on the Website, by Itself (CN-615)

- Website, approved by Jonna Dec 17, 2026: the December 2026 edition is on the website (its web version at media/matters/2026-12/ and its entry, with Brian's Vieaux Point, in matters/editions.json). From now on, once an edition is marked Sent, MISMO Media shares it in data/feed-matters-web.json (marketing-hq-data) and the new "MISMO Matters on the website" workflow puts the web version and the editions list up within about 15 minutes. November and earlier stay as they were. System Health has a "MISMO Matters on the Website" line.

## 2026-12-17 · Boot Camp: MBA.org Links and Codes (CN-614)

- Perry (rule 7c), Dec 17, 2026: each 2027 Boot Camp in the Lineup has a **Register on MBA.org** link (new tab). A **2027 Boot Camp Codes** card (complimentary, young professional) lets staff type, edit and copy the codes; they are saved only in marketing-hq-data (collection `bootcamp`, records `code-complimentary` and `code-youngpro`), never in this repository, a feed or the website.

## 2026-12-17 · LinkedIn Graphics: New Footer Line

- Amy, Dec 16, 2026 (through Jonna): the line along the bottom of the LinkedIn graphics MISMO Media draws (Session Graphics, New Certifications, Sponsor Posts) now reads "MISMO: Where the Industry Builds What’s Next" instead of "MISMO® · The Mortgage Industry Standards Maintenance Organization". Graphics made from now on carry it.

## 2026-12-15 · Mailchimp Email Builder

- Jonna, Dec 15, 2026: the Email Builder card shows only to Jonna until she has gone over it with Amy and tested it ("i need to go over it with her and test it a few times before we hand it over"). To hand it over, empty `MCB_PREVIEW` in app55.js.
- Jonna, Dec 15, 2026: the Mailchimp page has an **Email Builder**. Amy (or anyone on the team) types the email in, and MISMO Media builds Outlook-safe HTML in MISMO's Mailchimp design (tables throughout, an Outlook-only section, IBM Plex with Segoe UI and Arial behind it, squared buttons, phone styles, Mailchimp's unsubscribe and browser links). Paste-your-own HTML works too. Every email shows on Desktop and Phone with an **Outlook Check**; **Check Any HTML** runs it on HTML made anywhere. **Send Test** makes the campaign in Mailchimp and sends a test (MISMO and MBA addresses only); **Approve & Schedule** is Amy's alone and only for the HTML that was tested; Mailchimp sends it at the scheduled time. Sending is the new **Mailchimp sends** job in marketing-hq-data (every 5 minutes); System Health has a "Mailchimp Sends" row. New data: `mcdrafts` (the emails) and `mcsend` (what the job did).

## 2026-12-15 · Certifications: Badges, Short Program Names, Amy Can Reword

- Amy, Dec 15, 2026: the Certifications section shows each program's certification badge. Renewals are grouped under their program's badge and name, and a long program name is spelled out once ("Remote Online Notarization (RON)"), then just "RON". Amy can now reword a certification line herself; approving it stays with Jonna.

## 2026-12-15 · Plain-Text Copy: Certifications Once, One Pair of Quotes

- Jonna, Dec 15, 2026 (editor's review): Copy Plain Text no longer lists the new certifications twice when the Certifications section is on, and a quote that already has quotation marks no longer gets a second pair.

## 2026-12-15 · Certification Logos Ready Before Copy HTML; Member Levels in Order

- Jonna, Dec 15, 2026: a byline at the top of a section with a small picture (like "President's VieauxPoint / By Brian Vieaux") sits under the title above the picture, and the article starts beside the picture.
- Jonna, Dec 15, 2026: Copy HTML now waits until every certification logo has been found (they come from MyMISMO's provider list, which takes a moment on a page just opened); if they aren't in yet, it says so and asks you to press Copy HTML again. A company with no logo shows its name in the logo column, so the Renewed list lines up. New Member Welcome groups always run Executive, Associate, then Corporate (Chair first when there is one), whatever order the logos were added in.

## 2026-12-15 · MISMO Matters Test Fixes: Contents, Pictures Beside Text, Gaps

- Jonna, Dec 15, 2026 (December test send): in In This Issue, a title that wraps now lines up under its own first word, not under the number. A small picture beside the text sits in its own column: the text next to it never wraps under the picture, a subhead (like About ICE) starts on the row under the picture, and the rest of the section runs full width below. On a phone the picture sits above its text. Outlook on Windows no longer gets an empty line above every picture in the text (the big gaps above headshots and the Lender Toolkit logo). The Certifications heading is now in title case.

## 2026-12-15 · Sponsor Posts Collapses on the LinkedIn Page

- Jonna, Dec 15, 2026: the Sponsor Posts card on the LinkedIn page now collapses and opens with its arrow, like the other cards (the arrow turned, but the list stayed open). It remembers how you left it.

## 2026-12-15 · MISMO Matters Polish: Logos, Contents, Titles, Header Graphics

- Jonna, Dec 15, 2026: the Certifications logos (first and renewed) are now the same visual size whatever their shape. In This Issue stacks each column on its own, so a long title no longer pushes the other column down. Section titles and subheads run the full width before wrapping (no early, balanced line breaks). A section's header graphic can now be picked from the Image Library (it goes to Higher Logic on its own); a link that only works on your own screen is refused. The December MISMO Link section uses the MISMO LINK Header graphic. Tall headshots are no taller than a square one of the same size, so headshots match (Crittora's and Lender Toolkit's now match ICE's). A section that opens with a subhead no longer starts lower than the others.

## 2026-12-15 · Mic'd Up Section: Edit an Episode From MISMO Matters

- Amy, Dec 14, 2026: the MISMO Matters Mic'd Up section now lists each episode with its guest and company as they print, flags a missing company, and has **Edit Episode** to fix it on the spot (the section fills itself from the episode). Fixed the December data: Season 2, Episode 3 (Meghan Tidgewell) is Tidgewell Results, and Episode 4 (Ruth Lee) is ICE.

## 2026-12-12 · System Health Stops Reporting a Signed-Out Screen as Broken

- Library Downloads and Session Graphics now show "off" (not red) on System Health when the screen checking them isn't signed in, so a signed-out browser no longer sends a false problem to the Failure Watcher. Nothing else changes.

## 2026-12-11 · Survey Alerts Say They Go to Phones by Themselves (CN-470)

- Approved by Jonna Dec 11, 2026 (same as CN-469): Summit Survey › Emails and Alerts says plainly beside each approved alert that it goes to phones by itself at its time once MBA Relay Request 17 is live (relay request 32), and that until then the team presses Send to Phones at that time. It reads MyMISMO's `push/survey-sent` (read only, the person's own sign-in; quiet until the route answers) and shows when the phone alert went out and to how many phones. No second automatic send.

## 2026-12-11 · Survey Emails Read What MISMO Media's Own Job Sent (CN-466)

- Approved by Jonna Dec 11, 2026 (CN-464): Summit Survey › Emails and Alerts and System Health's Survey Emails and Alerts row read what was sent (sent count and time, failures, test results) from marketing-hq/data/feed-survey-mail-sent, written by MISMO Media's Survey emails job, instead of Summit HQ's feed that nothing writes any more. Wording says MISMO Media sends the emails.

## 2026-12-11 · Press Release Quote Approval Is Perry and Amy Only

- Jonna, Dec 11, 2026: the "who to quote" approval no longer involves Jonna. The ask goes to Amy from Perry's address (Send As Perry), Amy's Approve and Choose Someone Else replies go to Perry, and Perry or Amy records her answer on the release with **Amy Approved** or **Amy Wants Someone Else**.

## 2026-12-11 · Amy's LinkedIn Approvals Go to Vanessa

- Jonna, Dec 11, 2026: in the Mic'd Up LinkedIn Live wording email (and Amy's reminder email), **Approve** and **Request Changes** now open a reply to Vanessa with Jonna on Cc (they went to Jonna alone). The approval is still recorded automatically from Jonna's copy. Press release replies are unchanged.

## 2026-12-11 · Summit Survey Emails and Alerts

- Jonna, Dec 11, 2026 (from Kelly's "2 Summit Surveys"): **MyMISMO › Summit Survey › Emails and Alerts** schedules each survey's email to everyone registered and its MyMISMO phone alert. Starts filled in per Kelly's instructions (General Sessions survey the General Sessions day at 6:00 PM local, answer by two days later; Summit Experience survey the next day at 6:00 PM, answer by a week later). Preview, Send Me a Test, and Approve and Schedule (Jonna only; any change takes the approval back). Summit HQ sends the email as Kelly (CN for Summit HQ); MyMISMO sends the alert and adds a web survey page for the email link (CN for MyMISMO). New collection `surveymail`; new feed data/feed-survey-mail.json; reads Summit HQ's feed-survey-mail-sent. System Health has a Survey Emails and Alerts row.
- The 2027 Winter Summit's two surveys now carry Kelly's questions: the "Top 3" picks from her 11 Tuesday sessions (up to 3), and the Summit Experience survey in her order and wording.

## 2026-12-10 · Podcast Planning Gets Its Own Page; Rows Can Be Deleted

- Jonna, Dec 10, 2026: Episode Planning moved off the Mic'd Up page to its own page, **Podcast Planning**, under Channels after MISMO Mic'd Up, because it's for every podcast, not just Mic'd Up. Each row now has a **Show** (MISMO Mic'd Up or any other); a Mic'd Up row still has Make It an Episode, and any other show has **Add to the Schedule** (a Podcast or Webinar item). Rows can be **deleted** (it asks first; System Health brings one back). Archive is gone from the workbook.

## 2026-12-10 · Mic'd Up › Episode Planning Workbook

- Amy, Dec 10, 2026 ("a place where we record notes about each episode and who we are talking to about it and if they need to reschedule or get permission, or need notes ... a workbook type thing"): **Episode Planning** on the Mic'd Up page, under The Weekly Run. A grid typed into like a spreadsheet, one row per planned episode (off-schedule ones too): Target Date, Topic, Guests and company, Talking to Them, Status, Off-schedule and Notes. Rows that need to reschedule, need permission or need notes are highlighted and counted. Make It an Episode starts the episode from the row. New collection: micplan.

## 2026-12-10 · Library › Content Hub

- Amy, Dec 9, 2026 ("a content hub within MISMO Media where we could store artifacts like this by topic"): **Content Hub**, under Library, keeps one-pagers, decks, talking points and other outreach pieces by topic. Each piece has a file (kept in SharePoint like the Image Library) or a link, a title, a topic, who it came from, whether it's Internal Only or OK to Share Outside MISMO, and what it's for. Topics show down the side with their counts; search finds titles, topics, descriptions, senders and file names; Archive takes a piece off the list without deleting it. New collection: content.

## 2026-12-10 · Schedule: Personal Email Item Type; Webinars Can Be Scheduled

- Amy, Dec 10, 2026: **+ New Item** has a new Item Type, **Personal Email**: an email someone sends from their own mailbox (Subject Line, From, To, Send On, Email Copy). It has its own color on the calendar and its own choice under Show (Personal Emails). Records: pieces with channel email.
- A Podcast or Webinar item whose Kind is Webinar has a new Status, **Scheduled** (after Accepted). It only shows for webinars; it still counts as coming up.

## 2026-12-09 · Sponsor Posts on LinkedIn; Session Graphics on the LinkedIn Page

- Amy, through Jonna, Dec 9, 2026: every summit sponsorship approved in the Sponsorship Portal for an upcoming summit now gets its dedicated LinkedIn post by itself, under **Sponsor Posts** on the LinkedIn page: the words and a 1080 × 1080 graphic with the sponsor's logo, level and summit. Kelly can add the sponsor's quote (it goes into the post; an approved post goes back to Amy), and Amy approves. Once it's Posted, the Sponsorship Portal ticks the sponsor's LinkedIn post. All 2027 sponsorships get one (Jonna's choice), and each sponsorship gets one post, once. New records: pieces li-sp-<application id>, and settings/sponsor-posts {made}.
- The Session Graphics Summit HQ makes when Amy marks a segment Final (CN-137) now also show on the LinkedIn page, where Amy looked for them; they were only on the Summit's page.

## 2026-12-09 · Boot Camp: Email to Perry on Each Offer (CN-433)

- Each new or changed offer from the Boot Camp instructor form now sends Perry (only) one email: name, email, company, lessons, Boot Camps, taught before, took Boot Camp, their note and a link to Boot Camp Instructors. Sent as info@mismo.org through the webinar email flow; never to the person who offered.

## 2026-12-09 · Boot Camp: Names in the Lineup, Who Offered What (CN-432)

- Perry, Dec 9, 2026 (rule 7c): the Boot Camp lineup shows names instead of "N offered". Each cell shows who is placed (Asked or Confirmed) and, under Offered, everyone who picked that lesson and Boot Camp; click a name to place them as Asked, Confirm to confirm, × to take out. A full cell can't take another name.
- New Who Offered What grid under the lineup: a row per person with company, taught before and New / Asked / Confirmed, a check under each lesson and Boot Camp they picked (shaded where placed) and a button per pair to place them. Both grids stay in step. The email to Perry on a new offer waits for Jonna's OK.

## 2026-12-08 · Help: Webinar Emails Come From info@mismo.org

- Help › Webinars now says the sign-up email comes from info@mismo.org.

## 2026-12-08 · Webinars: Details Off the Card's Edge; Add a Webinar Fits

- Jonna, Dec 8, 2026: on Webinars, the selected webinar's details (When, Zoom, Posted On, Sign-Up Link, Calendar File, Sign-Up Id) sat right against the card's left edge. They now have the card's normal padding, and a long link wraps instead of running off the card.
- Add a Webinar: the labels were long and ran into the box beside them. Labels are now short (Sign-Up Id, Sign-Up Link Name) with the explanation under the box, Date and times sit together, and the two sign-up boxes share a row. Across MISMO Media, a long form label or hint now wraps inside its own box.

## 2026-12-08 · Education Group: Boot Camp and Webinars

- Jonna, Dec 8, 2026: Boot Camp and Webinars moved out of Channels into their own **Education** group in the left menu, right after Channels. Boot Camp Instructors is now just **Boot Camp** (the menu, the page heading, the pop-up and the Excel download's name). Help lists both under Education.

## 2026-12-08 · MyMISMO › Summit Survey: Edit Questions (CN-412, from MyMISMO; approved by Jonna Dec 8, 2026)

- **Edit Questions** on the Summit Survey part of the MyMISMO page: for each summit, edit the General Sessions "Top 3" and Summit Experience surveys (title, lead, questions, kinds, choices, rating rows, Required, "show only when"), for people on MyMISMO's alertSenders, through relay request 28 (MBA Relay Request 16). Ids never change; a survey with answers is locked to wording only. Until MBA Relay Request 16 is live it says so and Results stay as they are.
- The results charts and CSV files are now built from each summit's own questions (choice and row ids shown as their labels).

## 2026-12-08 · Webinars: Copy Sign-Up Link (CN-402, from Perry; approved by Jonna Dec 8, 2026)

- Each webinar has a short sign-up link name (Thursday's: new-structure-2027) and shows its sign-up link, https://www.mismo.org/events/education#signup-new-structure-2027, with a **Copy Sign-Up Link** button before Copy Join Link (mock-up version 2, step 6). The link opens the Education page with that webinar's sign-up open (the Website's part, CN-401). The public webinars.json now carries `slug` and `signupUrl` for each webinar.

## 2026-12-08 · Channels › Webinars and Webinar Sign-Ups (CN-399, from Perry; approved by Jonna Dec 8, 2026)

- Perry's approved mock-up (designs/webinar-signup-mockup.html): a new **Webinars** page under Channels, after Boot Camp Instructors. Staff add a MISMO-hosted webinar once (title, date, start and end ET, description, Zoom account, meeting ID, join link, where it's posted); Coming Up lists them with the MBA.org webinars from the website's list (read only); each webinar shows its sign-ups (email, when, how many times, whether the email and invitation went out) with Copy Join Link, Email Everyone and Download Excel. View-only people see it read-only. The first record, MISMO's New Structure: What Changes in 2027? (Dec 10, 2026, 12:30–1:00 PM ET), is in marketing-hq-data's pull request.
- Sign-ups come from the website's pop-up (form "webinar-signup", CN-400) through the Subscribe form's flow and are filed in marketing-hq-data (data/webinarsignups.json), one row per person per webinar; the Webinar emails workflow there sends each person the details, Join the Webinar, Add to Your Calendar and an attached calendar invitation within minutes. A new **Webinar calendars** workflow here publishes each webinar's calendar file and webinars.json at resources.mismo.org/media/webinars/. System Health has a Webinar Sign-Up Emails row.

## 2026-12-08 · Boot Camp Instructors: Answers Filed in the Right Place (CN-404, approved by Jonna Dec 8, 2026)

- Answers from the Boot Camp instructor form were being filed as MISMO Matters sign-ups, because the marketing-hq-data half of CN-382 had never been merged. It is merged now, so each answer goes to Boot Camp Instructors and never to Sign-Ups or MISMO Matters; the Website's test answer was taken off Sign-Ups. The page's form link (Open Form, Copy Form Link, Help) now points at the form's new address, www.mismo.org/events/bootcamp-instructor (CN-393; the old address forwards there).

## 2026-12-08 · MyMISMO: MISMO Trivia Is the Last Tab; Date Boxes Match

- Jonna, Dec 8, 2026: on the MyMISMO page, MISMO Trivia is now the last tab (it was second, right after Attendee Reports).
- The Championship Window's Opens and Closes boxes were the browser's plain square boxes, shorter than the Quarter and Minutes to Play boxes beside them. Date and time boxes across MISMO Media now have the same border, corners and height as the other boxes, in light and dark, and the four Championship Window boxes are wide enough to show the whole date and time.

## 2026-12-08 · Channels › Boot Camp Instructors (CN-382, approved by Jonna Dec 8, 2026)

- Perry asked for a way to track people who offer to teach MISMO Boot Camp in 2027. A new Boot Camp Instructors page, the last item in the left menu's Channels group (after MyMISMO; CN-386), shows the 2027 lineup (five Boot Camps, Lessons 1 to 4, two places each, Asked or Confirmed, with who offered each open place), a band of counts, the responses with search, filters and Download Excel, the free Summit registrations instructors earn from confirmed places and who used them, and the form link with Open and Copy. Answers from the form (form "bootcamp-instructor") are filed by marketing-hq-data in `data/instructors.json`; the lineup and registration notes are saved in `data/bootcamp.json`. View-only people can't change anything.

## 2026-12-08 · Mic'd Up Kit: Send to Amy From the Start; No More Jumping

- Jonna, Dec 8, 2026: in the YouTube Kit, the MISMO LinkedIn Live step had nowhere to start when MISMO's wording hadn't been written yet (it's written only from Brian's own LinkedIn post, and the box for his post only showed once the wording existed), so Send to Amy for Approval never appeared. The step now has the box for Brian's post straight away. Bring It In writes MISMO's wording from it, then Send to Amy for Approval shows. If his post is in but there's no wording, Write MISMO's LinkedIn Wording does it.
- The kit jumped between Titles, Descriptions and Posts and Post on YouTube: each background redraw dropped the Spelling line under the description for a moment. Copy boxes are now checked before the screen redraws, so the line stays put. Website names like mismo.org are no longer flagged.
- Amy Already Approved (Jonna, Dec 8, 2026): when Amy approves MISMO's LinkedIn Live wording outside MISMO Media (in Teams, in person, a reply to someone else), this button in the MISMO LinkedIn Live step records it and moves straight to setting up the event, without emailing her. It asks first, and the record says who marked it.
- Brian's heading wraps again when there isn't room, so the Mic'd Up page fits a phone screen (the one-line heading ran 72 pixels off the edge).
- The LinkedIn Live event name no longer repeats "MISMO Mic'd Up S2 Ep. 4" when the YouTube title already starts with it (which cut Season 2 names off partway). A title too long for LinkedIn's 75 characters is cut at a whole word.
- Later the same day: MISMO's Event Description and Brian's LinkedIn Post now line up side by side, with the same heading row and boxes of the same size, top and bottom. Brian's post sits in a box like MISMO's, and his heading's buttons are shorter (LinkedIn ↗, Change) so it stays on one line. The description also no longer shrinks for a moment on a background redraw (it was sized a frame late), so the LinkedIn Live step doesn't jump either.

## 2026-12-07 · Certification Graphics Load Their Logos Again

- Jonna, Dec 7, 2026: every certification graphic on the LinkedIn tab said the company logo couldn't be loaded. Since Dec 6 MISMO Matters' preview shows those logos, and a logo the browser has already shown that way can't be drawn into a graphic for the rest of the session. A logo that won't draw is now fetched once more as a separate copy, and a picture that fails to load is tried again the next time instead of staying missing.

## 2026-12-07 · New Member Logos: Member Designation Dropdown, No Count

- Jonna, Dec 7, 2026: in the New Member Welcome section each logo's Member Designation is a real dropdown (Chair Champion, Executive Champion, Associate Champion, Corporate Member; a value a logo already has stays a choice). It fills itself from Member 360: Chair, Executive and Associate are Champions, every Corporate level (TMC and Broker too) is a Corporate Member. Logos Member 360 sends come in that way, and a logo added from the Image Library picks up its designation by name. Sole and the old Affiliate/Government choices are gone (Sole isn't in the welcome). The Thank You to Our Sponsors tier is the same kind of dropdown.
- The welcome headings in the email no longer show a count, and read singular over one logo, plural over more (EXECUTIVE CHAMPION over one, CORPORATE MEMBERS over several).

## 2026-12-06 (evening) · New Member Announcement Post Comes Written; Square Sponsor Logos Match

- Jonna, Dec 6, 2026: the monthly New Member Announcement request (Automatic · Member 360) now has **The Post**, a LinkedIn post already written from that month's MISMO Matters New Member Welcome section: the members in it and the section's words (the email's welcome line unless the section has its own). Copy the Post and Back to the Suggested Post work like the certification posts. Left as written it follows the section; once edited it's kept. Add to the Schedule puts the post on the LinkedIn item. The request's details no longer end in "Inc..".
- Thank You to Our Sponsors: square and stacked logos (Dara's, an icon over the name) get about the same space as a wide logo of their tier instead of a small box at the wordmark height; that card grows a little to fit. Wide logos are unchanged.

## 2026-12-06 · Logos in MISMO Matters' Certifications; Certification Posts Show Posted; Done Status

- Jonna, Dec 6, 2026: each company in MISMO Matters' Certifications section now shows its logo in the email (first certifications larger, renewals in place of the bullet). The logo is found the way the LinkedIn certification graphics find it: one added by hand on the company's LinkedIn graphic, else the CMS feed's logo, else the logo on the company's provider page on mismo.org (MyMISMO's provider list). No logo found, no picture; the text version is unchanged. On the LinkedIn tab, the New Certifications card folds up to its header like the MISMO Matters posts card, remembered in each browser.
- On the LinkedIn tab, a certification graphic shows **Posted** (with a link to the post) by itself once MISMO's LinkedIn page has a post, from the certification date to 90 days after, that names the company and says certified or certification (the automatic LinkedIn read, every 3 hours; nothing is saved). Amy posted Aven's by hand.
- Schedule items: the finished status now reads **Done / Posted / Sent**, so work that isn't posted or sent (a campaign video, say) can be marked done. Same status underneath, nothing else changes.

## 2026-12-06 · Every Certification in MISMO Matters' Certifications (CN-342)

- Approved by Jonna Dec 6, 2026 (CN-342, from the CMS), at Amy Moses's request, replacing the Nov 21, 2026 new-providers-only rule: a company's first certification in another program (for example Snapdocs' first RON while it already renews eVault) is now drafted too, for the edition of the month it was completed in while that edition is being built, with the first certifications on top and highlighted; renewals stay under **Renewed**, worded as renewals ("6th renewal · certified since September 2020"). Lines the old rule set aside come back as drafts if their month's edition hasn't gone out; an undecided draft whose edition has gone out is set aside instead. The CMS's newProvider field now only says whether a line is a new provider. Jonna still approves, edits or skips each line; nothing is sent. Help, the card's note and the System Health line updated; `dev/tests/certnews.js` covers it.

## 2026-12-06 · Renewals in MISMO Matters' Certifications, in Words (CN-340, CN-342)

- Approved by Jonna Dec 6, 2026 (CN-342, from the CMS: "yes looks like she wants renewals and make sure it shows renewal"), at Amy Moses's request (CN-340): a renewal now reads in words from the CMS feed's new `renewalNumber` and `certifiedSince`, e.g. "6th renewal · certified since September 2020" instead of "Renewal 6", on the New Certifications from the CMS card and pane (MISMO Matters) and on LinkedIn's New Certifications. Renewals now come in too: each renewal completed in an edition's month (between the previous edition's publish date and this one's) is drafted for that edition while it's being built, for Jonna to approve, and appears under **Renewed** in the Certifications section of the email and text version. Renewals the old new-providers-only rule set aside come back as drafts only if their edition hasn't gone out. First certifications still follow the new-providers rule (Jonna, Nov 21, 2026).

## 2026-12-06 · LinkedIn Feed for MyMISMO Stopped (CN-341)

- Approved by Jonna Dec 6, 2026 (from MyMISMO). MyMISMO's MISMO on LinkedIn tile now opens MISMO's LinkedIn page itself, so nothing reads resources.mismo.org/media/linkedin.json any more. The 15-minute **LinkedIn feed** workflow (`.github/workflows/linkedin-feed.yml`, `.github/linkedin-feed.mjs` and its test) and `linkedin.json` are removed, with their check step. The 3-hourly **LinkedIn page** read in marketing-hq-data stays: MISMO Media still uses it for post matching, numbers and Results. Help (Results sources) updated.

## 2026-12-06 · Library Downloads Reads Month Parts (CN-333)

- Approved by Jonna Dec 6, 2026 (System-Wide Editor, CN-316): Library Downloads now reads each month of the Higher Logic library report as the parts listed in its index (`<YYYY-MM>-1.json`, `-2`, …, each under 600,000 bytes) and joins their rows, so it no longer needs the whole month files over the save relay's line (November 2026 is 7 parts). A month without parts in the index still reads `<YYYY-MM>.json`. Nothing on the page looks different. The Storage watch in marketing-hq-data now names the whole month files that have parts as no longer read.

## 2026-12-06 · Storage Watch, Own Keys and Date-Proof Tests (CN-280)

- Approved by Jonna Dec 6, 2026 (Safety Worker): System Health's Storage row now shows a Problem, naming the file and its size, when any saved file passes 70% of the save relay's 1 MB limit (716,800 bytes), so the Failure Watcher picks it up. A new **Storage watch** workflow in marketing-hq-data checks every data file each morning and fails on the same line. No file of ours is over it today (the largest, the FRAME artifacts, is at 91% of the line).
- The browser tests can now run as if it were any day (`MM_TEST_NOW`, `dev/tests/clock.cjs`); they pass with the clock at Dec 31, 2026 and Jan 31, 2027 as well as today. Every job that stays in its own repository already used GitHub's own key, so no workflow changed.
- Help: the LinkedIn row on Results no longer says it waits for LinkedIn to approve MISMO's app (it has read the page by itself since Nov 25, 2026); Help explains the Storage row (Map Check, CN-258).

## 2026-12-06 · Accessibility Scan and Data Inventory (CN-231)

- Approved by Jonna Dec 5, 2026 (Safety Worker, To Rock Solid): the browser tests now scan every page in light, dark and phone sizes for accessibility problems (labels, contrast, keyboard use) and fail on any (media-a11y). To pass it, quiet grey text, warning brown, the left menu's group headings and its red count are a little stronger; channel names on the Schedule and the Mic'd Up timing words are darker shades of their colours; sections turned off in a MISMO Matters edition show on a grey row instead of faded; the Mic'd Up kit's text boxes are labelled; the Look Someone Up list picker is named; wide tables and the Requests board can be scrolled from the keyboard; an Image Library card opens from its name (a button), so its select box is no longer inside another button; and Brian's LinkedIn post link sits under its heading. Nothing about the records changed. Test: `dev/tests/a11y.js`.
- `DATA-INVENTORY.md` (media-inventory): what personal data MISMO Media holds, what counts as activity, how long it keeps it (today, for good) and how many people the retention rule would clear now (none yet; counts only). Nothing was changed or cleared.

## 2026-12-05 · A Test Copy, and Publish a Version (CN-213)

- Approved by Jonna Dec 5, 2026: MISMO Media now has a test copy the way Member 360 has one, at **resources.mismo.org/media/test/**, instead of a separate staging repository (marketing-hq-staging) with its own relay settings, so there is no new repository and no relay change. It is the same page built from the same source and reads the real records, but it saves nothing and sends nothing: no email, Teams post, MyMISMO push or alert, flow or file, no upload and no background job; it says **Test Copy** in the banner, the save note, a corner ribbon and the tab title, and keeps search engines out.
- Every change now goes to the test copy first: Check MISMO Media builds `test/index.html` only after every check and browser test passes (it used to publish `index.html` straight away). **Actions › Publish a Version** makes the test copy live once the browser checks pass again on it, keeps each live version in `releases/`, and can put an earlier version back. The first run keeps the page that was live before as `…-before`.
- Nothing about the records changed. Code: `dev/test_copy.py`, `dev/test-copy-head.txt`, `dev/test-copy-tail.txt`, `dev/publish.py`, `.github/workflows/publish.yml`, `.github/workflows/check.yml`, `TEST` in `dev/src/app1.js`; test: `dev/tests/testcopy.js` (tries every way of saving and sending). Help › Saving, Access and Where Things Live and DEVELOPING.md say how.

## 2026-12-05 · MISMO Matters Email Numbers Typed In by Hand for Now (CN-187)

- Approved by Jonna Dec 5, 2026: the automatic read of MISMO Matters email numbers from Higher Logic (Informz) is paused until Higher Logic fixes MISMO's API access; its workflow in marketing-hq-data is turned off and left as it is. System Health now says "Updated by hand while the Higher Logic connection is paused" instead of flagging the read as late or failing, so nothing goes to the Failure Watcher. Numbers Jonna types in with Record Stats show on the MISMO Matters page and Results, ahead of anything read before the pause, with the same quiet note. Nothing typed was removed and no records changed. Code: `IZ_PAUSED` in `dev/src/app30.js`; test: `dev/tests/informz.js`.

## 2026-12-05 · Certification Badges the CMS Sends (CN-151)

- From CMS & Assessors: when a Mark License Agreement is signed, the CMS now emails the company its service mark with the program's certification badge from our Image Library (Certification Badges, 400 x 400 and high resolution, by their Higher Logic links). Those 13 badges now say so in their panel; changing one's Higher Logic link or archiving it asks first, and System Health warns if any differs from the address the CMS uses or a new certification badge (a Product badge, say) is added, so Jonna can post a Change Notice For CMS & Assessors. Nothing about the records changed. Code: `dev/src/app47.js`; test: `dev/tests/cmsbadges.js`.

## 2026-12-05 · Health Alerts Go to the Failure Watcher

- CN-180 (approved by Jonna Dec 5, 2026): Health alerts now go to the Failure Watcher, which emails Jonna only when she needs to approve something. Each time System Health checks, its Problems and Warnings are written to `data/health-report.json` in marketing-hq-data for the watcher. System Health itself looks and works as before; MISMO Media never emailed Jonna or opened issues about its own health, and still doesn't.

## 2026-12-04 · New Members: From the Last Issue to This Issue

- Jonna: New Member Welcome now welcomes everyone who joined after the last issue went out, up to this issue's send day (someone who joins on a send day goes in the next issue), instead of "the month after they joined". Logos already placed in a later issue that hasn't gone out move to the right one (a company already there by hand isn't added twice), and an automatic LinkedIn request left with no logos and still New is set aside (archived, not deleted). Issues that went out never change. Still runs when MISMO Media is opened.

## 2026-12-04 · Picture Sizes, Image Library Filters, Tidier Certifications Card

- Jonna: pictures in body copy now have five sizes, picked from the dark bar on the picture: **Headshot Size** (140 px, the same as a headshot beside the text), **Small** (a third, for logos), **Half Width**, **Large** (three quarters) and **Full Width**. The email draws them 140, 180, 272, 408 and 544 px wide, centered unless full. Saved in the text as `"headshot"`, `"small"`, `"half"`, `"large"` (full has none, so older text reads the same).
- Jonna: **Pick from Image Library** (body copy, section pictures, Schedule items) has filters with counts: All Pictures, This Edition, each Image Library section, Brand Kit and Member & Sponsor Logos, plus a search. It shows 48 at a time with Show All, and no longer leaves out logos.
- Jonna ("this is crowded"): the New Certifications card says "nothing waiting" once, in one padded line, instead of three lines saying the same thing.
- The section list now says Thank You to Our Sponsors fills itself from the Sponsorship Portal's summit sponsors, and New Member Welcome from Member 360's new members (both already did; the labels said otherwise).

## 2026-12-02 · New Certifications on LinkedIn (CN-153)

- Approved by Jonna Dec 2, 2026, at Amy's request: a LinkedIn graphic ready to schedule for every new certification. The LinkedIn page has a new **New Certifications** list, filled by itself from the CMS's new-certifications feed (first certifications and renewals), newest first, each one once; the CMS now emails Amy and Kelly with a link here when a certification is marked Certified (CN-152). Each has a graphic in MISMO's colors, 1200 × 627 and 1080 × 1080, downloadable as PNG: Congratulations, the company, the product and the certification, with the company's logo (from the CMS or the company's page on mismo.org, through MyMISMO's copy) and the program's badge (the one the CMS sends). A missing picture is named and no graphic is made until Amy adds it by hand. A suggested post (who, what, first or renewed, their mismo.org page, #MISMO) can be edited and copied. Amy marks each **Scheduled** (with the date) or **Skipped**; the waiting count shows at the top of the LinkedIn page. Nothing is posted or sent. Saved in `certposts`. System Health has the row LinkedIn: New Certifications.

## 2026-12-02 · Certification Spotlight, and a Certifications section of its own

- Jonna: Kelly is using the Certifications section for the Certification Spotlight, so it's renamed **Certification Spotlight** (with its own header, `mm-headers/v1/certspot.jpg`), and there's a new **Certifications** section, like New Member Welcome in November. It fills itself with the new certifications approved from the CMS (key `newcert`, under the Certifications header), so they no longer sit inside the Spotlight. An edition without the new section on still shows them in the Spotlight, as before.

## 2026-12-02 · A new certification Jonna puts in stays in

- Jonna, on Docutech's Solex eVault (its first eVault certification, Nov 20, 2026, though Docutech already held eClosing and RON): it goes in the December MISMO Matters. A certification line Jonna puts in herself (`include: true` on its `certnews` record) now stays approved and in its edition; the new-provider check no longer sets it aside. Everything else about new providers is unchanged.

## 2026-12-01 · Merch Inventory works both ways with Summit HQ (CN-141)

- Approved by Jonna Dec 1, 2026 (CN-141 from Summit HQ): the merch inventory is two-way. Bernie can add items and counts in Summit HQ's The Trunk; they show in **Orders > Merch Inventory** next to Amy's, marked Added in Summit HQ (read only here, same ids). Amy's changes are now moves in the shared shape: **Added**, **Taken Out** and **Set the Count** (how many there are now, the trunk included), plus a count for each new item's starting number. Both systems add up both records with the same sums, oldest first (`mmCalc`), so the numbers match. MISMO Media publishes its moves beside its items in `data/feed-merch-inventory`. Older moves still count as they did. System Health counts Bernie's items and his moves by kind. `tests/merch.js` checks the sums, Bernie's items, the new buttons and what is published.

## 2026-12-01 · Merch Inventory, shared with Summit HQ's The Trunk

- Jonna: an overall inventory of MISMO merch that Amy sees in MISMO Media and Bernie sees as Inventory in Summit HQ's The Trunk, without another system. **Orders** has a new **Merch Inventory** card. Each item has its type, size or color, picture, reorder count and notes. **Received** and **Set the Count** change the count. Each change is its own record (`merchmoves`: {item, at, by, qty, why, note}), so two quick changes never clash; items are in `merch`. What Bernie packs into the trunk, gives out and brings back comes from Summit HQ's read-only feed (`summit-hq/data/feed-trunk-merch`). The card shows On Hand, In Storage, In the Trunk and Reorder. MISMO Media publishes the counts for The Trunk in `data/feed-merch-inventory`, only after The Trunk's feed has been read. Summit HQ's side is CN-138. System Health lists both feeds.

## 2026-12-09 · Session Graphics: more than one sponsor (CN-431)

- Approved by Jonna Dec 9, 2026 (notice from Summit HQ, CN-431): a segment can now have several sponsors. The LinkedIn graphic lists every name in `sponsors` (in order, "Sponsored by A, B", wrapped to two lines), falling back to `sponsor` when `sponsors` is missing or empty (`sgSponsors` in app45.js). `dev/tests/sessiongfx.js` checks it.

## 2026-12-01 · Session Graphics for LinkedIn (CN-137)

- Approved by Jonna Dec 1, 2026, from Summit HQ (CN-137): Amy asked to mark a General Session final and have a LinkedIn graphic made from it. Each summit's page has a new **Session Graphics for LinkedIn** card. Every General Session or Workshop segment marked **Final** in Summit HQ (its read-only feed, `summit-hq/data/feed-session-graphics`) gets a 1200 × 1200 graphic in MISMO's colors. It shows the session title, the summit, the day, date and time, and each speaker's headshot (from Summit HQ), name, title, company and role. It's drawn from the feed each time, so a change in Summit HQ shows at once. A speaker without a headshot holds the graphic as waiting. Amy can see it full size, **Download** it and **Approve** it; one changed after approval shows *Changed Since Approved*, and one no longer Final drops off and is listed as set aside. Nothing is posted. Approvals are kept in `settings/session-graphics` {approved:{key:{sig, title, summit, by, at}}}. System Health lists the feed.

## 2026-12-01 · Draft FRAME Email (CN-133, part 3)

- Jonna sent her FRAME email and the artifacts zip, and chose a draft in her Outlook over sending on a click. Each FRAME request now shows the email as it will go out: her email to Erin at the Idaho Department of Finance, addressed to the person, without the Aug 24 workshop line, with MISMO Matters linking to resources.mismo.org/forms/subscribe/, and with the FRAME videos link and the internal-use sentence kept. The feedback line now says to reply to the email (the old one pointed to a link that wasn't there). **Draft FRAME Email** puts it, with MISMO FRAME Artifacts Version 1.0.zip attached, in Jonna's Outlook Drafts through the Marketing HQ Images flow's new Draft FRAME step. Nothing is sent from MISMO Media. The request shows *Drafted* until **Mark as Sent**. The zip is kept in `data/frame-artifacts.json` {name, version, files, b64}; saved on the request as `draftedAt`, `draftedBy`.

## 2026-12-01 · Podcasts and Webinars We're Invited To

- Jonna: "please add this to schedule: section up where we can record podcasts and webinars we're invited to". The Schedule has a new section at the bottom, **Podcasts and Webinars We're Invited To**. **+ Add an Invitation** (or **+ New Item** > Item Type **Podcast or Webinar**) records the show or webinar, who hosts it, who from MISMO is invited, the topic, the recording date and time, when it goes live, the host's contact, the links and the questions and talking points. **Status** is Invited, Accepted, Recorded, Live or Declined. The section lists what's coming up (**All Invitations** shows the rest), and the calendar and Next Two Weeks show the recording day and the day it goes live under **Show > Podcasts & Webinars**. Saved as Schedule items with `channel: "guest"` and `invite` (the status), plus `kind`, `hostOrg`, `speakers`, `topic`, `time`, `airDate`, `contactName`, `contactEmail`, `joinLink`.

## 2026-12-01 · Library Downloads and FRAME Regulators (CN-133)

- Approved by Jonna Dec 1, 2026, from the System-Wide Editor (CN-133). **People & Lists** gains **Library Downloads**: who opened and downloaded what in the Higher Logic libraries, from Member 360's copy of the Library Entry Access History report (`data/member-360/library/`, read only for the months picked). Filter by dates, library, folder and action (Download to start), search by person, company, entry or file, page through 50 at a time, and **Download to Excel** gets exactly the rows shown. **FRAME** shows everyone who has had FRAME: library entries with FRAME in capitals in the title, the website's FRAME downloads and the FRAME Regulator Requests, each marked with where it came from. System Health warns when the report is more than 9 days old.
- **FRAME Regulators** (also under People & Lists) lists the requests from the FRAME for Regulators form, MFFR00031 on, with the 30 Smartsheet requests imported as sent. New requests show beside the menu item and on the Schedule band; **Mark as Sent** records the date and who sent it. Saved in `frameregs`; Member 360 gets `data/member-360/regulators.json`. **Send FRAME** comes next, once Jonna's FRAME email is in.

## 2026-12-01 · Campaigns: Webinar, Panel and Press Release; a color for each campaign

- Amy: "add webinar, panel and press release to the drop-down" and "Can each campaign have a different color?"; Jonna: "set it as auto color select, but also give her an option to color pick". **Where It Goes** on a Campaign item adds Webinar, Panel and Press Release. Each campaign's items show in that campaign's own color on the calendar and in Next Two Weeks: chosen automatically from its name (the same every time), or picked with **Color** at the top of any of its items, with **Automatic Color** to go back. Picked colors are saved in `settings/campaign-colors`.

## 2026-12-01 · Industry Events back in Show

- Jonna: "can you add industry events back to the calendar filter". **Show** on the Schedule has Industry Events again.

## 2026-11-30 · Press releases can be canceled when none is wanted (CN-127)

- Approved by Jonna Nov 30, 2026, from the MMS (CN-127). When a press release is canceled in the MMS (the facilitator's No Press Release Needed, approved by Perry, or Perry himself), MISMO Media closes it by itself: it leaves the list, the counts and the Schedule, shows under a new **Canceled** tile, and nothing can be sent or posted for it. Its draft and history are kept, and if the MMS brings it back the same release picks up again. Perry can also press **Cancel This Press Release** here (with an optional reason) on a release that hasn't gone out: it's listed as canceled in announcements-done.json and the MMS closes the request. **Bring It Back** undoes it. Saved on the release as `mmsCanceled` (the MMS's date) or `canceled` {at, by, day, reason}.

## 2026-11-30 · Item Type: the kinds there were before, plus Campaign

- Jonna: "remove the items that were not there previously, then remove industry events and add campaigns". **Item Type** is now Campaign, LinkedIn Post, Mailchimp Send, Mic'd Up Episode, MISMO Matters, Press Release and Summit (A to Z). Amy's channels moved back to **Where It Goes** on a Campaign item: Email, MISMO LinkedIn, Brian LinkedIn, Amy LinkedIn, Vieaux Point, Crisman, MISMO Connect Email, MISMO Matters.
- Jonna: "need ability to upload image or select from existing library". Every Schedule item (LinkedIn post, Mailchimp send, Campaign, Summit and so on) now has **Image** with **Upload Image** and **Pick from Image Library**, the same as a MISMO Matters section. An uploaded picture goes into the Image Library too, tagged to that channel. The old "Where the image is" box stays only on items that already have a note in it. Saved on the item as `imageLib` / `imageId`.

## 2026-11-30 · + New Item opens the panel with Item Type first

- Jonna: "when you click on New Item the right rail detail pane comes up, in the first drop down ... item type ... minus industry events, plus campaigns, put it in alpha order then she can fill out the details". No more pick-a-kind menu: **+ New Item** (and **+** on a calendar day) opens the panel straight away with **Item Type** at the top, A to Z: Amy LinkedIn Post, Brian LinkedIn Post, Campaign, Crisman, Email, Mailchimp Send, Mic'd Up Episode, MISMO Connect Email, MISMO LinkedIn Post, MISMO Matters, Press Release, Summit, Vieaux Point. Picking one shows that kind's details and keeps what's typed. **+ Add to This Campaign** opens the same panel with the campaign filled in.

## 2026-11-30 · New Item starts the item; campaigns work across kinds; no Industry Events in Show

- Jonna: "not a fan that you have to select campaign and then the tasks open ... you select new item then she can select what type of item and begin working it" and "i don't think we need industry events on the calendar filters". **+ New Item** now lists what each item is and opens it ready to fill in: MISMO LinkedIn Post, Brian LinkedIn Post, Amy LinkedIn Post, Vieaux Point, Crisman, Email and MISMO Connect Email join the other kinds (Campaign Item is gone). Any item (a LinkedIn post, a MISMO Matters item, a Mailchimp send, one of Amy's channels) can be **Part of a Campaign**; everything with the same campaign lists together in each item, and **+ Add to This Campaign** asks what the next one is and fills in the name. **Show > Campaigns** shows everything in a campaign plus the items for Amy's other channels. Industry Events still show on the calendar under All but aren't in Show.

## 2026-11-30 · Campaigns on the Schedule

- Amy: "I would like a calendar where I can add campaigns ... these are mini campaigns so they don't need a full blown tab". **+ New Item** has **Campaign Item**: the campaign's name (pick one already started or type a new one), what it is, **Where It Goes** (Email, MISMO LinkedIn, Brian LinkedIn, Amy LinkedIn, Vieaux Point, Crisman, MISMO Connect Email or MISMO Matters), date, owner and status. Each shows on the calendar as *campaign · where · what*, and **Show** has Campaigns. Opening any item lists everything in its campaign by date, with **+ Add to This Campaign**. Saved as items (`pieces`, channel `campaign`, with `campaign` and `via`).

## 2026-11-30 · Background problems now show on System Health instead of pop-ups (CN-120)

- Approved by Jonna Nov 30, 2026. Background problems now show on System Health instead of pop-ups. The red bar across the top of every page is gone. The MMS announcements feed and the CMS new-certifications feed no longer show "Can't read…" lines on Press Releases and MISMO Matters, Results no longer says a Cloudflare pull didn't work, and the Mic'd Up autopilot no longer pops up "Couldn't open the Drive folder" or "Couldn't write it" when nobody pressed anything. Each is a **Problem** or **Warning** line on System Health with what's wrong, since when and what fixes it. A feed or workflow that is overdue (the MMS feed, In the News web search, the Results feed, Cloudflare, LinkedIn, Mailchimp, Informz) is now a Problem, not a Warning. The coloured dot on the System Health button shows only for Jonna. A save that's retrying is still a short note at the bottom, now in calm words that don't name GitHub or the relay; the details are on System Health under Saving.

## 2026-11-29 · Practice mode: no feed errors, and the tour's person in the top bar (CN-116)

- From the MMS (CN-116). In practice mode (`?tour=1`, the Work Request Journey) MISMO Media no longer tries to read the CMS feed, and System Health treats any read that practice mode refuses as "Not read in practice mode" rather than a problem, so the red bar no longer shows. The top bar shows the tour's person (for example Perry Williams) instead of Sign in, and keeps showing them if the sign-in bubble redraws. Nothing changes outside practice mode.

## 2026-11-29 · YouTube: the channel's other videos, by themselves

- Jonna: "on the youtube i think she also uploaded from a request loss mitigation should that be on there?" Yes: the YouTube page now has **Other Videos on the Channel**, every video on @MISMOStandards that isn't a Mic'd Up episode (the loss mitigation decision model, the MISMO Link how-tos, the AI Governance Crosswalk webinar and the like), newest first with views and likes. It fills itself from the daily YouTube read (the Results feed in marketing-hq-data now also keeps each video's publish date), so nothing is logged by hand. A video posted from a request shows **From a Request** with who asked, and its row opens the request (found by the video's link in the request's notes or reply).

## 2026-11-29 · LinkedIn and YouTube, trimmed to what's used

- Jonna: "relook at the linkedin posts and the youtube thing, i feel like it's super complicated for no reason ... make all of your recommended changes make sure they're logical". Looked at which fields had ever been filled in since the app was built and took out what wasn't used. Nothing was deleted: saved values stay on the records.
- **Mic'd Up episode:** Recorded On is gone (it's filled in when the video lands; Recorded now also counts once the files are in or it's on YouTube). The guest form, Run of Show and the guest's share kit are switched off everywhere (the episode, the YouTube Kit, Home and the menu's Guest Form link; `MU_PAUSED.guest`), since no guest form had come in. Brian's older-episode section shows only on episodes that have something from Brian. The LinkedIn part is the date, time, Posted and the link (filled in by the LinkedIn read); the LinkedIn Live wording stays in the YouTube Kit, and "Stage it" is gone. Results (YouTube views and likes, LinkedIn numbers) are shown, not typed. Sponsor Guest stays: it's a sponsorship benefit the Sponsorship Portal counts.
- **LinkedIn post:** no Post Time or "Stage it" (never used; posts go up in LinkedIn itself), no "Also Use It In," and the numbers are shown, not typed. Kind of Post is Mic'd Up, MISMO Matters, In the News, Sponsor Highlight, Summit or Other; a post that already has another kind keeps it. Posts the LinkedIn read finds that share news coverage (📰, 🧾, LISTEN, WATCH) are set to In the News, and the newsletter doesn't list one twice when the morning search already filed the story.
- **YouTube page:** Other Videos and + Other Video (nothing logged), Captions to Fix and the Every Upload card are gone; its reminders are on the YouTube Kit's Post on YouTube step. Upload Queue sits above Latest on YouTube (views and likes), with tiles for the next upload and the last 30 days' views. YouTube Video is off the Schedule's Add menu.
- The LinkedIn monthly reminder now says it's only needed if the automatic read stops (it already ticks itself).

## 2026-11-29 · In the News for MyMISMO (CN-114)

- Approved by Jonna Nov 29, 2026 (from MyMISMO). MISMO Media now publishes `inthenews.json` (resources.mismo.org/media/inthenews.json) for the In the News section of MyMISMO's News window: the newest 24 stories other outlets wrote about MISMO that the team has kept on the In the News page (headline, outlet, link, date). Press releases, removed stories and anything still marked "found automatically · needs a look" are left out, and nothing private goes in (no notes, summaries or who saved it). The new In the News feed workflow rebuilds it every 15 minutes and writes it only when the list changes.

## 2026-11-29 · In the News picks up MISMO's LinkedIn news posts

- Jonna: "now that we can read LinkedIn ... add anything we don't have that's labeled in the news on our LinkedIn page to the In the News for our newsletter". MISMO's LinkedIn news posts start with 📰 (or 🧾, LISTEN, WATCH) rather than saying "In the News", so none were coming through. The morning In the News search in marketing-hq-data now also reads the posts the LinkedIn page workflow keeps, follows each one's lnkd.in link to the real article, and files any story not already logged (same link, same headline, or the same outlet within a week) in `newsweb`, with `li` (the LinkedIn post). They show on In the News as **From LinkedIn**, to check, and land in the In the News section of the edition their date falls in.

## 2026-11-28 · MISMO on LinkedIn for MyMISMO (CN-105 from MyMISMO)

- Approved by Jonna Nov 28, 2026 (from MyMISMO). After each LinkedIn page read, MISMO Media publishes MISMO's newest 15 public LinkedIn posts at resources.mismo.org/media/linkedin.json (new **LinkedIn feed** workflow, every 15 minutes, only when something changed): link, date, the post's words (mentions as plain names, up to 700 characters), type, likes and comments, plus the follower count. Never impressions, clicks or other numbers that aren't public on LinkedIn. MyMISMO shows them on a MISMO on LinkedIn tile on its dashboard. If a read fails, the last good list stays. The LinkedIn read now also notes whether each post is public on the page, so sponsored "dark" posts are never listed.

## 2026-11-28 · MyMISMO: Next Summit announcement (CN-098)

- Approved by Jonna Nov 28, 2026. Announcing the next summit moved here from Summit HQ. **MyMISMO › Next Summit** shows the next summit as MyMISMO will show it (name, dates, venue and Registration Link, read only, from the website agenda) with **Announce Now**, **Announce At** (a set time, the backup, so it happens exactly then even if nobody presses the button) and **Take Back**, plus a History of who did what and when. It's saved in a new collection, `nextsummit` (`data/nextsummit.json` in marketing-hq-data). Within about 5 minutes of a change, MISMO Media publishes it for MyMISMO at resources.mismo.org/media/next-summit.json (new **Next summit** workflow). **Write the MISMO News and Updates Notification…** fills in Send an Update with a ready-made notification about the new summit; it's sent only when someone presses Send to MyMISMO. Anything set in Summit HQ before the move carries over until it's changed here.

## 2026-11-28 · MyMISMO moves up in the menu

- Jonna asked to move MyMISMO up below Mailchimp in the menu. It is now under Channels, right below Mailchimp (it was under Events & Brand). Still shown only to the people it's for.

## 2026-11-28 · MyMISMO: Summit Survey results (CN-092 from MyMISMO)

- Approved by Jonna Nov 28, 2026 (from MyMISMO). The summit surveys moved from SurveyMonkey into MyMISMO, and **MyMISMO › Summit Survey** shows the results for each summit as charts, the way the SurveyMonkey PDFs did: the General Sessions "Top 3" votes per session, expectations, actionable insights and panel ideas; how people attended, satisfaction, would recommend with the If not, why? answers, virtual pros and cons, the five component ratings with each one's average (N/A left out), the most relevant topic or workgroup and what to improve. **Download CSV** for each survey (answers only), **Draw a Winner** for the $50 gift card (one email at random, shown only to the person who pressed it, never saved), and **Send Survey Reminder…**, which fills in Summit Alerts with the survey alert and buttons that open each survey (sent only with Send to Phones). The response counts are on Results' MyMISMO card. It shows only for the people Jonna named in MyMISMO, once Perry puts relay request 21 live. Message buttons can now open either survey.

## 2026-11-28 · Results opens without bot traffic

- Jonna: "can it be default no bot traffic?" Results now opens on people only (website Bot Traffic days left out, Mailchimp's real opens and clicks); **Show With Bot Traffic** puts the bots back, and the choice holds until the tab closes.

## 2026-11-28 · Results: Show Without Bot Traffic

- Jonna: "for anything that has bot traffic can i get a show without bot traffic button and it shows with and without it". When the period has bot traffic in it, **Show Without Bot Traffic** sits at the top of Results and on the Website and Mailchimp cards; one press switches them all to people only, and the button flips to **Show With Bot Traffic**. Results opens with bot traffic in and remembers the choice until the tab closes. Website without bots: Bot Traffic days come out of the totals, the chart (a small Bot mark stays), the averages and the lists. Mailchimp with bots: rates, the chart, topics and Every Send use Mailchimp's own count; without: real people only. Real People and Bots and Whole List Against Whole List always show both.

## 2026-11-28 · Episode kits saved one file per record (CN-092)

- Approved by Jonna Nov 28, 2026 (the Requests for Perry clean-up). Each Mic'd Up episode kit is now saved in a file of its own in marketing-hq-data (`data/kits-<episode id>.json`, listed in `own-index.json`), the way the subscriber lists are, instead of all kits sharing `data/kits.json`. Nothing looks different; a kit with long transcripts can no longer fill the shared file, and finished episodes' kits are re-read every 30 minutes instead of every 2. The five existing kits were moved across; `kits.json` stays as it was, no longer used. No relay change was needed.

## 2026-11-28 · MyMISMO messages and Send an Update (CN-086)

- Approved by Jonna Nov 28, 2026 (from MyMISMO). A MyMISMO notification can now carry a **message**: a full, email-style page the app opens when the notification is tapped and keeps in its Notifications list. Build it from blocks (heading, paragraph with bold and links, picture with a description, button to a web page, button to a place in the app, bulleted list, pull quote, divider), pick a header color and an optional header picture; pictures come from MISMO's own sites, and the Image Library offers the ones already there. A live preview beside the builder shows the lock-screen notification and the message as MyMISMO shows it, in light and dark, as you type. Summit Alerts and Push to MyMISMO take an optional message; the new **MyMISMO › Send an Update** sends year-round news (kind update) to everyone who turned on **MISMO News and Updates** (MyMISMO's new name for MISMO Matters and Mic'd Up), listed under Updates Sent (new collection `mymismoupdates`). Problems show in red beside the block they name, MyMISMO's own included. Nothing is sent without Send and a yes. Until Perry puts relay request 19 live, a message or an update is refused and the page says so.

## 2026-11-28 · MyMISMO Summit Alerts, rebalanced

- Jonna: "what is this IT and it feels crowded ... can you balance this out". The stray "IT" was the end of the Session label's hint wrapping beside the box. Send a Summit Alert now runs the full width with the phone preview beside a wider form, each label sits on its own line above its box, and Alerts Sent is a full-width card underneath.

## 2026-11-28 · Website: Bot Traffic days marked (CN-084)

- Approved by Jonna Nov 28, 2026 (from the website's Claude). On Results › Website, Nov 20, Nov 21, Nov 27 and Nov 28, 2026 are marked **Bot Traffic**: mostly an automated crawler, not people (about 98% US, 99% desktop, no referrer, 1 page per visit). Their bars are grey and labelled Bot, with a note under the chart; the raw counts stay in the bars and totals (Visits shows how many were on bot days and how many without), and they're left out of Visits a Day, Pages per Visit, Busiest Day and the top pages, sources, devices and countries. The Results card shows a Bot traffic line. Any later day with the same signature (US and desktop 95%+, no referrer 95%+, 1.1 pages per visit or less, at least twice a normal day and over 1,650 visits) is marked the same way by itself. Nothing stored changes.

## 2026-11-28 · Mailchimp's unsubscribes join the one list

- Jonna: "what about unsubscribes for mailchimp do we not get those?" ... "yes". The Mailchimp read now also brings everyone Mailchimp has as unsubscribed (661 on Nov 28, 2026), with the date and any reason. MISMO Media adds each to MISMO's one unsubscribe list as from Mailchimp, so they come off the subscriber list here and show under Copy for Higher Logic until they're opted out in Informz. Anyone already on the list, or who signed up again on MISMO's own form afterward, is skipped. Nothing changes in Mailchimp or Aptify. New Mailchimp unsubscribes follow by themselves.

## 2026-11-28 · Bring In the Numbers, corrected

- Jonna: "is bring in the numbers tile correct?" It wasn't: it counted Mailchimp as fully automatic, said YouTube comes in every morning and LinkedIn every 3 hours (GitHub runs the YouTube read once a day, usually in the afternoon, and the 3-hourly reads only two or three times a day), told people to drop exports that aren't needed any more, and was tagged By Hand.
- The card now reads "2 of 4 fully automatic, 1 partly" (YouTube once a day, LinkedIn a few times a day, Mailchimp partly by hand, MISMO Matters by hand) and shows how many Mailchimp sends are waiting for their real numbers. Its panel starts with **Still Needs Someone** (MISMO Matters' stats with Record Stats, and any Mailchimp send waiting for its real opens and clicks, each with Open), then how each channel comes in, then the export drops marked as only needed if an automatic read stops.
- System Health no longer warns about LinkedIn or the website after 8 hours (16 now) or Mailchimp after 14 (20 now), since GitHub runs those schedules less often than set.

## 2026-11-28 · Mailchimp: whole list against whole list

- Approved by Jonna after a preview ("sure"). Results' Mailchimp panel has **Whole List Against Whole List**: only Mailchimp sends that went to its whole list (at least 80% of its largest send in the last six months), with their real and counting-bots open rates and real click rates, beside MISMO Matters, so the audiences are about the same size.

## 2026-11-28 · The MMS learns what was published (CN-078)

- Jonna approved: "if it happens in Media instead of perry recording the action, can it be recorded automatically". MISMO Media now publishes **resources.mismo.org/media/announcements-done.json**: each call for participation or release announcement the MMS asked for, once it has its published link under Distribution and has gone out (or has final approval), with the MMS request id, type, date and link. The new **Announcements done** workflow rebuilds it every 5 minutes from the release records and the MMS marks the request Done on its next pass. Entries are never taken out. Pasting the link now also records when it was added. The workflow needs the read-only secret MARKETING_HQ_DATA_TOKEN; until it's set the file stays as published (empty today, since nothing has been published yet).

## 2026-11-28 · Mailchimp: real people and bots, separately

- The first read showed Mailchimp's API counts bot opens and clicks (security scanners): for the Nov 20 Winter Summit email it gave 8,211 opens and 2,180 clicks, against 6,976 and 418 on Mailchimp's bot-filtered report screen. The workflow was paused and turned off before anything was filled in.
- Jonna: "i want the accurate numbers and the bot number separated so i can show that mailchimp isn't actually higher than informz because it counts bots". The API's opens and clicks now go into their own fields (Opens and Clicks Counting Bots) and never over the real ones; sends, deliveries, bounces, unsubscribes and forwards fill in by themselves. Results' Mailchimp panel has **Real People and Bots** (bot opens and clicks left out, open and click rates with and without bots, MISMO Matters beside them) and Bot Opens and Bot Clicks columns. A send still missing its real numbers shows **Real Numbers Due** and stays out of the rates. Mailchimp is tagged **Partly by Hand**.

## 2026-11-28 · Mailchimp numbers read automatically

- Jonna: "is there a mailchimp api thing like linkedin we can do?" A new **Mailchimp reports** workflow in marketing-hq-data reads every sent campaign's report through Mailchimp's API every 6 hours (read only) into data/mailchimp.json. MISMO Media fills each campaign's numbers into its Mailchimp record (by campaign id, or the same subject within a day) and adds campaigns nobody logged. Results tags Mailchimp **Automatic** once it reads, the monthly Mailchimp line ticks itself, and System Health has a Mailchimp Reports row. Needs the MAILCHIMP_API_KEY secret; until then Mailchimp stays By Hand.

## 2026-11-28 · Results: last 30 days, and what's automatic or by hand

- Jonna: "results default to last 30 days". Results opens on Last 30 Days; another pick holds until MISMO Media is closed (it was remembered in the browser and started on This Year).
- "make it easier for me to see what is automatic and what is still manual". Every Results card is tagged **Automatic**, **By Hand** or **Partly by Hand**, with when its numbers last came in; the navy band lists which channels are which; each card's panel starts with where its numbers come from. Bring In the Numbers now shows LinkedIn as automatic (every 3 hours) and MISMO Matters and Mailchimp as by hand.

## 2026-11-28 · Every Schedule number opens what it counts

- Jonna: "can i have the ability to click on the number to get to it, same for the other numbers". On the Schedule's navy band, Past Due, Due This Week and Waiting on Amy now show the items they count (press one to open it; a single item opens straight away). Sections In lists the edition's sections with Open the Edition, Days to MISMO Matters opens the edition, and Mic'd Up This Friday opens that episode.

## 2026-11-28 · No Mic'd Up on holiday Fridays

- Brian: no Mic'd Up on Nov 27, Dec 25 or Jan 1. A Friday that's a MISMO holiday is now a **No Episode** Friday: the Schedule doesn't ask for an episode, the Mic'd Up page and The Weekly Run show it as No Episode with the holiday's name, and + Add Episode or + New Item puts a new episode on the next open Friday.
- Winter Break 2026 (Dec 25 to Jan 1) added to the holidays, so deadlines move off it too.
- Episode 4 (guest to come), which was down for Nov 27, moved to Friday, Dec 4.

## 2026-11-27 · MyMISMO: Summit Alerts and Slides move here from Summit HQ (CN-063)

- Approved by Jonna Nov 27, 2026: the MyMISMO page has **Summit Alerts** and **Slides**, moved from Summit HQ so everything about the app is in one place. Summit Alerts: write a title (80) and message (300), optionally pick the session it's about (from the website agenda), see it on a phone, and press **Send to Phones** (only for the people Jonna named in MyMISMO, and only once MyMISMO's alerts are switched on; nothing sends on its own). It shows how many phones it reached and keeps a list of what was sent (new collection `mymismoalerts`). Slides: **Add Slides** on each agenda session (PDF or PowerPoint, up to 25 MB), stored in the private data repo in Summit HQ's chunked format (`data/slide-<id>.json` plus parts) and listed for MyMISMO in `data/feed-mymismo-slides.json`, the same shape as Summit HQ's (new collection `mymismoslides`; taking a file off keeps it). The MyMISMO menu item now shows for everyone who can save, for these two parts; Attendee Reports and MISMO Trivia still show only for MyMISMO's people. Summit HQ had no slides or alerts stored, so there was nothing to copy. `dev/tests/myslides.js` checks it.

## 2026-11-27 · MyMISMO: Attendee Reports, MISMO Trivia and MyMISMO on Results (CN-061)

- Approved by Jonna Nov 27, 2026: everything the MISMO team does with MyMISMO now lives in MISMO Media (it was on Team HQ). A new **MyMISMO** item under Events & Brand has **Attendee Reports** (Close with a required note of what was done, and Reopen) and **MISMO Trivia** (each month's winner and top 10, the finalists and standings, and the championship window form). **Results** has a **MyMISMO** card with each summit's numbers (people signed in, phones with alerts on, alerts, messages, check-ins, sessions and scanners, Who I Met, touchpoints, photos, reports) and Trivia players by month. An open attendee report shows as a red number on the menu item and a line on the Schedule. Only the people MyMISMO lets in see any of it, and each part stays hidden until MyMISMO's route answers (reports and trivia: relay request 15; numbers: relay request 17). Nothing is stored in MISMO Media and nothing is emailed.

## 2026-11-27 · Tour mode for the MMS's Work Request Journey (CN-059)

- Approved by Jonna Nov 27, 2026: MISMO Media has a tour mode like the MMS's. When the Work Request Journey (resources.mismo.org/mms/journey/) opens /media/?tour=1 (or the old /marketing-hq/?tour=1) in a frame and offers `window.parent.__tourSeed`, MISMO Media runs on the practice records it hands over instead of the relay: nothing is read, saved or sent, no feed checks, no background jobs, and an email a person sends is kept for the journey (`__mmTour.sent()`, and `window.parent.__tourMail` if it has one). Today's date comes from `window.parent.__tourClock` ({base, at}). The journey drives it with `window.__mmTour` (ready, load, go, open). The menu says Practice Mode. Help > Press Releases explains it. Nothing changes on the normal page. `dev/tests/tour.js` checks it.

## 2026-11-27 · Summit Photos from MyMISMO (CN-057)

- Approved by Jonna Nov 27, 2026: the Summits page has **Summit Photos**. When Amy picks attendee and staff photos in MyMISMO and presses Send to MISMO Media, each send shows as a batch (newest first) with the captions, who took them, the Photo Challenge, who's in them and Amy's notes. Each photo is kept in SharePoint (Image Library, Summits), and one draft summit post per batch is made for Amy (Ready for Review). Nothing posts or sends on its own. Data: read-only collection `summitphotos` (data/summitphotos.json, listed by the new Summit Photos workflow in marketing-hq-data from incoming/summit-photos/); new images `imsp-…` and pieces `psp-…`. Nothing arrives until MyMISMO's relay part is live.

## 2026-11-27 · Schedule first, no Home; eight kinds of work

- Jonna: "no one is really using home, let's start on schedule remove home". MISMO Media opens on the Schedule and Home is gone from the menu (an old #home link opens the Schedule). Remind Amy, which lived on Home, is in the Schedule's navy band; the reminder email's button opens the Schedule.
- "+ New Item" asks what kind: Press Release, MISMO Matters, Mic'd Up Episode (on the next open Friday), LinkedIn Post, YouTube Video, Mailchimp Send, Summit or Industry Event. The + on a calendar day offers the same.
- The calendar's Show filter is those eight (Getting Set Up is gone; setup tasks, orders, requests and the monthly numbers stay on their own pages). Team HQ's Industry Events show on the calendar for anyone whose sign-in can read Team HQ.
- Next Two Weeks shows what the calendar shows and follows its filter; housekeeping like Stats Recorded is left out. The Next Four Weeks is gone. The six band tiles sit 6, 3 or 2 to a row.
- New item kinds: Industry Event (with the event's name and link) and MISMO Matters (with the edition it's for).

## 2026-11-26 · Spelling everywhere, italic quotes, Push to MyMISMO, fewer GitHub calls

- Masthead matches the other MISMO tools (CN-053): Certification Management's masthead to the pixel. The navy bar is 68px tall (was 64), the white logo box has 9px 13px padding and 5px corners with a sky line under it, a thin 42px divider, and the name in light sky at 16px. The left menu, the right-hand panel, Help's side list, the Brand Kit jumps and the top notice bar line up to the new height; the page's stray 8px outer margin is gone so the logo box sits 22px in and 13px down like every tool. The old December hat (and its script) is removed: the shared holiday hat (/assets/holiday.js, loaded by session.js) does December now.
- Jonna: "make sure that mismo media has a spell checker on anything that has copy". Every copy box (text areas, the rich editor, one-line boxes for titles and the like) has the browser's spell checker on, in American English. Link, email, date, code and search boxes don't. A line under any box with a misspelling lists the words; press one for the right spellings, Add to MISMO Words (shared, settings/spelling) or Ignore. Capitalized words mid-sentence are taken as names unless they're one letter off a real word. The dictionary is Hunspell en_US from typo-js 1.2.4, kept in spell/ (approved by Jonna). System Health shows it.
- Jonna: "one quote box wasn't in italics while others were". Every MISMO Matters quote box is italic now, whether or not the quote was typed with asterisks.
- CN-049 (MyMISMO): Push to MyMISMO on each MISMO Matters edition that has gone out (Stats, This Edition) and each Mic'd Up episode on YouTube (YouTube Kit, Post on YouTube). The title and message are filled in and can be edited, with counters, a preview and the notification rules; it sends only when pressed, through relay request 16, and the push is noted on the edition or episode. Already sent offers Send Again for a correction. System Health shows the last push.
- Help has a Push to MyMISMO page (where the buttons are, what each message means, the wording rules and how it's wired), and the MISMO Matters and Mic'd Up pages point to it (CN-049).
- CN-014: the relay door reads busy files every 2 minutes (was every minute), the rest every 30, nothing in a hidden tab. A GitHub rate limit pauses reads for 5 minutes (or until the reset) and a save that hits it is kept and sent then, never taken back.

## 2026-11-25 · Website downloads for Member 360 (CN-017)

- Member 360 can take the website's work-product downloads from MISMO Media instead of a hand-uploaded export: a read-only copy (data/member-360/downloads.json in marketing-hq-data, test entries left out) is refreshed after every download and every morning. Help describes it. Nothing changes in how MISMO Media saves.

## 2026-11-25 · The browser's Back button works

- CN-033 (approved by Jonna, Nov 25, 2026): the browser's Back button goes to the last page you were on and closes an open panel first (a record's panel, System Health, the monthly reminder); it never undoes a change. Forward goes again. The address bar doesn't change, and MISMO Media still opens on Home. A panel with unsaved changes isn't thrown away by Back: it gives Close's "changes that aren't saved" warning and stays open. It comes from the one shared file every MISMO app loads (https://resources.mismo.org/assets/back.js); `dev/tests/backbtn.js` checks it.

## 2026-11-25 · Browser tab icon now matches mismo.org

- CN-030 (approved by Jonna, Nov 25, 2026): MISMO Media's browser tab shows the same icon as www.mismo.org, from the one shared copy at https://resources.mismo.org/assets/favicon-48x48.png. Every page has this one icon line in its head and no other: the main page, MISMO Matters web editions (November's too, and every one built from now on) and the newsletter header drawing page. Nothing else on the pages changed.

## 2026-11-24 · Results: MISMO Matters starts at its first Higher Logic send

- Jonna: "start it from the first release of MISMO matters in Informz, we don't have and I don't think we'll be able to get the stats for before that issue".
- For MISMO Matters, the Showing period never reaches back before the first edition sent through Higher Logic (Nov 19, 2026): its panel shows the dates from that send (This Year reads Nov 19 to today), Pick Dates can't go earlier, and Axios editions never count. A period that ends before it says the numbers start Nov 19, 2026.

## 2026-11-24 · Results: one period for everything

- Jonna: "the date thing should be a thing for all of the results so we can see for the period".
- A Showing menu at the top of Results, and in every panel: Last 7 Days, Last 30 Days, This Month, Last Month, Last 90 Days, This Year (the starting choice), All Time or Pick Dates. It is remembered in this browser, and changing it in a panel changes the whole page.
- Every card and panel counts only those dates: MISMO Matters editions sent then (the edition menu lists only those), Mailchimp sends, website days (this replaces the website's own Days Shown menu; Higher Logic's days before Nov 20 follow it too), LinkedIn posts and daily page totals, Mic'd Up episodes aired then (views and plays are each episode's total so far), visitor comments and problem reports, and What People Download.
- Who Is on Our Lists keeps today's list sizes and adds who joined or left in the period: website sign-ups, first-time downloaders and unsubscribes. The MISMO Matters list size is always the latest edition's.

## 2026-11-24 · Results: date filter on What People Download

- Jonna: "this was the product download she wanted the date picker on" (Results › What People Download).
- The section now has the same choices as the downloads list: Any Time, Last 7 Days, This Month, Last Month, Last 90 Days, This Year or Pick Dates (remembered in this browser). People, Work Products, Per Person and every work-product bar count only downloads in those dates, and the heading shows the dates.
- Website pop-up downloads count on each person's first and latest download of that work product. The old website's list kept only each person's first and last download dates, so its people count when either date is in range, with everything they downloaded; a note says so when that applies.

## 2026-11-24 · Schedule: calendar filter and + on a day; Downloads: date filter

- Jonna: "need to add date filter on downloads" and "add calendar filter and add ability to add new comms tracking task to it".
- Schedule › Calendar: Show buttons for each channel (pick one or more; All shows everything; remembered in this browser). Each day has a + that adds an item on that date: LinkedIn Post, Mailchimp Send, Community Post, Summit Push, YouTube Video, Other Comms Task or Setup Task (straight to that kind when one channel is picked).
- Lists › Work Product Downloads: Any Time, Last 7 Days, This Month, Last Month, Last 90 Days, This Year or Pick Dates. A line says how many downloads and people the filter shows, and Copy as CSV copies just those.

## 2026-11-24 · Mic'd Up: Amy's emailed wording comes through as she wrote it

- Jonna: "make sure the way that she responds in the email and formatting translate accurately in MISMO Media".
- Amy's reply arrives as plain text cut into about 80-character lines, with her note on top ("Changes: (revised post below)") and the signature logo's "MISMO" below. Step 6 now takes those off, joins a line back only where the email wrapped it, and keeps each of her paragraphs as its own paragraph (bullets and hashtags stay on their own lines). Copy Amy's Version and Put It in the Description use the same text; a copy cleaned the old way is redone.

## 2026-11-23 · Results: the website numbers say when they were last updated

- Jonna: "a time stamp of last time updated". The Website card on Results has an Updated row, and the Website section's note starts with Updated and the date and time (Eastern), from the last good pull from Cloudflare (every 3 hours).

## 2026-11-23 · Image Library: fewer dropdowns

- Jonna said yes to taking out Every Campaign (and Pictures and Files): the one row of sections replaces them. The edition dropdown and search stay; the event picker shows under Industry Events.
- A picture added while a section is open lands there: LinkedIn Posts and Social Templates get LinkedIn, Mic'd Up gets Mic'd Up, Industry Events gets Industry Events, the Brand Kit gets Logos & Brand, anything else MISMO Matters; Social Templates, Email Headers, Email Designs and Headshots keep that section. The ZIP download is named for the section.

## 2026-11-23 · Image Library: one row to get around

- Jonna: "why are there the top Library, Brand Kit and Member Logos and then a separate section filter buttons, can we make this more efficient".
- One row now: All Pictures, each Library section (LinkedIn Posts, Mic'd Up, Social Templates, Email Headers, Email Designs, Headshots, Industry Events, MISMO Matters Pictures), then Brand Kit and Member & Sponsor Logos, each with its count. The second row of section buttons is gone, and the card title names the section you're in.

## 2026-11-23 · Image Library: the Library in sections

- Jonna: LinkedIn posts and Mic'd Up, then social templates, email headers, email designs, headshots and industry events.
- The Library tab shows its pictures in those sections (then MISMO Matters Pictures and Other Pictures), newest first. Each section shows its newest eight with Show All; the Section buttons show one section in full. This replaces the by-month view added earlier today.
- The section comes from the picture's name, campaign and folder. Library Section on a picture moves it (libGroup), e.g. a headshot whose name doesn't say so.

## 2026-11-23 · Image Library: the Brand Kit, and the Library by month

- Jonna: "organize the image library, it's going to get unruly, Amy was looking for the eps of the logo and had to scroll forever".
- Logos & Brand files have their own Brand Kit tab: the MISMO logo as one card per color with a button for each format (PNG, JPG, SVG, EPS, AI), each certification and member badge as one card with its sizes and vector PDF, then Guides & Templates, Print & Trade Show, Video and Swag Mockups. File-type buttons show only what has that format; a search box and jump links to each group.
- The Library keeps the campaign pictures, grouped by month (the two newest open, older months folded). A Library search that also matches Brand Kit files says so, with a button to see them.
- The ten badge PDFs named 1 to 10 are now named for their badge, and the Logo Reveal DRAFT is archived (nothing deleted). Groups come from each file's name, type and folder; bkGroup on a file overrides it.

## 2026-11-23 · Press Releases: comment-period releases removed (CN-013)

- Approved by Jonna (Nov 23, 2026): MISMO isn't doing comment-period releases, and nothing is kept as archived or canceled.
- The four "MISMO Seeks Public Comment on …" releases (AI Glossary Update, Minor Reference Model Release v3.6.4, Business Glossary Maintenance 2026.02, ALTA Settlement Statement Dataset Revisions) are erased, not archived. Each work request keeps only its Final or Candidate Recommendation release.
- Press Releases erases any release for a comment period on every feed check (archived ones too) and never starts one again when the MMS updates its facts. A Final or Candidate Recommendation draft still headed "Seeks Public Comment" is rewritten, with the old draft kept on the release.

## 2026-11-23 · Press Releases: drafted ahead, posted on release (CN-010)

- Approved by Jonna (Nov 22 and 23, 2026), from the MMS: no press release and no LinkedIn post for a public comment period. The release for a Final or Candidate Recommendation is written while the work is still on its way.
- New tags on each release: **Draft Now** (finish it through review, the quote and final approval, then it's held), **Ready to Post** (the MMS moved the work to Release: the same release moves to Distribution, nothing new is started) and **Out for Comment** with the closing date, in its own color, while the work is still in comment. Two new boxes at the top count and list Draft Now and Ready to Post.
- Distribution (MISMO Connect, MBA newsroom, MISMO Matters, LinkedIn) stays closed for a held release.
- A release must never say the work is going out for comment: Claude is told so and isn't given the comment dates, and a release that mentions comments can't get final approval.
- The four comment-period drafts started before the change are archived (nothing deleted).

## 2026-11-23 · Image Library: Industry Events graphics from Team HQ (CN-004)

- Approved by Jonna (Nov 23, 2026). The graphics uploaded on each event in Team HQ's Industry Events come into the Image Library by themselves (every 30 minutes while MISMO Media is open, or **Check Team HQ Now**), under the new campaign **Industry Events**, with the event's name and what each is for, and an event picker.
- A copy of each is kept in SharePoint with the other pictures. MISMO Media only reads Team HQ; it never changes it. Help > System Health has an Industry Events Graphics row.

## 2026-11-23 · Website: the days before Nov 20, from Higher Logic

- Jonna: "why are the website stats from the 20th?" Cloudflare only started counting Nov 20. Higher Logic's Microsite Traffic report keeps 31 days, so Oct 23 to Nov 19 was copied once into settings/webtraffic-hl (page views and visitors each day, signed in and not, plus top pages and referrers).
- Results › Website shows them in their own box, Before Nov 20: Higher Logic's Count, with a line where the new site went live (Nov 16). Higher Logic counts every page load, signed-in staff and robots included, so its numbers are shown apart and never added to Cloudflare's.

## 2026-11-23 · Mic'd Up: MISMO's LinkedIn post moves to Tuesday at 1 PM

- Jonna: "we're doing linked in posts for mismo mic'd up on tuesdays at 1pm now not mondays".
- A new episode's LinkedIn Post Date is the Tuesday after its Friday episode (was the Monday). The Mic'd Up page, LinkedIn page, Home tile and the Guide say Tuesday · 1:00 PM ET.
- Upcoming episodes already lined up for a Monday were moved to the Tuesday.

## 2026-11-22 · Lists: the November compound refresh

- Ciara Durkan's November 19 lists (forwarded by Amy) are logged on Lists & Unsubscribes: Annual, IMB and LIRC registrants (8,100 rows), MBA Associates (3,985) and ResTech Forum (499). Together 9,541 unique addresses once duplicates, MISMO unsubscribes and bounced addresses are left out.
- The band over the Compound is worked out from the list records instead of fixed September text: last refresh, what's still to come (the Membership Tracker list and the Higher Logic list) and the cleaned unique count.

## 2026-11-22 · MISMO Media moves to resources.mismo.org/media/

- Jonna: "update MISMO Media's web address to media instead of marketing-hq", with a redirect first so bookmarks keep working.
- The old address sends anyone to the same place at /media/ (keeping #results and the like). Pictures, the Higher Logic bridge and web versions that sent emails and mismo.org already use stay at the old address as copies.
- New section header pictures, web versions and the weekly summary link use /media/. The save relay project key and the data repository keep their old names.

## 2026-11-21 · MISMO Media publishes itself

- GitHub now builds and publishes MISMO Media from the source after every change, and only once every code check and browser test has passed. Nobody uploads the page by hand any more, so nobody can overwrite anyone else's work. If the page was hand-edited since its last build, publishing stops instead of undoing that edit.
- Help > System Health's This Copy row says the version was published this way.

## 2026-11-21 · MISMO Matters: new providers only, CMS card below the sections

- Jonna: "put the section below the larger MISMO Matters section and Snapdocs is not new, it's a renewal; make sure they are only initial new providers."
- The New Certifications from the CMS card now sits below Sections, in Running Order.
- Only a company's first MISMO certification of any kind is drafted. A company that renews or holds another program (Snapdocs renews eVault, Docutech renews eClosing and RON, the FRAME firsts for Viant Eye, Falcon and TReX that also hold Consultant) is set aside as skipped, not deleted. If the CMS adds a newProvider or firstEver field, that decides instead.

## 2026-11-21: new certifications only

Only new certifications (a company's first in a program) are drafted for MISMO Matters; renewals are left out (Jonna). The renewal drafts already made were set aside as skipped, not deleted.

## 2026-11-21: new certifications from the CMS, drafted for MISMO Matters

MISMO Media reads the CMS's new-certifications feed (resources.mismo.org/certified/new-certifications.json) and drafts one line per certification it hasn't seen (tracked by slug + program + product + certifiedOn in data/certnews.json), first certifications highlighted. A New Certifications from the CMS card on MISMO Matters lists them for Jonna to approve, edit, move or skip; one already named in a sent edition is marked Covered. Approved lines appear in that edition's Certifications section (first certifications on top, then renewals) in the email and the text version. Nothing is sent or posted from here. System Health has a CMS New Certifications row.

## 2026-11-21: ready to read the LinkedIn page automatically

MISMO Media is ready for the LinkedIn page read (switched on once LinkedIn approves the MISMO Media Page Reporting app and a token is saved). The LinkedIn page workflow in marketing-hq-data reads the page every 3 hours, read only, into data/linkedin.json; MISMO Media matches each post to its record (marked Posted with its live link, numbers filled in: MISMO Matters posts, Sponsor Highlights, the Monday Mic'd Up posts), adds posts it didn't know about, turns the page's daily totals into the Daily totals records, shows followers on Results, ticks the monthly LinkedIn line by itself and has a LinkedIn Page row on System Health. Also: the monthly checklist's Drop the File button opens Results' Bring In the Numbers panel again.

## 2026-11-21: Jonna and Vanessa can approve and clear MISMO Matters LinkedIn posts

Approve, Don't Post and Bring It Back on the MISMO Matters LinkedIn posts work for Amy, Jonna and Vanessa (each under their own name). A new Mark Posted button and a Link to the Live Post field clear a post once it's up, approved first or not; saving a post with its live link marks it Posted. A live LinkedIn address typed into Link in the Post moves to Link to the Live Post, and the post keeps the link it points to. The card counts posted ones separately.

## 2026-11-21: website traffic shows today so far

The Web traffic workflow runs every 3 hours instead of once a night, and each run also brings today's numbers so far. Results shows today as a lighter bar with a Today So Far figure (as of the last pull); whole days still run midnight to midnight Eastern, and the daily average and busiest day count whole days only.

## 2026-11-21: sponsor benefits feed for the Sponsorship Portal

LinkedIn posts of kind Sponsor Highlight, the Summits sponsor thank-you post and Mic'd Up episodes have a Sponsor picker (the portal's approved summit sponsors) and a Counts For choice (one summit, or every summit of the sponsorship). MISMO Media works out data/feed-sponsor-benefits.json from them and saves it whenever it changes: benefit linkedin (posted once the post is marked Posted / Sent, with the date and the live link) and benefit micdup (invited, recorded, posted). The Sponsorship Portal reads it to tick those two benefits; contract in the Connections Map row MISMO Media to Sponsorship Portal. System Health has a Sponsor Benefits Feed row.

## 2026-11-21: Results cards fill their columns

The Results cards were held to 380px wide by a rule in the sign-in gate that happened to share their name, which left wide gaps on bigger screens. They now fill their columns with a 16px gap.

## 2026-11-21: Results as cards, the detail in the right-hand panel

Results is no longer one long scroll. Each channel (MISMO Matters, Mailchimp, the website, LinkedIn, Mic'd Up, what visitors told us, the lists, downloads, and bringing the numbers in) is a summary card; pressing one opens its full detail in the right-hand panel, with Previous and Next to move between channels. LinkedIn's export brings in single posts from its All Posts sheet again, and the page's daily totals (the export's other sheet) are kept as daily totals, shown as a chart, instead of being counted as posts. Who Is on Our Lists says where the website sign-ups come from (the old site's list, May 1 to Sept 8, and the new form since Nov 19) and goes straight to them on Subscribers.

## 2026-11-20: the monthly numbers line names its month; website days on Eastern time

The line at the top of Results now says which month's numbers it covers and when the next set is due ("October 2026 monthly numbers are all in ... November's are due Dec 1"), since in November it shows October's. Website visits and page views now count midnight to midnight Eastern time, the same days as everything else in MISMO Media.

## 2026-11-20: website traffic, AI answer feedback and website problems on Results

Results has a new Website section with www.mismo.org's visit counts from Cloudflare Web Analytics, pulled every night by the Web traffic workflow in marketing-hq-data: visits and page views each day, top pages, where visitors come from, devices and countries, with a 7, 30 or 90 day or since-Nov-20 choice. Counting started Nov 20, 2026; Higher Logic's Site Traffic report stays the source before that. Beside the downloads are two new cards: AI Answer Feedback ("Not helpful" comments on Mimi and Ask MISMO answers) and Website Problems (reports from a page or through Mimi, with the count of spam dropped). The band has a Website Visits tile, and System Health has a Cloudflare Web Analytics row that shows a failed or stale nightly pull and warns a month before the token ends on Nov 20, 2027. Test: dev/tests/webtraffic.js.

## 2026-11-20: picture thumbnails saved one at a time

Opening a big picture grid used to send dozens of thumbnail saves into the same SharePoint folder at once, and SharePoint refused most of them (45 failed runs of the Marketing HQ Images flow in one minute). Small copies are now saved one at a time, a moment apart, and if SharePoint refuses one, no more are tried for 15 minutes. Pictures still show full size until their small copy is made. Test: dev/tests/thumbs.js.

## 2026-11-20 (jump links in the website frame)
- In the website's frame, the "In This Issue" jump links now ask mismo.org to scroll to that section (message mm-matters-scroll). November's web edition has it too.

## 2026-11-20 (web editions in the website frame)
- MISMO Matters web editions now work inside the frame on mismo.org/about-mismo/mismo-matters: links open in a new tab, the jump links inside the newsletter stay on the page, and the page tells the website its height so it shows at full length. November's web edition was updated the same way.

## 2026-11-20 (Results rebuilt)
- Results leads with the numbers. The month's checklist folds to one line once everything is in, and Bring In the Numbers moves to the very bottom.
- MISMO Matters shows everything Higher Logic gives: open, click and click-to-open rates, delivered, unsubscribes (Higher Logic and MISMO's page), total opens, forwards, the send-to-click funnel, each wave side by side, who it reached (hard bounces, blocked, soft bounces), the most-clicked links, where people opened it, and every edition.
- Mailchimp shows every 2026 send: totals, a chart of each send's open rate (resends to non-openers marked), results by topic, the most-clicked links and a table of every send. 66 sends were brought in from Mailchimp's reports.
- The tile that said Subscribers is now Website Sign-Ups (people who joined through the form on mismo.org), and a Who Is on Our Lists card shows the MISMO Matters list beside it.
- Update Stats on MISMO Matters takes the extra numbers (waves, bounces, where people opened it, forwards); they're optional.

## 2026-11-20
- LinkedIn graphics from MISMO Matters now carry company logos: a post about one company (Sponsor Highlight, Member Highlight, Certifications, Implementation Success) shows that company's logo under the picture, and Thank You to Our Sponsors shows every sponsor's logo. Logos come from the Image Library.

## 2026-11-19 (later still)
- LinkedIn: post thumbnails stay square in a narrow window instead of shrinking to slivers.

## 2026-11-19 (late night)
- LinkedIn: the MISMO Matters as LinkedIn Posts card folds up. Click its title to close or open it; MISMO Media remembers your choice in your browser.
- The post panel now says why Approve and Don't Post are greyed out for anyone but Amy.

## 2026-11-19 (night)
- LinkedIn posts from MISMO Matters are now a compact list like the other pages: one row per section with its graphic, the start of the post and its status. Click a row to see the graphic and the post in the panel on the right, edit it, and Approve it.
- Amy can mark a post Don't Post (shows as Not Posting; Bring It Back undoes it).
- The edition list starts with November 2026, and Make the Missing Posts only shows when a section has no post.

## 2026-11-19 (evening)
- LinkedIn posts from MISMO Matters: a photo or square logo now sits beside the headline, and a wide logo sits centered under it, so the graphics have no empty corners. New Redraw Graphic button makes a fresh graphic and keeps the words.

## 2026-11-19 (late afternoon)
- LinkedIn: MISMO Matters as LinkedIn Posts opens on the newest edition that has gone out (November now), with a picker for other sent editions.

## 2026-11-19 (afternoon)
- LinkedIn: MISMO Matters as LinkedIn Posts. One press makes a post for every section of the edition, each with its own 1080 x 1080 graphic (the section's header banner, headline and picture or key line, MISMO logo). Claude writes each post from the section's own words and links only. Posts start as Ready for Review with no date; only Amy can approve them; nothing posts by itself. Graphics are saved in the Image Library under LinkedIn.

## 2026-11-19
- Requests: when a request is saved as Done, the requester gets an email saying it's done, with the Note to the Requester and an It's Not Done Yet button that emails Jonna, Amy, Kelly and Vanessa. It goes only when "email the requester" is ticked (it is by default) and only to @mismo.org and @mba.org addresses, and only once.
- Requests: a press release request shows whether it's for a MISMO work product (the request form now asks); Perry is copied on the new-request alert for those.

## 2026-11-18 (late evening)
- Press Releases: Brittney Prophete's address (bprophete@mba.org) is built in for the MBA newsroom copy and shows on each release. MBA Newsroom Contact can still change it.
- Help: Press Releases now covers the page, each button, who can do what, and that nothing follows up by itself. Who Does What adds Perry, and Amy's and Vanessa's press release parts.

## 2026-11-18 (evening)
- New Press Releases tab. Each MMS announcement (release, call for participation, comment period) starts a release with a first draft in Perry's house style, matched to the work-product catalog. Gaps are left in [BRACKETS]; nothing is made up.
- Every name and company is checked against the MMS leaders list (Brian Vieaux's spelling too), with American spelling checks.
- Perry picks who to quote from 2 or 3 suggestions; Amy approves the source by email reply; Perry sends the quote request as himself (pwilliams@mismo.org, Amy copied) through the "MISMO Media - Send As Perry" flow, which checks that the sign-in is Perry's. Follow-up reminder after 3 business days.
- A quote goes in only with the person's written approval, kept with the release. Perry gives final approval, then sends the MISMO Connect post to Vanessa, a copy to MBA, and offers it to MISMO Matters and LinkedIn. Nothing sends without a person clicking Send.
- System Health shows the MMS Announcements Feed. The page safety list now allows the www.mismo.org uploader frame.

## 2026-11-18 (afternoon)
- MISMO Matters: Copy Link is off at the foot of every section, in the email and the web version, for now. Back to Top stays. It comes back by setting MM_COPY_LINK to true.

## 2026-11-18
- MISMO Matters web version: each edition's web page (where Copy Link points) now tells search engines not to list it. Anyone with the link can still open it.

## 2026-11-17 (night)
- MISMO Matters email: links in the table of contents, Copy Link and Back to Top keep their color and no-underline setting on the link itself, so email apps that drop the head styles no longer underline them. The footer street address no longer turns into an underlined map link on phones.
- Pictures for Higher Logic: the uploader now uses the new website (www.mismo.org/mismo-media-uploader), where Higher Logic sign-ins live since the move on Nov 16. The certification list reader follows the new page addresses too.

## 2026-11-17 (evening)
- MISMO Matters: Copy HTML now gives the whole email as a full page, trimmed so Gmail does not clip it (the font and the most repeated styles become short class names in the head; it looks the same). Replace everything in the Informz HTML tab with it.

## 2026-11-17 (later)
- MISMO Matters: the footer logo links to www.mismo.org now that the new website is live. The November edition's links were moved to the new website's addresses.

## 2026-11-17
- Requests: the request form takes pictures and thumbnails by drag and drop (saved in Q Drive > MISMO > Active Documents > Marketing > MISMO Media Requests), and a Video or YouTube request asks for the Video Title, Description and Playlist (with Other for a new one). The request pane shows them, and Add to the Schedule carries them over.
- Requests: a new request emails Jonna, Amy, Kelly and Vanessa, and sends the requester a branded thank-you (MISMO and MBA addresses). The monthly New Member Announcement made from Member 360 is marked Automatic · Member 360 and starts in New.

## 2026-11-13 (night)
- MISMO Matters: every section's button now has its own Button Text (blank means Learn More) and a Show It As choice: A Button, A Text Link, or Nothing. The Vieaux Point and Workgroup Highlights website button can have its own words too, or be left out.
- Mic'd Up: MISMO's LinkedIn post is now Brian's own LinkedIn post retold from MISMO's side (same guest, same topics, third person); the transcript only fills in detail. It isn't written until his post's words are pasted in. The guest named in Brian's Drive folder always counts, even when the transcript misspells the name. Season 2 Episode 2's wording was redone from Brian's post with Rich Swerbinsky.

## 2026-11-13 (late)
- Mic'd Up: nothing goes to Amy by itself any more. Autopilot still writes the kit, but the LinkedIn Live wording is sent only when someone presses Send to Amy for Approval (Jonna's rule after an automatic send went out with wording nobody had checked). Amy's reply to wording that was taken back or re-sent since is ignored. Season 2 Episode 2's wording was taken back to draft.

## 2026-11-13 (evening)
- Mic'd Up Writer: the guest named in Brian's folder ("Season 2 Ep 2 Rich Swerbinsky") is used, and an episode is called solo only if the transcript clearly has Brian alone (an unmatched old plan no longer makes it "solo").
- Saving from an out-of-date tab: Brian's post and a corrected transcript no longer say "saved" when the save was refused; the "refresh to keep saving" message stays the last word.

## 2026-11-13 (late afternoon)
- MISMO Matters Certifications: the section's lead picture and quote now show in the email, after the highlighted company's text (they were left out). Replacing or removing a lead picture also replaces its Higher Logic link, so an old picture can't linger. New test for it.

## 2026-11-13 (afternoon)
- Mic'd Up YouTube Kit: Upload a Corrected Transcript (.txt, .srt or .vtt). It's saved with the Mic'd Up files and used from then on, even after Pull Again; the earlier one stays listed (txHistory). New test for it.
- Brian's LinkedIn post: pasting only the link now saves the link and says plainly that the words have to be pasted too (LinkedIn doesn't let other sites read a post), instead of a brief message that was easy to miss. lnkd.in links accepted.
- Season 2 thumbnails ("Episode Thumbnail.png") are picked up; a picture in a MISMO Matters section centers on the full column below a headshot.

## 2026-11-13
- Mic'd Up: Brian's Drive folder links from the Teams chat are pulled in again for Season 2. Folder names that start with the season ("S2 Ep 02 - …", "Season 2 Ep 1 …") were not recognized, so the links sat unused; now they match the right season and episode. A link that can't be pulled in (not shared, no episode number) shows on System Health with the reason instead of being skipped silently.

## 2026-11-10 (late afternoon)
- Left menu numbers show only what's wrong: a red count of past-due items on each page (or orders at risk). Nothing shows for work that's just coming up or waiting.

## 2026-11-10 (afternoon)
- Mic'd Up LinkedIn: pasting the LinkedIn post or event link once its Monday has come counts it as done, so it leaves Past Due (episode pane and the kit's Save Event Link both tick it). Short lnkd.in links are accepted. New test for it.

## 2026-11-10
- Work Product Downloads: everyone who fills in the website's Before You Download form and accepts the licence is filed automatically (sign-up workflow, form = work-product-download, data/wpdl.json) and listed on Lists & Unsubscribes with what they downloaded, a search and Copy as CSV. They count as downloaders under Subscribers; downloading never signs anyone up for MISMO Matters. System Health shows when the last download arrived. New test for it.

## 2026-11-09
- MISMO Matters looks right in the Outlook desktop app: buttons are real buttons (color and padding on a table cell; the Subscribe button lost its stray border), a small picture beside the text keeps a gap, section header pictures, the masthead and the footer logo and icons are no longer clipped, and boxes (quotes, sponsor walls, certified lists) keep their space above and below. Bulleted lists indent inside the column. Slightly shorter font lists keep the email nearer Gmail's 102 KB clipping limit.

## 2026-11-07 (evening)
- Thank You to Our Sponsors: a custom Series package from the Sponsorship Portal (record.custom, one line per summit) is thanked only at the summits it lists, at that summit's tier; a Spring & Fall package no longer shows in Winter. New test for it.
- MISMO Matters: Copy HTML lists any running section Amy hasn't approved yet and asks before copying (fine for a test; the real send waits for her OK).
- Remind Amy: Home's On Your Plate shows how many items are waiting on Amy, with a Remind Amy button. One email lists them all (Mic'd Up wording keeps its Approve and Request Changes reply buttons; sections and posts link to MISMO Media), records who reminded her and when (settings/amy-remind), and asks before a second reminder within four hours.
- A safety list on the page (Content-Security-Policy): code and data may only go to the save relay, the image flow, Higher Logic's picture store, Google Fonts and the spreadsheet reader. Anything else is blocked and shows in System Health's error log.
- The full browser tests now run on every change, on made-up test records (dev/tests/fixture.html), with new tests for the Informz unsubscribe import and Remind Amy.

## 2026-11-07 (afternoon)
- Unsubscribes: Bring In Informz Unsubscribes loads Informz's unsubscribe report (Contacts › Reports › Unsubscribes) for people who used the Gmail or Outlook unsubscribe button, which only reaches Informz. They're filed with the same ids as the unsubscribe page, marked already out of Higher Logic, and come off the subscriber list. New Send Checklist step for it.
- Mic'd Up: Spotify left out of the page header, the episode kit's go-live line and the Results tiles while it's on hold.
- MISMO Matters footer: the Unsubscribe link is marked as Informz's unsubscribe link (External Link to MISMO's own page, per Higher Logic support), so Informz accepts the email for sending and people still land on resources.mismo.org/forms/unsubscribe/.

## 2026-11-07 (midday)
- System Health moved to the bottom of the left menu, above Dark Mode, as in Summit HQ.
- Image Library thumbnails: grids and pickers show a small copy (up to 640 px, WebP). The first editor to see a big picture makes it, saves it to SharePoint and notes it on the picture (spThumb), so everyone after gets the small one. Full-size pictures are still used for downloads, the newsletter and Higher Logic.

## 2026-11-07 (late morning)
- Results feed: YouTube views and likes come in every morning (marketing-hq-data workflow "Results feed", data/feeds.json), so the YouTube line of the monthly checklist ticks itself. Help now says plainly where every number comes from and what automatic MISMO Matters numbers would need (an Informz API user).
- The team error log moved to its own file (healthlog/log) so the results feed owns data/feeds.json.
- In the News searches Google News and Bing News for MISMO every morning (marketing-hq-data workflow "In the News web search", data/newsweb.json). New stories show marked Found on the Web and go into the In the News section of the edition their date falls in; Remove hides one for good.
- In the News is shown a month at a time; once a month's MISMO Matters has gone out, that month folds into the Archive.
- System Health shows when the web search last ran.
- System Health rebuilt the way Summit HQ's works: a System Health button with a status dot in the top bar, a panel of checks (saving, storage, background jobs, sign-ups, In the News, dates, errors, version), a red bar across the top when something needs attention, a team error log (feeds/health-log), Check Again, Copy Report, Recently Deleted and Download All Data.
- Holidays and Key Dates moved to Help & How-To; the Settings item left the left nav.

## 2026-11-07 (morning)
- Settings in the left nav (Dates and System Health).
- Image Library: Archive Selected (and Bring Back) for ticked pictures.
- New Settings > Dates: holidays, summits and the new website's go-live day are edited there instead of in the code, with a warning before a list runs out.
- Settings > System Health shows how full each data file is and warns at 70%, well before a save could fail.
- The Mic'd Up countdown counts to 8:30 AM Eastern wherever the viewer is, and saved times show on the right local day.
- Help pages no longer mention Spotify or clip steps that are on hold, or a fixed November date; unused code removed.
- The check on every change now also runs a code check for common mistakes.

## 2026-11-07
- Saving: view-only people and out-of-date tabs can't save, and every save records who made it. (Field-by-field saving, with a question when two people change the same field, arrived Nov 5.)
- Out-of-date tabs are noticed within 3 minutes (was 10) and pause saving until refreshed.
- Delete now puts things aside; Help > System Health lists them with Bring Back.
- New Help > System Health: version, saving status, background jobs and their last errors, date lists running out, Download All Data.
- Home: newsletter sections and posts waiting on Amy's OK appear in her On Your Plate list, alongside the Mic'd Up wording.
- Background jobs run in one tab per browser, at most once a minute, pausing longer after each failure.
- Newsletter: every build carries a version on its first line and in Preview, to check against Informz.
- Newsletter: Copy Link beside Back to Top in every section; Vieaux Point button reads Continue Reading and picks up where the newsletter stops.
- Accessibility: darker secondary gray (5.1:1), the side panel holds and returns focus and closes with Escape, clickable rows open with Enter, saved and error messages are announced.
- Spreadsheet imports load SheetJS 0.20.3 only when needed, integrity-checked (was 0.18.5 on every page load).
- Higher Logic bridge accepts only PNG, JPEG, GIF and WebP pictures.
- Typed-in links are checked to be http(s), mailto or tel before they become links.
- Build, source and tests are in this repo (dev/), with a check on every change.

## 2026-11-05
- Saving only what changed: each save carries the record as it was when the change began, so a teammate's newer changes are kept; if both changed the same field, the person saving chooses. An open panel says when someone else saves or deletes the same record.
- New member logos from Member 360 go into the Image Library, the right MISMO Matters welcome section and the month's LinkedIn request; requests show attached logos.
