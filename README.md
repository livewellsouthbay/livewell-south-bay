# Live Well South Bay website

A one-page site built from `content/site.json` and `src/template.html`, plus two Vercel functions (`api/register.js` and `api/manage.js`).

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

## Google Sheet (sign-ups, head counts and changes)
The script is in `tools/google-sheet-script.gs`. It saves sign-ups to the first tab, lets people change their own nights, and adds a "Head count" tab.

1. In the Google Sheet, open Extensions > Apps Script. Keep a copy of the old code, then replace it with the file above and save.
2. Choose `setUp` in the function menu and click Run (approve access if asked). It adds the "Head count" tab and prints a private key in the log.
3. First time: Deploy > New deployment > Web app (execute as: Me, access: Anyone), and set the URL as `SHEET_WEBHOOK_URL` in Vercel. Already deployed: Deploy > Manage deployments > pencil > Version: New version > Deploy, which keeps the same URL.
4. In Vercel, add the key as `MANAGE_SECRET`, then redeploy. This turns on the change link in confirmation emails and the "Change my registration" button on the site.

Until step 4 is done, registration works as before and the change links stay hidden. Do step 3 before step 4. Changing `MANAGE_SECRET` later stops links in emails already sent; people can request a new one at `/manage.html`.

Group emails: everyone can get the same link, `livewellsouthbay.com/manage.html`. The page asks for their email and sends them their own private link, so no mail merge is needed.

How rows work: one row per person (same email and first name). Signing up again with different nights changes nothing: the person is emailed their saved nights and a link to confirm or change them. A change replaces the nights, a cancellation empties them, and the last column says when. Rows are never deleted.

## Preview and flyer tools
- `npm test` checks sign-ups, changes and cancellations against a pretend sheet and email service.
- `python3 tools/build-preview.py` makes a single-file preview (`livewell-site-preview.html`).
- `cd flyer-source && python3 build.py && python3 render.py` rebuilds the flyer PDFs and PNGs into `flyer-source/out/`.
