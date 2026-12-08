// MISMO-hosted webinars (CN-399, Dec 8, 2026, from Perry; waiting for Jonna's OK): the pieces both the sign-up email
// (GitMISMO/marketing-hq-data webinar-mail.mjs) and the public calendar files (webinar-calendars.mjs, here) are built from.
// GitMISMO/marketing-hq-data .github/webinar-lib.mjs is the same file (this is a copy): change both in the same way.
//
// A webinar is a record in MISMO Media's collection `webinars` (data/webinars.json, {"docs": {"webinars/<id>": {...}}}):
//   {title, date (YYYY-MM-DD), start and end (HH:MM, 24-hour, Eastern), description, zoomAccount, meetingId, joinUrl,
//    postedOn, host ("MISMO"), seq (calendar sequence, raised when the time changes), archived, slug}
// The id is the webinar's slug (for example mismo-new-structure-2027); it names the calendar file and is what the
// website's sign-up pop-up sends as `webinar`.
// slug (CN-402, Dec 8, 2026) is the short name in the webinar's shareable sign-up link,
// https://www.mismo.org/events/education#signup-<slug> (the Website opens that webinar's sign-up, CN-401); a record
// without one uses its id without a leading "mismo-" (mismo-new-structure-2027 -> new-structure-2027).

export const TZ = 'America/New_York';
export const ICS_BASE = 'https://resources.mismo.org/media/webinars/';
export const icsUrl = id => ICS_BASE + encodeURIComponent(id) + '.ics';
export const webcalUrl = id => icsUrl(id).replace(/^https:/, 'webcal:');
export const okId = id => /^[a-z0-9][a-z0-9-]{1,79}$/.test(String(id || ''));
export const SIGNUP_PAGE = 'https://www.mismo.org/events/education#signup-';
export const okSlug = s => /^[a-z0-9][a-z0-9-]{1,59}$/.test(String(s || ''));
export const signupSlug = w => okSlug(w && w.slug) ? w.slug : String((w && w.id) || '').replace(/^mismo-/, '');
export const signupUrl = w => SIGNUP_PAGE + signupSlug(w);
const pad = n => String(n).padStart(2, '0');

/* Eastern wall time (date YYYY-MM-DD, time HH:MM) -> a Date (UTC instant), daylight saving included */
export function etDate(date, hhmm) {
  const [y, m, d] = String(date).split('-').map(Number), [h, mi] = String(hhmm || '00:00').split(':').map(Number);
  if (!y || !m || !d) return null;
  const want = Date.UTC(y, m - 1, d, h || 0, mi || 0);
  let t = want + 5 * 3600e3;   // first guess: EST
  for (let i = 0; i < 3; i++) {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
      .formatToParts(new Date(t)).filter(x => x.type !== 'literal').map(x => [x.type, +x.value]));
    const seen = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
    if (seen === want) break;
    t += want - seen;
  }
  return new Date(t);
}
export const utcStamp = dt => dt.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');   // 20261210T173000Z
export const etStamp = (date, hhmm) => String(date).replace(/-/g, '') + 'T' + String(hhmm || '00:00').replace(':', '') + '00';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function clock(hhmm) {
  const [h, m] = String(hhmm || '').split(':').map(Number); if (isNaN(h)) return '';
  return (h % 12 || 12) + ':' + pad(m || 0) + ' ' + (h < 12 ? 'AM' : 'PM');
}
/* "Thursday, December 10, 2026" and "12:30–1:00 PM ET" */
export function dayLabel(date) {
  const [y, m, d] = String(date).split('-').map(Number); if (!y) return '';
  return DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()] + ', ' + MONTHS[m - 1] + ' ' + d + ', ' + y;
}
export function timeLabel(w) {
  const a = clock(w.start), b = clock(w.end); if (!a) return '';
  if (!b) return a + ' ET';
  return (a.slice(-2) === b.slice(-2) ? a.slice(0, -3) : a) + '–' + b + ' ET';
}

/* the Add to Your Calendar choices, as on the workgroup pages */
export function calendarLinks(w) {
  const s = etDate(w.date, w.start), e = etDate(w.date, w.end || w.start);
  const details = [w.description, w.joinUrl ? 'Join on Zoom: ' + w.joinUrl : '', w.meetingId ? 'Meeting ID ' + w.meetingId : ''].filter(Boolean).join('\n\n');
  const q = o => Object.entries(o).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
  return {
    outlook: 'https://outlook.office.com/calendar/0/deeplink/compose?' + q({ path: '/calendar/action/compose', rru: 'addevent', subject: w.title, startdt: s.toISOString(), enddt: e.toISOString(), body: details, location: w.joinUrl || 'Zoom' }),
    google: 'https://calendar.google.com/calendar/render?' + q({ action: 'TEMPLATE', text: w.title, dates: utcStamp(s) + '/' + utcStamp(e), details, location: w.joinUrl || 'Zoom', ctz: TZ }),
    apple: webcalUrl(w.id),
    ics: icsUrl(w.id)
  };
}

/* iCalendar text: escaped, lines folded at 75 octets, CRLF */
export const icsText = v => String(v ?? '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
export function fold(line) {
  const out = []; let cur = '', n = 0;
  for (const ch of line) { const b = Buffer.byteLength(ch); if (n + b > (out.length ? 74 : 75)) { out.push(cur); cur = ''; n = 0; } cur += ch; n += b; }
  out.push(cur); return out.join('\r\n ');
}
const VTIMEZONE = ['BEGIN:VTIMEZONE', 'TZID:America/New_York',
  'BEGIN:DAYLIGHT', 'TZOFFSETFROM:-0500', 'TZOFFSETTO:-0400', 'TZNAME:EDT', 'DTSTART:19700308T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU', 'END:DAYLIGHT',
  'BEGIN:STANDARD', 'TZOFFSETFROM:-0400', 'TZOFFSETTO:-0500', 'TZNAME:EST', 'DTSTART:19701101T020000', 'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU', 'END:STANDARD',
  'END:VTIMEZONE'];
/* method PUBLISH: the public file for Add to Your Calendar; method REQUEST: the invitation attached to the email,
   organizer MISMO (the sending mailbox), so it can be accepted from the email. Same UID in both, so they don't double up. */
export function buildIcs(w, { method = 'PUBLISH', organizer = 'info@mismo.org', attendee = '', now = new Date() } = {}) {
  const details = [w.description, w.joinUrl ? 'Join on Zoom: ' + w.joinUrl : '', w.meetingId ? 'Meeting ID ' + w.meetingId : ''].filter(Boolean).join('\n\n');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MISMO//Webinars//EN', 'CALSCALE:GREGORIAN', 'METHOD:' + method];
  if (method === 'PUBLISH') L.push('X-WR-CALNAME:' + icsText(w.title + ' (MISMO)'), 'X-WR-TIMEZONE:' + TZ);
  L.push(...VTIMEZONE, 'BEGIN:VEVENT',
    'UID:webinar-' + w.id + '@mismo.org',
    'SEQUENCE:' + (parseInt(w.seq, 10) || 0),
    'DTSTAMP:' + utcStamp(now),
    'DTSTART;TZID=' + TZ + ':' + etStamp(w.date, w.start),
    'DTEND;TZID=' + TZ + ':' + etStamp(w.date, w.end || w.start),
    'SUMMARY:' + icsText(w.title),
    'DESCRIPTION:' + icsText(details),
    'LOCATION:' + icsText(w.joinUrl || 'Zoom'));
  if (w.joinUrl) L.push('URL:' + w.joinUrl);
  L.push('ORGANIZER;CN=MISMO:mailto:' + organizer);
  if (method === 'REQUEST' && attendee) L.push('ATTENDEE;CUTYPE=INDIVIDUAL;ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION;RSVP=FALSE:mailto:' + attendee);
  L.push('STATUS:CONFIRMED', 'TRANSP:OPAQUE', 'END:VEVENT', 'END:VCALENDAR');
  return L.map(fold).join('\r\n') + '\r\n';
}

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* the email the person gets (mock-up step 4): details, Join the Webinar, Add to Your Calendar; the invitation goes with it */
export function buildEmail(w, to, { from = 'pwilliams@mismo.org' } = {}) {
  const c = calendarLinks(w), when = dayLabel(w.date) + ' · ' + timeLabel(w) + ' · On Zoom';
  const subject = 'You’re signed up: ' + w.title;
  // MISMO's standard email shell (GitMISMO.github.io assets/email-shell.html), as every MISMO system email uses.
  const F = 'font-family:Arial,Helvetica,sans-serif;';
  const btn = (href, label) => '<td style="padding:0 6px 6px 0"><a href="' + esc(href) + '" style="display:inline-block;' + F + 'font-size:13px;font-weight:600;line-height:16px;padding:8px 12px;border:1px solid #d5e2ed;border-radius:4px;background:#f1f6fa;color:#0d314c;text-decoration:none;white-space:nowrap">' + esc(label) + '</a></td>';
  const html = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head>' +
    '<body style="margin:0;padding:0;background:#f1f6fa">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f6fa"><tbody><tr><td align="center" style="padding:24px 12px">' +
    '<table role="presentation" width="640" cellpadding="0" cellspacing="0" style="width:100%;max-width:640px;background:#ffffff;border:1px solid #d5e2ed;border-radius:8px"><tbody>' +
    '<tr><td style="background:#0d314c;padding:16px 32px;border-radius:7px 7px 0 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tbody><tr>' +
    '<td valign="middle"><table role="presentation" cellpadding="0" cellspacing="0"><tbody><tr><td style="background:#ffffff;border-radius:5px;padding:8px 12px"><img width="132" height="20" alt="MISMO" style="display:block;border:0;outline:none;width:132px;height:auto" src="https://resources.mismo.org/member-360/mismo-logo-email.png"></td></tr></tbody></table></td>' +
    '<td valign="middle" align="right" style="' + F + 'font-size:13px;font-weight:600;color:#a9d8f3;white-space:nowrap">MISMO Webinar</td>' +
    '</tr></tbody></table></td></tr>' +
    '<tr><td style="height:3px;line-height:3px;font-size:0;background:#74bfeb">&nbsp;</td></tr>' +
    '<tr><td style="padding:24px 32px 4px;' + F + '"><div style="font-size:22px;line-height:1.25;font-weight:700;color:#0d314c">' + esc(w.title) + '</div>' +
    '<div style="font-size:13px;color:#6c899f;margin-top:4px">' + esc(when) + '</div></td></tr>' +
    '<tr><td style="padding:12px 32px 4px;' + F + 'font-size:15px;line-height:1.6;color:#0d314c">Thanks for signing up.' + (w.description ? ' ' + esc(w.description) : '') + '</td></tr>' +
    '<tr><td style="padding:22px 32px 6px"><table role="presentation" cellpadding="0" cellspacing="0"><tbody><tr>' +
    '<td align="center" bgcolor="#0d314c" style="background:#0d314c;border-radius:6px;padding:12px 20px;mso-padding-alt:12px 20px"><a href="' + esc(w.joinUrl) + '" style="display:inline-block;' + F + 'font-size:14px;line-height:18px;font-weight:700;color:#ffffff;text-decoration:none;white-space:nowrap;min-width:max-content">Join the Webinar&nbsp;&rarr;</a></td>' +
    '</tr></tbody></table></td></tr>' +
    '<tr><td style="padding:16px 32px 4px;' + F + 'font-size:14px;font-weight:700;color:#0d314c">Add to Your Calendar</td></tr>' +
    '<tr><td style="padding:6px 32px 4px"><table role="presentation" cellpadding="0" cellspacing="0"><tbody><tr>' + btn(c.outlook, 'Outlook') + btn(c.google, 'Google Calendar') + btn(c.apple, 'Apple Calendar') + btn(c.ics, 'Download the .ics File') + '</tr></tbody></table></td></tr>' +
    '<tr><td style="padding:6px 32px 24px;' + F + 'font-size:13px;line-height:1.5;color:#6c899f">The calendar invitation is attached, so you can accept it straight from this email.' + (w.meetingId ? '<br>Zoom meeting ID ' + esc(w.meetingId) : '') + '</td></tr>' +
    '<tr><td style="background:#0d314c;padding:14px 32px;border-radius:0 0 7px 7px;' + F + 'font-size:12px;line-height:1.5;color:#a9d8f3">You&rsquo;re getting this because you signed up for this webinar at mismo.org. We use your email for this webinar only. Questions? Email <a href="mailto:info@mismo.org" style="color:#ffffff">info@mismo.org</a>.</td></tr>' +
    '</tbody></table></td></tr></tbody></table></body></html>';
  const text = ['Thanks for signing up. Here are the details:', '', w.title, when, '', w.description || '', '', 'Join the webinar: ' + w.joinUrl, w.meetingId ? 'Zoom meeting ID ' + w.meetingId : '',
    '', 'Add to your calendar:', 'Outlook: ' + c.outlook, 'Google Calendar: ' + c.google, 'Apple Calendar or the .ics file: ' + c.ics, '',
    'The calendar invitation is attached.', 'Questions? Email info@mismo.org.'].filter((x, i, a) => !(x === '' && a[i - 1] === '')).join('\n');
  const ics = buildIcs(w, { method: 'REQUEST', organizer: from, attendee: to });
  return { from, to, subject, html, text, attachment: { name: 'invite.ics', contentType: 'text/calendar; method=REQUEST; charset=UTF-8', contentBytes: Buffer.from(ics, 'utf8').toString('base64') } };
}
