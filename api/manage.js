// Vercel serverless function: POST /api/manage. Lets a registrant change their nights or cancel.
//   { action: "link", email }          emails that person their private link, if they are registered
//   { action: "view", e, t }           shows the registration the private link belongs to
//   { action: "save", e, t, people }   replaces the nights ([] cancels) and emails an updated confirmation
// Needs MANAGE_SECRET and SHEET_WEBHOOK_URL (see README). The Google Sheet is the record; Brevo is kept in step.

import { EVENINGS, EMAIL_RE, BREVO, escapeHtml, cleanEvenings, callSheet, manageLink, emailFromLink, sendEmails, eveningLines, emailShell, detailsHtml, changeHtml } from "./_shared.js";

const LATER = "We couldn’t reach the sign-up list right now. Please try again in a few minutes.";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST." });
  const env = process.env;
  const { action, e, t, people } = req.body || {};
  if (!env.MANAGE_SECRET || !env.SHEET_WEBHOOK_URL) return res.status(503).json({ error: LATER });

  try {
    if (action === "link") {
      const email = String(req.body.email || "").trim().toLowerCase();
      if (!EMAIL_RE.test(email)) return res.status(400).json({ error: "Enter a valid email, like name@example.com." });
      const { send } = await callSheet(env, { action: "requestLink", email });
      if (send) await sendEmails(env, [{ to: email, subject: "Your Live Well South Bay registration link", html: linkHtml(manageLink(env, email)) }]);
      // Same answer either way, so nobody can check whether someone else is registered
      return res.status(200).json({ ok: true });
    }

    const email = emailFromLink(env, e, t);
    if (!email) return res.status(403).json({ error: "This link isn’t working. Enter your email below and we’ll send you a new one." });
    const { people: saved } = await callSheet(env, { action: "lookup", email });
    if (!saved.length) return res.status(404).json({ error: "We couldn’t find a registration for this link. Please register again on our home page." });
    if (action === "view") return res.status(200).json({ ok: true, email, people: saved });

    if (action === "save") {
      const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
      const next = saved.map(p => {
        const c = Array.isArray(people) && people.find(x => typeof x?.firstName === "string" && same(x.firstName, p.firstName));
        return { firstName: p.firstName, evenings: cleanEvenings(c && Array.isArray(c.evenings) ? c.evenings : p.evenings) };
      });
      await callSheet(env, { action: "update", email, people: next, at: new Date().toISOString() });
      await updateBrevo(env, email, next);
      const cancelled = next.every(p => !p.evenings.length);
      const emailed = await sendEmails(env, [{ to: email, subject: cancelled ? "Your Live Well South Bay registration is cancelled" : "Your Live Well South Bay nights are updated", html: updatedHtml(next, manageLink(env, email)) }]);
      return res.status(200).json({ ok: true, emailed, people: next });
    }
    return res.status(400).json({ error: "Please try again." });
  } catch (err) {
    console.error(err);
    return res.status(502).json({ error: LATER });
  }
}

// Reminders go to one Brevo list per evening, so a dropped night has to leave its list too
async function updateBrevo(env, email, people) {
  if (!env.BREVO_API_KEY || !env.BREVO_LIST_ID) return;
  const attributes = {}, listIds = [], unlinkListIds = [];
  const coming = people.some(p => p.evenings.length);
  (coming ? listIds : unlinkListIds).push(Number(env.BREVO_LIST_ID));
  Object.entries(EVENINGS).forEach(([id, e]) => {
    const on = people.some(p => p.evenings.includes(id));
    attributes[e.attr] = on;
    if (env[e.list]) (on ? listIds : unlinkListIds).push(Number(env[e.list]));
  });
  const body = { attributes };
  if (listIds.length) body.listIds = listIds;
  if (unlinkListIds.length) body.unlinkListIds = unlinkListIds;
  try {
    const r = await fetch(`${BREVO}/contacts/${encodeURIComponent(email)}`, { method: "PUT", headers: { "api-key": env.BREVO_API_KEY, "Content-Type": "application/json", accept: "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(`Brevo update error ${r.status}: ${await r.text()}`);
  } catch (err) { console.error(err); } // the sheet is already right, so the change stands
}

const linkHtml = link => emailShell(`<h2 style="color:#284A37">Change your nights</h2>
  <p>Use this link to see your registration, change your nights or cancel:</p>
  <p><a href="${escapeHtml(link)}" style="color:#284A37;font-weight:bold">Open my registration</a></p>
  <p>This link is just for you, so please don’t forward it. If you didn’t ask for it, you can ignore this email and nothing will change.</p>`);

export function updatedHtml(people, link) {
  if (people.every(p => !p.evenings.length))
    return emailShell(`<h2 style="color:#284A37">Your registration is cancelled</h2>
  <p>Thank you for letting us know. If your plans change, you’re welcome to <a href="${escapeHtml(link)}" style="color:#284A37">choose your nights again</a>.</p>`);
  const rows = people.map(p => `${people.length > 1 ? `<b>${escapeHtml(p.firstName)}</b><br>` : ""}${p.evenings.length ? eveningLines(p.evenings) : "Not attending"}`).join("<br><br>");
  return emailShell(`<h2 style="color:#284A37">Your nights are updated</h2>
  <p>Thank you for letting us know. Your seat is now saved for:</p>
  <p style="background:#EEF4EF;padding:14px 16px;border-radius:10px">${rows}</p>
  ${changeHtml(link)}
  ${detailsHtml()}`);
}
