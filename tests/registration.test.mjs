// Runs the real functions and the real sheet script against a pretend sheet, Brevo and email service.
import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import register from "../api/register.js";
import manage from "../api/manage.js";
import { manageLink } from "../api/_shared.js";

let rows, emails, brevo, props, cache, sheetUp;
const cell = v => typeof v === "string" ? v.replace(/^'/, "") : v; // Sheets hides a leading apostrophe
const sheet = {
  getDataRange: () => ({ getValues: () => rows.map(r => Array.from({ length: 8 }, (_, i) => r[i] ?? "")) }),
  appendRow: r => rows.push([...r].map(cell)),
  getRange: (r, c) => ({ setValue: v => { rows[r - 1][c - 1] = cell(v); } })
};
const script = vm.createContext({
  SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheets: () => [sheet] }), flush() {} },
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] ?? null }) },
  CacheService: { getScriptCache: () => ({ get: k => cache[k] ?? null, put: (k, v) => { cache[k] = v; } }) },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  ContentService: { createTextOutput: s => s }
});
vm.runInContext(fs.readFileSync(new URL("../tools/google-sheet-script.gs", import.meta.url), "utf8"), script);

globalThis.fetch = async (url, o) => {
  const body = JSON.parse(o.body);
  if (url === "https://sheet.test") return new Response(sheetUp ? script.doPost({ postData: { contents: o.body } }) : "<html>Sign in</html>");
  if (url.includes("resend")) { emails.push(...body); return new Response("{}"); }
  brevo.push({ url, method: o.method, body }); return new Response("{}");
};
console.error = () => {};
beforeEach(() => {
  rows = [["Time", "First", "Last", "Email", "Evenings", "By", "Opt in"]]; emails = []; brevo = []; cache = {}; sheetUp = true;
  props = { MANAGE_SECRET: "test-secret" };
  Object.assign(process.env, { SHEET_WEBHOOK_URL: "https://sheet.test", RESEND_API_KEY: "x", MANAGE_SECRET: "test-secret" });
  for (const k of Object.keys(process.env)) if (k.startsWith("BREVO")) delete process.env[k];
});
const call = async (fn, body) => { const out = {}; const res = { setHeader() {}, status(s) { out.status = s; return this; }, json(b) { out.body = b; return out; } }; await fn({ method: "POST", body }, res); return out; };
const signUp = (evenings, firstName = "Ann", email = "ann@x.com") => call(register, { people: [{ firstName, lastName: "Lee", email, evenings }], optIn: false });
const linkIn = html => { const h = new URLSearchParams(html.match(/manage\.html#([^"]+)"/)[1].replaceAll("&amp;", "&")); return { e: h.get("e"), t: h.get("t") }; };
const ALL = ["feb21", "feb28", "mar07", "mar14"];

test("four nights down to two, using the link in the confirmation email", async () => {
  await signUp(ALL);
  const link = linkIn(emails[0].html);
  assert.deepEqual([...(await call(manage, { action: "view", ...link })).body.people[0].evenings], ALL);
  const r = await call(manage, { action: "save", ...link, people: [{ firstName: "Ann", evenings: ["feb28", "mar14"] }] });
  assert.equal(r.status, 200);
  assert.equal(rows.length, 2);
  assert.equal(rows[1][4], "feb28, mar14");
  assert.match(rows[1][7], /^Changed/);
  assert.match(emails[1].subject, /updated/);
  assert.ok(emails[1].html.includes("February 28") && !emails[1].html.includes("February 21"));
});

test("cancel, then come back", async () => {
  await signUp(["feb21"]);
  const link = linkIn(emails[0].html);
  await call(manage, { action: "save", ...link, people: [{ firstName: "Ann", evenings: [] }] });
  assert.equal(rows[1][4], ""); assert.match(rows[1][7], /^Cancelled/); assert.match(emails[1].subject, /cancelled/);
  await call(manage, { action: "save", ...link, people: [{ firstName: "Ann", evenings: ["mar07"] }] });
  assert.equal(rows[1][4], "mar07");
});

test("signing up again with different nights changes nothing until they save", async () => {
  await signUp(ALL);
  const r = await signUp(["feb21"], "ann ");
  assert.deepEqual(r.body.already, ["ann@x.com"]);
  assert.equal(rows.length, 2); assert.equal(rows[1][4], ALL.join(", "));
  assert.match(emails[1].subject, /confirm/);
  const href = emails[1].html.match(/manage\.html#([^"]+)"/)[1].replaceAll("&amp;", "&");
  assert.equal(new URLSearchParams(href).get("n"), "feb21");
  await call(manage, { action: "save", ...linkIn(emails[1].html), people: [{ firstName: "Ann", evenings: ["feb21"] }] });
  assert.equal(rows[1][4], "feb21");
});

test("signing up again with the same nights just resends the confirmation", async () => {
  await signUp(["feb21"]); const r = await signUp(["feb21"]);
  assert.deepEqual(r.body.already, []); assert.equal(rows.length, 2);
  assert.match(emails[1].html, /You’re registered/);
});

test("a cancelled person can sign up again", async () => {
  await signUp(["feb21"]);
  await call(manage, { action: "save", ...linkIn(emails[0].html), people: [{ firstName: "Ann", evenings: [] }] });
  assert.deepEqual((await signUp(["mar07"])).body.already, []);
  assert.equal(rows.length, 2); assert.equal(rows[1][4], "mar07");
});

test("a new guest is saved while the already registered person is held, and opt-in stays with the right person", async () => {
  Object.assign(process.env, { BREVO_API_KEY: "k", BREVO_LIST_ID: "1", BREVO_NEWS_LIST_ID: "9" });
  await signUp(ALL);
  const r = await call(register, { optIn: true, people: [{ firstName: "Ann", lastName: "Lee", email: "ann@x.com", evenings: ["feb21"] }, { firstName: "Bob", lastName: "Lee", email: "bob@x.com", evenings: ["mar07"] }] });
  assert.deepEqual(r.body.already, ["ann@x.com"]);
  assert.deepEqual(rows.slice(1).map(x => x[4]), [ALL.join(", "), "mar07"]);
  assert.ok(!brevo.at(-1).body.listIds.includes(9));
});

test("old duplicate rows collapse on the first change", async () => {
  rows.push(["t", "Ann", "Lee", "Ann@x.com", "feb21, feb28", "", false], ["t", "ann ", "Lee", "ann@x.com", "mar07", "", false]);
  const link = linkIn(`"${manageLink(process.env, "ann@x.com")}"`);
  await call(manage, { action: "save", ...link, people: [{ firstName: "Ann", evenings: ["feb28"] }] });
  assert.deepEqual(rows.slice(1).map(r => r[4]), ["feb28", ""]);
});

test("two people sharing an email stay separate", async () => {
  await signUp(ALL); await signUp(ALL, "Bob");
  const link = linkIn(emails[1].html);
  await call(manage, { action: "save", ...link, people: [{ firstName: "Bob", evenings: ["feb21"] }] });
  assert.deepEqual(rows.slice(1).map(r => r[4]), [ALL.join(", "), "feb21"]);
});

test("one person's link cannot open or change another's registration", async () => {
  await signUp(ALL); await signUp(ALL, "Eve", "eve@x.com");
  const eve = linkIn(emails[1].html), ann = linkIn(emails[0].html);
  for (const bad of [{ e: ann.e, t: eve.t }, { e: ann.e, t: "" }, { e: ann.e }, {}]) {
    assert.equal((await call(manage, { action: "view", ...bad })).status, 403);
    assert.equal((await call(manage, { action: "save", ...bad, people: [{ firstName: "Ann", evenings: [] }] })).status, 403);
  }
  assert.equal(rows[1][4], ALL.join(", "));
  assert.equal(JSON.parse(script.doPost({ postData: { contents: JSON.stringify({ action: "lookup", email: "ann@x.com", key: "guess" }) } })).ok, false);
});

test("asking for a link: same answer for anyone, one email, and only if registered", async () => {
  rows.push(["t", "Old", "Guest", "+old@x.com", "feb21", "", false]);
  const a = await call(manage, { action: "link", email: "+OLD@x.com" });
  const b = await call(manage, { action: "link", email: "nobody@x.com" });
  await call(manage, { action: "link", email: "+old@x.com" });
  assert.deepEqual(a, b);
  assert.equal(emails.length, 1);
  assert.equal((await call(manage, { action: "view", ...linkIn(emails[0].html) })).body.people[0].firstName, "Old");
});

test("a change that did not save is reported, never confirmed", async () => {
  await signUp(ALL); const link = linkIn(emails[0].html);
  sheetUp = false;
  assert.equal((await call(manage, { action: "save", ...link, people: [{ firstName: "Ann", evenings: [] }] })).status, 502);
  assert.equal(emails.length, 1);
});

test("Brevo: a dropped night leaves its reminder list", async () => {
  Object.assign(process.env, { BREVO_API_KEY: "k", BREVO_LIST_ID: "1", BREVO_LIST_FEB21: "21", BREVO_LIST_FEB28: "28" });
  await signUp(["feb21", "feb28"]);
  await call(manage, { action: "save", ...linkIn(emails[0].html), people: [{ firstName: "Ann", evenings: ["feb28"] }] });
  const put = brevo.at(-1);
  assert.equal(put.method, "PUT");
  assert.deepEqual([put.body.listIds, put.body.unlinkListIds, put.body.attributes.LW_FEB21], [[1, 28], [21], false]);
});

test("before setup is finished, registration works as it does today with no change link", async () => {
  delete process.env.MANAGE_SECRET;
  const r = await signUp(ALL);
  assert.equal(r.status, 200); assert.equal(rows.length, 2);
  assert.ok(!emails[0].html.includes("manage.html"));
  assert.equal((await call(manage, { action: "link", email: "ann@x.com" })).status, 503);
});
