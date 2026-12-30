// Vercel serverless function: POST /api/register
// 1. Saves each person (Google Sheet and/or Brevo contacts). 2. Sends each one a confirmation email with Resend.
// A registration is accepted once it is saved, even if the email fails (for example, past Resend's daily limit).
// Set these in Vercel > Project > Settings > Environment Variables:
//   RESEND_API_KEY       Resend API key
//   RESEND_FROM          (optional) defaults to "Live Well South Bay <info@livewellsouthbay.com>". The domain must be verified in Resend.
//   SHEET_WEBHOOK_URL    Google Apps Script web app URL that appends rows to a Google Sheet
//   MANAGE_SECRET        (optional) turns on "change your nights". Comes from the Google Sheet script, see README.
//   BREVO_API_KEY, BREVO_LIST_ID   also save people as Brevo contacts, for marketing later
//   BREVO_LIST_FEB21, BREVO_LIST_FEB28, BREVO_LIST_MAR07, BREVO_LIST_MAR14   (optional) one list per evening
//   BREVO_NEWS_LIST_ID   (optional) list for people who opted in to future event news
// You need the Sheet or Brevo (ideally both). Email wording and the donation link are edited in the site editor.

import { content, EVENINGS, EMAIL_RE, BREVO, escapeHtml, cleanEvenings, callSheet, manageLink, sendEmails, eveningLines, emailShell, detailsHtml, changeHtml } from "./_shared.js";

// Names may not carry links or web addresses into an email sent from our domain.
const cleanName = s => String(s || "").replace(/[<>\[\]{}]/g, "").replace(/(https?:\/\/|www\.)\S*/gi, "").replace(/\s+/g, " ").trim().slice(0, 60);

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST." });
  const env = process.env;
  const { people, optIn } = req.body || {};

  // Validate
  if (!Array.isArray(people) || people.length < 1 || people.length > 12)
    return res.status(400).json({ error: "Add between 1 and 12 people." });
  const seen = new Set();
  for (const p of people) {
    if (!p || typeof p !== "object") return res.status(400).json({ error: "Please fill in the form again." });
    p.email = String(p.email || "").trim().toLowerCase();
    p.firstName = cleanName(p.firstName);
    p.lastName = cleanName(p.lastName);
    p.evenings = (Array.isArray(p.evenings) ? p.evenings : []).filter(e => Object.hasOwn(EVENINGS, e));
    if (!p.firstName || !p.lastName) return res.status(400).json({ error: "Each person needs a first and last name." });
    if (!EMAIL_RE.test(p.email)) return res.status(400).json({ error: `Check the email for ${p.firstName}.` });
    if (seen.has(p.email)) return res.status(400).json({ error: "Each person needs their own email." });
    if (!p.evenings.length) return res.status(400).json({ error: `Choose at least one evening for ${p.firstName}.` });
    seen.add(p.email);
  }

  const registeredBy = people[0].email;
  // Someone already on the sheet is asked to confirm or change by email. Their saved nights stay as they are until then.
  await Promise.all(people.map(async p => { p.saved = await savedNights(env, p); }));
  const same = p => p.saved.length === p.evenings.length && p.saved.every(e => p.evenings.includes(e));
  const already = people.filter(p => p.saved.length && !same(p));
  const fresh = people.filter(p => !p.saved.length);

  const [sheet, brevoOk] = fresh.length ? await Promise.all([
    saveToSheet(env, { registeredBy, optIn: !!optIn, people: fresh, at: new Date().toISOString() }),
    saveToBrevo(env, fresh, !!optIn, registeredBy)
  ]) : [true, false];
  if (!sheet && !brevoOk)
    return res.status(502).json({ error: "We couldn’t complete your registration right now. Please try again in a few minutes." });

  const emailed = await sendEmails(env, people.map(p => already.includes(p)
    ? { to: p.email, subject: "Please confirm your Live Well South Bay nights", html: alreadyHtml(p, manageLink(env, p.email, p)) }
    : { to: p.email, subject: content.email.subject, html: confirmationHtml(p, sheet ? manageLink(env, p.email) : "") }));
  return res.status(200).json({ ok: true, emailed, already: already.map(p => p.email) });
}

// The nights this person (same email and first name) already has, or [] if they are new or cancelled
async function savedNights(env, person) {
  if (!env.MANAGE_SECRET || !env.SHEET_WEBHOOK_URL) return [];
  try {
    const { people = [] } = await callSheet(env, { action: "lookup", email: person.email });
    const match = people.find(p => p.firstName.trim().toLowerCase() === person.firstName.toLowerCase());
    return cleanEvenings(match?.evenings);
  } catch (err) { console.error(err); return []; } // carry on: the sheet script still avoids a second row
}

async function saveToSheet(env, row) {
  if (!env.SHEET_WEBHOOK_URL) return false;
  // Stop names or emails from being read as spreadsheet formulas
  const safe = v => /^[=+\-@]/.test(v) ? `'${v}` : v;
  const people = row.people.map(p => ({ ...p, firstName: safe(p.firstName), lastName: safe(p.lastName), email: safe(p.email) }));
  try {
    return await callSheet(env, { ...row, registeredBy: safe(row.registeredBy), people });
  } catch (err) { console.error(err); return false; }
}

async function saveToBrevo(env, people, optIn, registeredBy) {
  if (!env.BREVO_API_KEY || !env.BREVO_LIST_ID) return false;
  const headers = { "api-key": env.BREVO_API_KEY, "Content-Type": "application/json", accept: "application/json" };
  try {
    for (const p of people) {
      const listIds = [Number(env.BREVO_LIST_ID)];
      p.evenings.forEach(e => env[EVENINGS[e].list] && listIds.push(Number(env[EVENINGS[e].list])));
      if (p.email === registeredBy && optIn && env.BREVO_NEWS_LIST_ID) listIds.push(Number(env.BREVO_NEWS_LIST_ID));
      const attributes = { FIRSTNAME: p.firstName, LASTNAME: p.lastName, LW_REGISTERED_BY: registeredBy };
      Object.entries(EVENINGS).forEach(([id, e]) => { if (p.evenings.includes(id)) attributes[e.attr] = true; });
      const c = await fetch(`${BREVO}/contacts`, { method: "POST", headers, body: JSON.stringify({ email: p.email, attributes, listIds, updateEnabled: true }) });
      if (!c.ok) throw new Error(`Brevo contact error ${c.status}: ${await c.text()}`);
    }
    return true;
  } catch (err) { console.error(err); return false; }
}

export function alreadyHtml(person, link) {
  const box = ids => `<p style="background:#EEF4EF;padding:14px 16px;border-radius:10px">${eveningLines(ids)}</p>`;
  return emailShell(`<h2 style="color:#284A37">You’re already registered, ${escapeHtml(person.firstName)}</h2>
  <p>We haven’t changed anything yet. Your seat is saved for:</p>
  ${box(person.saved)}
  <p>You just signed up again and chose:</p>
  ${box(person.evenings)}
  <p>To switch to your new choice, or pick different nights:</p>
  <p><a href="${escapeHtml(link)}" style="display:inline-block;background:#284A37;color:#FAF8F2;font-weight:bold;text-decoration:none;padding:12px 22px;border-radius:999px">Review and save my nights</a></p>
  <p>To keep the nights you already have, you don’t need to do anything. This link is just for you, so please don’t forward it.</p>`);
}

export function confirmationHtml(person, link = "") {
  const { intro, note } = content.email;
  const donate = String(content.settings.donationUrl || "").trim();
  return emailShell(`<h2 style="color:#284A37">You’re registered, ${escapeHtml(person.firstName)}</h2>
  <p>${escapeHtml(intro)}</p>
  <p style="background:#EEF4EF;padding:14px 16px;border-radius:10px">${eveningLines(person.evenings)}</p>
  ${changeHtml(link)}
  ${detailsHtml()}
  ${note ? `<p>${escapeHtml(note)}</p>` : ""}
  ${/^https?:\/\//i.test(donate) ? `<p style="border-top:1px solid #D5E0D8;padding-top:14px">Registration is free and always will be. If you’d like to help cover speakers, food and venue costs, a $10 donation per evening is suggested. <a href="${escapeHtml(donate)}" style="color:#284A37">Donate here</a>.</p>` : ""}`);
}
