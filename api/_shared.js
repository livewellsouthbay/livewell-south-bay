// Shared by register.js and manage.js. Vercel does not publish files in /api that start with an underscore.
import { createRequire } from "node:module";
import { createHmac, timingSafeEqual } from "node:crypto";
export const content = createRequire(import.meta.url)("../content/site.json");

export const EVENINGS = {
  feb21: { label: "Sunday, February 21", list: "BREVO_LIST_FEB21", attr: "LW_FEB21" },
  feb28: { label: "Sunday, February 28", list: "BREVO_LIST_FEB28", attr: "LW_FEB28" },
  mar07: { label: "Sunday, March 7", list: "BREVO_LIST_MAR07", attr: "LW_MAR07" },
  mar14: { label: "Sunday, March 14", list: "BREVO_LIST_MAR14", attr: "LW_MAR14" }
};
export const EMAIL_RE = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;
export const BREVO = "https://api.brevo.com/v3";
export const escapeHtml = s => String(s ?? "").replace(/\s*\u2014\s*/g, ", ").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const cleanEvenings = list => Object.keys(EVENINGS).filter(id => Array.isArray(list) && list.includes(id));

// ---- private links: only someone who receives the email can open or change that registration ----
const sign = (env, email) => createHmac("sha256", env.MANAGE_SECRET).update(`manage:${email}`).digest("base64url");
// With a choice ({ firstName, evenings }), the page opens with those nights checked, ready to save
export function manageLink(env, email, choice) {
  if (!env.MANAGE_SECRET) return "";
  const site = String(content.settings.siteUrl).replace(/\/+$/, "");
  // After the # so the browser never sends it to a server log or another site
  return `${site}/manage.html#e=${Buffer.from(email).toString("base64url")}&t=${sign(env, email)}${choice ? `&p=${encodeURIComponent(choice.firstName)}&n=${choice.evenings.join(".")}` : ""}`;
}
// Returns the email address the link belongs to, or "" if the link is not genuine
export function emailFromLink(env, e, t) {
  if (!env.MANAGE_SECRET || typeof e !== "string" || typeof t !== "string") return "";
  const email = Buffer.from(e, "base64url").toString();
  const want = Buffer.from(sign(env, email)), got = Buffer.from(t);
  return want.length === got.length && timingSafeEqual(want, got) ? email : "";
}

// ---- Google Sheet ----
// Returns the script's reply: the text "ok", or an object when the script is the version that supports changes
export async function callSheet(env, body) {
  const r = await fetch(env.SHEET_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, key: env.MANAGE_SECRET || "" }) });
  const text = (await r.text()).trim();
  if (r.ok && text === "ok") return "ok";
  let data = null;
  try { data = JSON.parse(text); } catch { /* a sign-in or error page, handled below */ }
  // Anything else means nothing was saved
  if (!r.ok || !data?.ok) throw new Error(`Sheet replied ${r.status} without "ok"${data?.error ? `: ${data.error}` : ""}`);
  return data;
}

// ---- email ----
export async function sendEmails(env, messages) {
  if (!env.RESEND_API_KEY) { console.error("RESEND_API_KEY is not set"); return false; }
  const from = env.RESEND_FROM || "Live Well South Bay <info@livewellsouthbay.com>";
  const batch = messages.map(m => ({ from, to: [m.to], reply_to: content.settings.contactEmail, subject: m.subject, html: m.html }));
  try {
    // One request for the whole group
    const r = await fetch("https://api.resend.com/emails/batch", { method: "POST", headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify(batch) });
    if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
    return true;
  } catch (err) { console.error(err); return false; }
}
const talk = id => `${content.evenings[id].talk} with ${content.evenings[id].shortName}`;
export const eveningLines = ids => ids.map(e => `${EVENINGS[e].label}: ${escapeHtml(talk(e))}`).join("<br>");
export const emailShell = inner => `<div style="font-family:Arial,sans-serif;color:#3E5648;max-width:560px;margin:auto;line-height:1.6">
  ${inner}
  <p>${escapeHtml(content.email.signoff)}<br>Live Well South Bay</p></div>`;
export const detailsHtml = () => `<p><b>Where:</b> South Bay Adventist Church, 401 S. Prospect Ave., Redondo Beach, CA 90277<br>
  <b>When:</b> Doors open at 4:15 p.m. Program runs 5 to 7 p.m.<br>
  <b>Parking:</b> ${escapeHtml(content.location.parking)}</p>`;
export const changeHtml = link => link ? `<p><b>Plans changed?</b> <a href="${escapeHtml(link)}" style="color:#284A37">Change your nights or cancel</a> at any time, so we can plan seating and samples. This link is just for you, so please don’t forward it.</p>` : "";
