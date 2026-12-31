// Builds the live site: content/site.json + src/template.html -> dist/
// Vercel runs this on every save. Run locally with: node tools/build.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(fs.readFileSync(path.join(root, "content/site.json"), "utf8"));
const template = fs.readFileSync(path.join(root, "src/template.html"), "utf8");

// Dates and times are fixed here and in api/register.js. Changing them also means changing the page text and flyer.
const DATES = {
  feb21: { short: "Feb 21", long: "February 21", iso: "2027-02-21", offset: "-08:00" },
  feb28: { short: "Feb 28", long: "February 28", iso: "2027-02-28", offset: "-08:00" },
  mar07: { short: "Mar 7",  long: "March 7",     iso: "2027-03-07", offset: "-08:00" },
  mar14: { short: "Mar 14", long: "March 14",    iso: "2027-03-14", offset: "-07:00" }
};
const IDS = Object.keys(DATES);

// ---- text helpers ----
const noDash = s => String(s ?? "").replace(/\s*—\s*/g, ", ").trim(); // site rule: no em dashes
const esc = s => noDash(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const safeUrl = u => { const s = String(u ?? "").trim(); return /^(https?:\/\/|#|mailto:)/i.test(s) ? s : ""; };
// Editors can type [words](https://link) for a link and [words] to highlight placeholder copy.
const rich = s => esc(s)
  .replace(/\[([^\[\]]+)\]\(((?:https?:\/\/|#|mailto:)[^)\s]+)\)/g, '<a href="$2">$1</a>')
  .replace(/\[(\[[^\[\]]+\]|[^\[\]]+)\]/g, '<span class="ph">$1</span>');
const img = p => {
  const rel = String(p ?? "").replace(/^\/+/, "");
  if (!rel) return "";
  if (!fs.existsSync(path.join(root, rel))) throw new Error(`Missing photo: ${rel}. Upload it again in the editor.`);
  return rel.split("/").map(encodeURIComponent).join("/");
};
const photo = (p, alt, style = "", lazy = false) =>
  `<img src="${img(p)}" alt="${esc(alt)}"${style ? ` style="${style}"` : ""}${lazy ? ' loading="lazy"' : ""}>`;

// ---- repeated blocks ----
const ev = data.evenings;
const leaf = (p, alt, style) => p ? `<div class="leaf">${photo(p, alt, style)}</div>` : `<div class="leaf placeholder">Photo coming soon</div>`;
const POSITION = { feb28: "object-position:50% 30%", mar14: "object-position:50% 20%" };

const featuredPhoto = leaf(ev.feb28.photo, ev.feb28.shortName, POSITION.feb28);
// Hero banner, in date order: each evening's speaker, plus Chef AJ beside the Feb. 21 speaker, which puts Dr. Greger in the center.
// Names and photos come from the editor, so the Mar. 14 panel updates itself.
const panel = (p, name, line, style = "") => `        <li>${photo(p, "", style)}<div><b>${esc(name)}</b><span>${line}</span></div></li>`;
const shortDate = id => DATES[id].short.replace(" ", ". ");
const lineup = IDS.flatMap(id => [
  panel(ev[id].photo, ev[id].shortName, shortDate(id), POSITION[id]),
  ...(id === "feb21" ? [panel(ev[id].chef.photo, ev[id].chef.shortName, `${shortDate(id)}, live demo`)] : [])
]).join("\n");
const featuredChefPhoto = leaf(ev.feb21.chef.photo, ev.feb21.chef.shortName);
const doctorCards = ["feb21", "mar07", "mar14"].map(id => `        <article class="doc">
          ${leaf(ev[id].photo, ev[id].shortName, POSITION[id])}
          <p class="when">Sunday, ${DATES[id].long}</p>
          <h3>${esc(ev[id].name)}</h3>
          <p class="talk">${esc(ev[id].talk)}</p>
          <p>${rich(ev[id].bio)}</p>
          <p class="with">Cooking demo with ${esc(ev[id].chef.shortName)}</p>
          <a class="btn btn-secondary" href="#register">Reserve for ${DATES[id].short.replace(" ", ". ")}</a>
        </article>`).join("\n");
const chefCards = IDS.map(id => { const c = ev[id].chef; return `        <article class="chef">
          <div class="ring">${c.photo ? photo(c.photo, c.shortName, id === "feb28" ? "object-position:50% 20%" : "") : ""}</div>
          <h3>${esc(c.name)}</h3>
          <p class="dish">${esc(c.dish)}</p>
          <p class="when">Sunday, ${DATES[id].long}</p>
          <p>${rich(c.bio)}</p>
        </article>`; }).join("\n");
const schedule = IDS.map(id => `        <li><div class="date"><b>${DATES[id].short}</b><span>Sunday</span></div><div><h3>${esc(ev[id].talk)}</h3><p>${esc(ev[id].scheduleLine)}</p></div>${ev[id].scheduleTag ? `<span class="tag">${esc(ev[id].scheduleTag)}</span>` : ""}</li>`).join("\n");
const books = IDS.map(id => ev[id].book).filter(b => b && b.title).map(b => `        <div class="book"><div class="cover">${b.cover ? photo(b.cover, `${b.title} book cover`) : ""}</div><h3>${esc(b.title)}</h3><p>${esc(b.author)}</p>${safeUrl(b.link) ? `<a href="${esc(safeUrl(b.link))}" target="_blank" rel="noopener">Find the book</a>` : ""}</div>`).join("\n");
const LEAF_ICON = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4C11 4 5 9 5 16c0 1.5.4 2.8 1 4 1-5 4-8.5 9-10-4 2.5-6.5 5.5-7.5 10 1 .3 2 .5 3 .5 6.5 0 9.5-6 9.5-16.5Z" fill="#7FA36A"/></svg>';
const benefitList = data.benefits.list.map(x => `          <li>${LEAF_ICON}${esc(x)}</li>`).join("\n");
const story = data.story.paragraphs.map(p => `        <p>${rich(p)}</p>`).join("\n");
const alumni = data.alumni.map((a, i) => `        <li><div class="ring">${a.photo ? photo(a.photo, a.name, "", i > 0) : ""}</div><span>${esc(a.name)}</span></li>`).join("\n");
const faq = data.faq.map(f => `      <details><summary>${esc(f.question)}</summary><p>${rich(f.answer)}</p></details>`).join("\n");

// Top headline: keeps "Plant-Based" and the last two words from breaking apart
const words = rich(data.top.headline).replace(/Plant-Based/g, "Plant&#8209;Based").split(" ");
const headline = words.length > 2 && !data.top.headline.includes("[") ? `${words.slice(0, -2).join(" ")} <span class="nowrap">${words.slice(-2).join(" ")}</span>` : words.join(" ");
const registerList = data.register.list.map(x => `          <li>${rich(x)}</li>`).join("\n");

// ---- Google event data ----
const site = String(data.settings.siteUrl).replace(/\/+$/, "");
const abs = p => `${site}/${img(p || data.benefits.photo)}`;
const venue = { "@type": "Place", "@id": "#venue", name: "South Bay Adventist Church", address: { "@type": "PostalAddress", streetAddress: "401 S. Prospect Ave", addressLocality: "Redondo Beach", addressRegion: "CA", postalCode: "90277", addressCountry: "US" } };
const organizer = { "@type": "Organization", name: "Live Well South Bay", url: `${site}/` };
const at = (id, time) => `${DATES[id].iso}T${time}:00${DATES[id].offset}`;
const schema = {
  "@context": "https://schema.org", "@type": "EventSeries",
  name: "Live Well South Bay: A Plant-Based Lifestyle Speaker Series",
  description: "Four free evenings of expert health lectures and live cooking demos on plant-based nutrition and lifestyle medicine.",
  url: `${site}/`, image: [abs()],
  startDate: at("feb21", "17:00"), endDate: at("mar14", "19:00"),
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode", isAccessibleForFree: true,
  location: { "@id": "#venue" }, organizer,
  subEvent: IDS.map((id, i) => ({
    "@type": "Event",
    name: `${noDash(ev[id].talk)} with ${noDash(ev[id].shortName)} | Live Well South Bay`,
    description: noDash(ev[id].searchSummary),
    startDate: at(id, "17:00"), endDate: at(id, "19:00"),
    eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    isAccessibleForFree: true, image: [abs(ev[id].photo)],
    location: i === 0 ? venue : { "@id": "#venue" },
    performer: [ev[id].name, ...(ev[id].guests || []), ev[id].chef.name].filter((n, k, all) => n && all.indexOf(n) === k).map(name => ({ "@type": "Person", name: noDash(name) })),
    organizer,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD", availability: "https://schema.org/InStock", url: `${site}/#register`, validFrom: "2026-12-01T00:00:00-08:00" }
  }))
};
const json = v => JSON.stringify(v, null, 2).replace(/</g, "\\u003c");

const donationUrl = /^https?:\/\//i.test(String(data.settings.donationUrl).trim()) ? data.settings.donationUrl.trim() : "";
const blocks = {
  schema: json(schema), headline, registerList, featuredPhoto, featuredChefPhoto, lineup, doctorCards, chefCards, schedule, books, benefitList, story, alumni, faq,
  // "Change your nights" appears once MANAGE_SECRET is set in Vercel (see README)
  manageHidden: process.env.MANAGE_SECRET ? "" : " hidden",
  donateHidden: donationUrl ? "" : " hidden",
  thanksHidden: donationUrl ? " hidden" : "",
  donationUrlJson: json(donationUrl),
  eveningsJson: json(IDS.map(id => ({ id, date: `Sun, ${DATES[id].short}`, title: esc(ev[id].shortName) })))
};
const get = key => key.split(".").reduce((o, k) => {
  if (o == null || !(k in o)) throw new Error(`content/site.json is missing "${key}"`);
  return o[k];
}, data);

const fill = html => html.replace(/\{\{\{(\w+)\}\}\}|\{\{(img:)?([\w.]+)\}\}/g, (_, block, isImg, key) => {
  if (block) { if (!(block in blocks)) throw new Error(`Unknown block ${block}`); return blocks[block]; }
  if (isImg) return img(get(key));
  if (key === "settings.siteUrl") return esc(site);
  return rich(get(key));
});

const dist = path.join(root, "dist");
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist);
fs.writeFileSync(path.join(dist, "index.html"), fill(template));
fs.writeFileSync(path.join(dist, "manage.html"), fill(fs.readFileSync(path.join(root, "src/manage.html"), "utf8")));
fs.cpSync(path.join(root, "assets"), path.join(dist, "assets"), { recursive: true });
console.log("Built dist/index.html and dist/manage.html");
