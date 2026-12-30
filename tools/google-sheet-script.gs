// Runs inside the sign-up Google Sheet (Extensions > Apps Script). Setup steps are in README.md.
// First tab, columns A to H: time, first name, last name, email, evenings, registered by, opted in, last change.
// One row per person: same email and same first name. Rows are never deleted.

const NIGHTS = { feb21: "Sunday, February 21", feb28: "Sunday, February 28", mar07: "Sunday, March 7", mar14: "Sunday, March 14" };

// Run this once by hand. Safe to run again: it keeps the same key and never replaces an existing tab.
function setUp() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty("MANAGE_SECRET")) props.setProperty("MANAGE_SECRET", Utilities.getUuid() + Utilities.getUuid());
  const book = SpreadsheetApp.getActiveSpreadsheet();
  if (!book.getSheetByName("Head count")) {
    const signups = "'" + book.getSheets()[0].getName().replace(/'/g, "''") + "'!";
    const tab = book.insertSheet("Head count", book.getSheets().length);
    tab.appendRow(["Evening", "People coming"]);
    // Counts each email and first name once, even if an old sign-up is in the sheet twice
    Object.keys(NIGHTS).forEach(id => tab.appendRow([NIGHTS[id],
      `=IFERROR(ROWS(UNIQUE(FILTER(LOWER(TRIM(${signups}D:D)&"|"&TRIM(${signups}B:B)),REGEXMATCH(TO_TEXT(${signups}E:E),"${id}")))),0)`]));
  }
  console.log("Add this in Vercel as MANAGE_SECRET: " + props.getProperty("MANAGE_SECRET"));
}

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const secret = PropertiesService.getScriptProperties().getProperty("MANAGE_SECRET");
  const trusted = !!secret && d.key === secret;
  const reply = v => ContentService.createTextOutput(typeof v === "string" ? v : JSON.stringify(v));
  if (d.action && !trusted) return reply({ ok: false, error: "MANAGE_SECRET does not match" });

  const lock = LockService.getScriptLock(); // two people saving at once take turns
  lock.waitLock(20000);
  try {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (d.action === "lookup") return reply({ ok: true, people: findPeople(sh, d.email).map(({ firstName, evenings }) => ({ firstName, evenings })) });
    if (d.action === "requestLink") {
      // At most one link email per address every 10 minutes
      const cache = CacheService.getScriptCache(), id = "link:" + norm(d.email);
      const send = findPeople(sh, d.email).length > 0 && !cache.get(id);
      if (send) cache.put(id, "1", 600);
      return reply({ ok: true, send });
    }
    if (d.action === "update") {
      const found = findPeople(sh, d.email);
      const changes = d.people.map(c => ({ c, p: found.find(p => norm(p.firstName) === norm(c.firstName)) }));
      if (changes.some(x => !x.p)) return reply({ ok: false, error: "Person not found" });
      changes.forEach(({ c, p }) => setNights(sh, p, c.evenings, c.evenings.length ? "Changed" : "Cancelled", d.at));
      return reply({ ok: true });
    }
    // New sign-up
    const saved = d.people.map(p => {
      const old = findPeople(sh, p.email).find(o => norm(o.firstName) === norm(p.firstName));
      if (!old) { sh.appendRow([d.at, p.firstName, p.lastName, p.email, p.evenings.join(", "), d.registeredBy, d.optIn]); return p.evenings; }
      const all = Object.keys(NIGHTS).filter(id => old.evenings.includes(id) || p.evenings.includes(id));
      setNights(sh, old, all, "Signed up again", d.at);
      return all;
    });
    return reply(trusted ? { ok: true, people: saved } : "ok");
  } finally { SpreadsheetApp.flush(); lock.releaseLock(); }
}

function norm(v) { return String(v).replace(/^'/, "").trim().toLowerCase(); }

// People under one email, each with the rows that belong to them
function findPeople(sh, email) {
  const people = [];
  sh.getDataRange().getValues().forEach((r, i) => {
    if (norm(r[3]) !== norm(email)) return;
    let p = people.find(x => norm(x.firstName) === norm(r[1]));
    if (!p) people.push(p = { firstName: String(r[1]), evenings: [], rows: [] });
    p.rows.push(i + 1);
    Object.keys(NIGHTS).forEach(id => { if (String(r[4]).includes(id) && !p.evenings.includes(id)) p.evenings.push(id); });
  });
  return people;
}

// The person's first row holds their nights. Any older duplicate rows are emptied so nobody is counted twice.
function setNights(sh, person, evenings, what, at) {
  person.rows.forEach((row, i) => {
    sh.getRange(row, 5).setValue(i ? "" : evenings.join(", "));
    sh.getRange(row, 8).setValue(i ? "Duplicate of row " + person.rows[0] : what + " " + at);
  });
}
