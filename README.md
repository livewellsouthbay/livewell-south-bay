# Live Well South Bay website

A one-page site built from `content/site.json` and `src/template.html`, plus one Vercel function (`api/register.js`).

## Deploy (GitHub + Vercel)
1. Push this folder to a GitHub repo.
2. In Vercel, import the repo. `vercel.json` already sets the build.
3. Add the environment variables listed at the top of `api/register.js`, then redeploy.

Registration works only after the Google Sheet or Brevo is connected (so no signup is ever accepted without being saved).

## Form editor (Pages CMS)
1. Sign in at app.pagescms.org with the GitHub account that owns the repo, and install its GitHub app on this repo.
2. Open the repo, then invite teammates by email under Collaborators.

## Resend (confirmation emails)
1. Sign up at resend.com with southbaylivewell@gmail.com.
2. Add and verify livewellsouthbay.com (DNS records). Until then, real registrants get no email.
3. Create an API key and add it in Vercel as `RESEND_API_KEY`.
4. Set up forwarding or a mailbox for info@livewellsouthbay.com so replies arrive.
5. The free plan has a daily send limit. Past it, signups are still saved but no email goes out.

## Brevo (marketing, optional at launch)
1. Contact attributes: add booleans `LW_FEB21`, `LW_FEB28`, `LW_MAR07`, `LW_MAR14` and text `LW_REGISTERED_BY`.
2. Create a main registrants list, optional per-evening lists and a "Future events" list. Put the IDs and API key in Vercel.
3. Send marketing only to the "Future events" list, which holds people who opted in.
4. Reminders: one automation per evening list. The confirmation email promises them, so set these up or remove that note in the editor.

## Google Sheet (head counts)
In a Google Sheet: Extensions > Apps Script, paste the code below, Deploy > New deployment > Web app (access: Anyone), and set the URL as `SHEET_WEBHOOK_URL`.

```js
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  d.people.forEach(p => sh.appendRow([d.at, p.firstName, p.lastName, p.email, p.evenings.join(", "), d.registeredBy, d.optIn]));
  return ContentService.createTextOutput("ok");
}
```

## Preview and flyer tools
- `python3 tools/build-preview.py` makes a single-file preview (`livewell-site-preview.html`).
- `cd flyer-source && python3 build.py && python3 render.py` rebuilds the flyer PDFs and PNGs into `flyer-source/out/`.
