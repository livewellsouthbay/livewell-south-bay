// Vercel serverless function: POST /api/register
// 1. Saves each person (Google Sheet and/or Brevo contacts). 2. Sends each one a confirmation email with Resend.
// A registration is accepted once it is saved, even if the email fails (for example, past Resend's daily limit).
// Set these in Vercel > Project > Settings > Environment Variables:
//   RESEND_API_KEY       Resend API key
//   RESEND_FROM          (optional) defaults to "Live Well South Bay <info@livewellsouthbay.com>". The domain must be verified in Resend.
//   SHEET_WEBHOOK_URL    Google Apps Script web app URL that appends rows to a Google Sheet
//   BREVO_API_KEY, BREVO_LIST_ID   also save people as Brevo contacts, for marketing later
//   BREVO_LIST_FEB21, BREVO_LIST_FEB28, BREVO_LIST_MAR07, BREVO_LIST_MAR14   (optional) one list per evening
//   BREVO_NEWS_LIST_ID   (optional) list for people who opted in to future event news
// You need the Sheet or Brevo (ideally both). Email wording and the donation link are edited in the site editor.

import { createRequire } from "node:module";
const content = createRequire(import.meta.url)("../content/site.json");

const talk = id => `${content.evenings[id].talk} with ${content.evenings[id].shortName}`;
const EVENINGS = {
  feb21: { label: "Sunday, February 21", list: "BREVO_LIST_FEB21", attr: "LW_FEB21" },
  feb28: { label: "Sunday, February 28", list: "BREVO_LIST_FEB28", attr: "LW_FEB28" },
  mar07: { label: "Sunday, March 7", list: "BREVO_LIST_MAR07", attr: "LW_MAR07" },
  mar14: { label: "Sunday, March 14", list: "BREVO_LIST_MAR14", attr: "LW_MAR14" }
};
const EMAIL_RE = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;
const BREVO = "https://api.brevo.com/v3";
const escapeHtml = s => String(s ?? "").replace(/\s*\u2014\s*/g, ", ").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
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
  const [sheetOk, brevoOk] = await Promise.all([
    saveToSheet(env, { registeredBy, optIn: !!optIn, people, at: new Date().toISOString() }),
    saveToBrevo(env, people, !!optIn, registeredBy)
  ]);
  if (!sheetOk && !brevoOk)
    return res.status(502).json({ error: "We couldn’t complete your registration right now. Please try again in a few minutes." });

  const emailed = await sendConfirmations(env, people);
  return res.status(200).json({ ok: true, emailed });
}

async function saveToSheet(env, row) {
  if (!env.SHEET_WEBHOOK_URL) return false;
  // Stop names or emails from being read as spreadsheet formulas
  const safe = v => /^[=+\-@]/.test(v) ? `'${v}` : v;
  const people = row.people.map(p => ({ ...p, firstName: safe(p.firstName), lastName: safe(p.lastName), email: safe(p.email) }));
  try {
    const r = await fetch(env.SHEET_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...row, registeredBy: safe(row.registeredBy), people }) });
    // The Apps Script replies "ok"; a sign-in or error page means nothing was saved
    if (!r.ok || (await r.text()).trim() !== "ok") throw new Error(`Sheet replied ${r.status} without "ok"`);
    return true;
  } catch (err) { console.error(err); return false; }
}

async function saveToBrevo(env, people, optIn, registeredBy) {
  if (!env.BREVO_API_KEY || !env.BREVO_LIST_ID) return false;
  const headers = { "api-key": env.BREVO_API_KEY, "Content-Type": "application/json", accept: "application/json" };
  try {
    for (const [i, p] of people.entries()) {
      const listIds = [Number(env.BREVO_LIST_ID)];
      p.evenings.forEach(e => env[EVENINGS[e].list] && listIds.push(Number(env[EVENINGS[e].list])));
      if (i === 0 && optIn && env.BREVO_NEWS_LIST_ID) listIds.push(Number(env.BREVO_NEWS_LIST_ID));
      const attributes = { FIRSTNAME: p.firstName, LASTNAME: p.lastName, LW_REGISTERED_BY: registeredBy };
      Object.entries(EVENINGS).forEach(([id, e]) => { if (p.evenings.includes(id)) attributes[e.attr] = true; });
      const c = await fetch(`${BREVO}/contacts`, { method: "POST", headers, body: JSON.stringify({ email: p.email, attributes, listIds, updateEnabled: true }) });
      if (!c.ok) throw new Error(`Brevo contact error ${c.status}: ${await c.text()}`);
    }
    return true;
  } catch (err) { console.error(err); return false; }
}

async function sendConfirmations(env, people) {
  if (!env.RESEND_API_KEY) { console.error("RESEND_API_KEY is not set"); return false; }
  const from = env.RESEND_FROM || "Live Well South Bay <info@livewellsouthbay.com>";
  const messages = people.map(p => ({
    from, to: [p.email], reply_to: content.settings.contactEmail,
    subject: content.email.subject,
    html: confirmationHtml(p)
  }));
  try {
    // One request for the whole group
    const r = await fetch("https://api.resend.com/emails/batch", { method: "POST", headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify(messages) });
    if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
    return true;
  } catch (err) { console.error(err); return false; }
}

export function confirmationHtml(person) {
  const evenings = person.evenings.map(e => `${EVENINGS[e].label}: ${escapeHtml(talk(e))}`).join("<br>");
  const { intro, note, signoff } = content.email;
  const donate = String(content.settings.donationUrl || "").trim();
  return `<div style="font-family:Arial,sans-serif;color:#3E5648;max-width:560px;margin:auto;line-height:1.6">
  <h2 style="color:#284A37">You’re registered, ${escapeHtml(person.firstName)}</h2>
  <p>${escapeHtml(intro)}</p>
  <p style="background:#EEF4EF;padding:14px 16px;border-radius:10px">${evenings}</p>
  <p><b>Where:</b> South Bay Adventist Church, 401 S. Prospect Ave., Redondo Beach, CA 90277<br>
  <b>When:</b> Doors open at 4:30 p.m. Program runs 5 to 7 p.m.<br>
  <b>Parking:</b> ${escapeHtml(content.location.parking)}</p>
  ${note ? `<p>${escapeHtml(note)}</p>` : ""}
  ${/^https?:\/\//i.test(donate) ? `<p style="border-top:1px solid #D5E0D8;padding-top:14px">Registration is free and always will be. If you’d like to help cover speakers, food and venue costs, a $10 donation per evening is suggested. <a href="${escapeHtml(donate)}" style="color:#284A37">Donate here</a>.</p>` : ""}
  <p>${escapeHtml(signoff)}<br>Live Well South Bay</p></div>`;
}
