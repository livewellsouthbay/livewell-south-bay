# Live Well South Bay: Project Instructions

This file is the single source of truth for the Live Well South Bay website and flyer. It's written for two readers:

- **Teammates** who will edit the site.
- **A new Claude chat** that needs to pick up the project with no memory of earlier conversations.

---

## Start here

**Website:** https://www.livewellsouthbay.com
**Code:** https://github.com/livewellsouthbay/livewell-south-bay (the GitHub copy is always the current one)

### Small changes: words and photos (no Claude, no GitHub needed)

1. Open your Pages CMS email invite, or go to https://app.pagescms.org and sign in with the invited email.
2. Click **Website content**.
3. Change the words. To swap a photo, click the trash icon on it, then add the new one (JPG, PNG or WEBP, not HEIC).
4. Click **Save**. Wait about 2 minutes, then refresh the website.

### Bigger changes: ask Claude

You need a paid Claude plan (Pro or higher) and a GitHub account that has accepted the project invite.

1. Go to https://claude.ai/code and sign in.
2. Connect your GitHub account when asked.
3. Choose the repository **livewellsouthbay/livewell-south-bay**.
4. Attach this file and send:

```
I'm on the Live Well South Bay team and I'm not technical.
Read PROJECT-INSTRUCTIONS.md in the repo and walk me through this
one step at a time. My change: [describe it here]
```

5. Claude shows you what will change. When you're happy, say "publish it."
6. Wait about 2 minutes, then refresh the website.

If the repository doesn't show up, or a change never appears, contact Thy-An.

---

## The project

Live Well South Bay is a free plant-based lifestyle speaker series (formerly the South Bay Plant Based Health Conference and Cooking School), hosted by South Bay Adventist Church.

- **Dates:** Sundays, February 21 and 28, March 7 and 14, 2027
- **Time:** Doors open 4:15 p.m. Program runs 5 to 7 p.m.
- **Place:** South Bay Adventist Church, 401 S. Prospect Ave., Redondo Beach, CA 90277
- **Registration:** Free. One registration covers all four evenings. Each person checks the evenings they'll attend.
- **Source doc:** Google Doc titled "Live Well SB." It has tabs for Website, Brand Identity, Flyer, Speaker Info, Chefs, Alumni and Other Speakers.

| Date | Speaker | Talk | Cooking demo |
|---|---|---|---|
| Feb. 21 | Brenda Davis, RD | Thrive at 50 and Beyond | Eydie Desser |
| Feb. 28 | Michael Greger, MD, FACLM (headliner) | How Not to Hurt | Chef AJ |
| Mar. 7 | Angie Sadeghi, MD | Your Gut Microbiome | Ayesha Sherzai, MD |
| Mar. 14 | Brooke Goldner, MD, with Thomas "Tad" Tadlock, MS, and Solomon Tadlock | Hyper-Nourish and Move With Intention | Brooke Goldner, MD |

**Alumni speakers:** Ayesha Sherzai, MD; Hans Diehl, DrHSc, MPH, FACN; Alan Goldhamer, DC; Doug Lisle, PhD; Nathan Gershfeld, DC; Columbus Batiste, MD; James Loomis Jr., MD, MBA, FACLM; Matt Lederman, MD; Chef Ramses Bravo.

**Domain:** livewellsouthbay.com, registered and managed at Tierra.net (DNS), connected to Vercel. The site runs at www. **Official email:** info@livewellsouthbay.com. **Account sign-ups:** southbaylivewell@gmail.com.

**Not decided yet:** donation link. Open questions live in `docs/Questions-and-Todos.md`.

---

## Page order (website)

1. Top bar:
   - Logo (large)
   - Menu: Speakers, Chefs, Schedule, Location, Alumni, FAQ
   - Orange "Register free" button
2. Title "A Plant-Based Lifestyle Speaker Series," with dates, location and a "Save your free seat" button. Under the title, a banner of separate portraits in date order: each evening's speaker, plus Chef AJ. Don't blend them into one group photo.
3. Featured box, styled like the flyer: Dr. Greger (Feb. 28), with his book cover as a small inset, and Chef AJ (Feb. 21) beside him (below him on phones). They stand out by coming first, with an outline and orange dates. All speaker photos are the same size, so no one feels like an afterthought.
4. Our expert speakers (each in a card with a reserve button): Brenda Davis, Angie Sadeghi, Brooke Goldner.
5. Chefs: four round photos.
6. The four evenings (schedule).
7. Bring a book to get signed (book shelf with buy links).
8. Register (form, then the donation step).
9. Can food help you feel better? (benefits list).
10. Our Story.
11. Location and parking.
12. Alumni speakers.
13. FAQ.
14. Footer.

---

## Rules (apply to every change)

### Content

- Dr. Greger is the headliner: first after the title. All speaker photos are the same size. Then the other doctors, then chefs.
- "A Plant-Based Lifestyle Speaker Series" is the main headline and the biggest text at the top of both the site and the flyer.
- Registration is free. Donation asks stay gentle, with a suggested $10 per evening and an equal "No thank you" choice.
- Every person registers individually, with their own name and email. The form blocks duplicate emails.
- The series has no religious content. Say so when the church is mentioned as host.
- No em dashes anywhere. Use commas, periods or "to" instead.
- Yellow-highlighted text on the site is placeholder copy. Lorem ipsum stays until real bios arrive.

### Design

- **Light only.** White page, soft mist green and pale cream panels. No dark mode and no dark sections. (The preview viewer can force a dark theme, so the code deliberately has no dark-mode styles. Don't add any.)
- **Colors:**
  - Logo green `#284A37`: headings
  - Webster green `#64806C`: accents
  - Leaf `#A8C28E`: small accents and outlines
  - Mist `#E3ECE6` and `#F3F7F4`: panels
  - Cream `#FBF6EC`: books and alumni panels
  - Body text `#3E5648`
  - Dragon Fire orange `#FB582F`: Register and donate buttons only, with dark text on the button
  - Brand orange `#E8643F`: the two large dates in the featured box only
- **Fonts:** Montserrat for headings and buttons, Inter for body text.
- **Shapes:**
  - Doctor photos use the leaf crop (two rounded corners).
  - Chef and alumni photos are circles.
  - Food photos use leaf-shaped frames.
- **Logo:** use the PNGs as-is. Never stretch, recolor or redraw them.
- **No decorative badges** that look like buttons. The team asked to remove the round "Free" badge.
- **Food photos:** only these five, which the team chose:
  - sweet potato bowl
  - overhead bowls
  - veggie bowl with fork
  - rainbow bowl
  - mushrooms and tomatoes

  Don't use stock food photos from earlier drafts. The team dislikes knife-and-fork table shots and anything that looks like cereal.

---

## Files in the repository

```
livewell-south-bay/
  content/site.json          Editable text, photo choices, email wording and settings
  src/template.html          Page layout and styles
  tools/build.mjs            Builds dist/ from the two files above (Vercel runs it on every save)
  .pages.yml                 Defines the fields in the form editor (Pages CMS)
  assets/img/                Every image the site uses
  api/register.js            Vercel function: saves registrations, sends confirmation emails with Resend
  api/manage.js              Vercel function: lets a registrant change their nights or cancel
  src/manage.html            The "Change your nights" page
  tools/google-sheet-script.gs   Code that runs inside the sign-up Google Sheet
  vercel.json, package.json  Tell Vercel how to build and run
  README.md                  Technical setup (Vercel, Resend, Google Sheet, Brevo, editor)
  PROJECT-INSTRUCTIONS.md    This file
  docs/Questions-and-Todos.md   Open questions, placeholders, missing photos
  tools/build-preview.py     Makes livewell-site-preview.html for previews
  flyer-source/              Flyer design files and build scripts
```

### Images and where they appear

| File | Where it's used |
|---|---|
| `michael-greger.jpg` | Dr. Greger feature and flyer. Background tinted soft green on purpose. |
| `book-how-not-to-hurt.jpg` | Inset on Dr. Greger's portrait, and the book shelf |
| `brenda-davis.jpg`, `brooke-goldner.jpg` | Doctor cards and flyer |
| `chef-aj.jpg`, `eydie-desser.jpg`, `ayesha-sherzai.jpg`, `brooke-goldner-smoothie.jpg` | Chef photos (Ayesha's is also used in Alumni) |
| `book-plant-powered-seniors.jpg`, `book-better-brain-with-age.jpg`, `book-goodbye-lupus-hello-delicious.jpg` | Book shelf |
| `food-bowls-overhead.jpg` | "Can food help you feel better?" section, and the social share image |
| `food-rainbow-bowl.jpg` | Our Story |
| `food-mushrooms-tomatoes.jpg` | Location |
| `food-bowl-sweet-potato.jpg` | Flyer (beside Dr. Greger) |
| `food-veggie-bowl-fork.jpg` | Not currently used. Kept in case the team wants it back. |
| `alumni-*.jpg` (plus `ayesha-sherzai.jpg`) | Alumni speakers section |
| `horizontal-logo.png` | Top bar and flyer |
| `horizontal-with-tagline.png` | Footer |
| `favicon-32.png`, `favicon-512.png` | Browser tab icon |

Missing photos are tracked in the to-do doc: Dr. Sadeghi and the Tadlocks.

---

## What the form editor covers

Top of page, sign-up section text, speaker and chef names, talk titles, bios and photos, books, section headings, benefits, our story, parking, accessibility, questions, alumni, the confirmation email wording, the contact email, the donation link and the website address.

- To highlight text as a placeholder, wrap it in [square brackets]. For a link, type [words](https://address).
- If a save breaks the build, the live site keeps the last good version.
- Photos: 1,200 to 2,000 pixels on the long side, under 500 KB, face centered.

**Needs Claude:** event dates and times, venue address, menu and footer, page layout, new sections and the flyer. The flyer does not update from the editor.

**Dates** live in `tools/build.mjs`, `api/register.js`, `src/template.html`, `content/site.json` and `flyer-source/build.py`. Change them together.

## Services

| What | Where |
|---|---|
| Hosting (publishes every save on `main`) | Vercel |
| Domain and DNS | Tierra.net |
| Confirmation emails, from info@livewellsouthbay.com | Resend |
| Signups | Google Sheet, through an Apps Script web app |
| Form editor | Pages CMS |
| Email marketing, later | Brevo |

Passwords and keys stay in each service. Never put them in this repository or in a chat.

---

## How Claude should work on this project

These notes are for a new Claude chat.

1. **Read first.** Read this file and `docs/Questions-and-Todos.md` before editing.
2. **Edit the source.** Text and photo changes go in `content/site.json`. Layout goes in `src/template.html` and `tools/build.mjs`. Never edit `dist/`. A new editable field needs both `content/site.json` and `.pages.yml`. Never hand-edit `livewell-site-preview.html`, since it's generated.
3. **Keep these in sync** when dates change: `tools/build.mjs`, `api/register.js`, `src/template.html`, `flyer-source/build.py`.
4. **Explain simply.** Teammates may not be technical. Give one step at a time, in plain words.
5. **Check before delivering:**
   - Desktop around 1280 x 800 and mobile around 390 x 844 both look right.
   - Dr. Greger is at least partly visible on the first screen at both sizes.
   - The page stays light even if the viewer forces dark mode.
   - The registration form still works: add a guest, block a duplicate email, show the donation step (only when a donation link is set).
   - No em dashes.
6. **Flyer.**
   - Edit `flyer-source/flyer.html` (styles) and `flyer-source/build.py` (content).
   - Run `python3 build.py && python3 render.py` inside `flyer-source/`. This needs Playwright with Chromium, plus the Montserrat and Inter fonts.
   - Check that the page doesn't overflow and the bottom bar stays at the bottom.
   - The flyer prints at home, so keep white margins and no bleed.
7. **Publish.** Pull the latest `main` first, since teammates save through the editor. Describe the change (with a screenshot if it affects layout) and wait for the user to approve. Then get it onto `main`, which publishes it. If you can only push a branch, open a pull request and walk the user through clicking Merge. Afterward, confirm the Vercel deployment succeeded.
8. **Update the to-do doc.** Add new open questions or guesses to `docs/Questions-and-Todos.md` instead of asking the user mid-task, unless the question blocks the work.

---

## Change history (team decisions so far)

- Lighter look requested. Dark green footer removed, and the page is light only.
- Round "Free" badge removed from the site and flyer.
- Logo enlarged. "A Plant-Based Lifestyle Speaker Series" became the main headline.
- Dr. Greger moved to directly after the title. The "Can food help you feel better?" section moved above Our Story.
- Food photos replaced with the five the team chose.
- Title photo removed and title made about 10% smaller, so Dr. Greger shows on the first screen.
- Food inset beside Dr. Greger replaced with his book cover. His photo background tinted so the leaf shape stands out from the white page.
- Alumni section and menu item added (left of FAQ), with all nine photos.
- Shadow by Dr. Greger's neck removed from his photo.
- Form editor (Pages CMS) added. Confirmation emails moved to Resend, with Brevo kept for marketing. Donation step hidden until a link is set.
- Domain livewellsouthbay.com connected and Resend sending from info@. Top of page and sign-up text added to the editor.
