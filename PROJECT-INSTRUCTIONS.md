# Live Well South Bay: Project Instructions

This file is the single source of truth for the Live Well South Bay website and flyer. It's written for two readers:

- **Teammates** who will edit the site.
- **A new Claude chat** that needs to pick up the project with no memory of earlier conversations.

---

## Moving this project to a new chat (start here)

A new chat remembers nothing from earlier chats. Everything it needs is in the project zip and this file.

### Step 1. Gather the files

You need **`livewell-south-bay-site.zip`**, which is the whole project. It contains:

- the website
- the photos
- the registration code
- the flyer source
- this file
- the to-do list (in `docs/`)

If the site is already on GitHub, the GitHub version is the most current. Download it from GitHub with Code, then Download ZIP, and use that instead of an older zip.

### Step 2. Start the new chat

1. Open a new chat (inside a Claude Project if you use one).
2. Upload `livewell-south-bay-site.zip`.
3. Paste the message below as your first message, then add your request at the end.

```
I'm continuing work on the Live Well South Bay website and flyer.
The attached zip is the full project. Before doing anything:
1. Unzip it and read PROJECT-INSTRUCTIONS.md and docs/Questions-and-Todos.md.
2. Follow every rule in PROJECT-INSTRUCTIONS.md, especially the
   design rules and the "How Claude should work on this project" section.
3. When you're done, give me back an updated zip plus a preview I can open.

My request: [describe the change here]
```

### Step 3. Get the result back

Ask Claude for three things:

- the updated zip
- a preview link (Claude can publish `livewell-site-preview.html` as a private artifact)
- new flyer PDFs and PNGs, if the change affects the flyer

Then upload the changed files to GitHub, and Vercel updates the live site automatically.

### Optional: use a Claude Project so you don't have to re-upload

1. Create a Project called "Live Well South Bay."
2. Paste this whole file into the Project's instructions.
3. Add the zip to the Project's files.

Every chat in that Project then starts with the context already loaded. When the zip changes, replace the old copy in the Project files.

---

## The project

Live Well South Bay is a free plant-based lifestyle speaker series (formerly the South Bay Plant Based Health Conference and Cooking School), hosted by South Bay Adventist Church.

- **Dates:** Sundays, February 21 and 28, March 7 and 14, 2027
- **Time:** Doors open 4:30 p.m. Program runs 5 to 7 p.m.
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

**Domain (planned, not bought or connected yet):** livewellsouthbay.com. **Official email:** info@livewellsouthbay.com. **Account sign-ups:** southbaylivewell@gmail.com.

**Not decided yet:** donation link. Open questions live in `docs/Questions-and-Todos.md`.

---

## Page order (website)

1. Top bar:
   - Logo (large)
   - Menu: Speakers, Chefs, Schedule, Location, Alumni, FAQ
   - Orange "Register free" button
2. Title "A Plant-Based Lifestyle Speaker Series," with dates, location and a "Save your free seat" button. There's no photo here, so Dr. Greger is at least partly visible on the first screen on desktop and mobile.
3. Dr. Greger feature: leaf-shaped portrait on a soft green background, with his book cover as a small inset.
4. More expert speakers: Brenda Davis, Angie Sadeghi, Brooke Goldner.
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

- Dr. Greger is the headliner: first after the title and always the largest speaker. Then the other doctors, then chefs.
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

## Files in the zip

```
livewell-south-bay/
  content/site.json          Editable text, photo choices, email wording and settings
  src/template.html          Page layout and styles
  tools/build.mjs            Builds dist/ from the two files above (Vercel runs it on every save)
  .pages.yml                 Defines the fields in the form editor (Pages CMS)
  assets/img/                Every image the site uses
  api/register.js            Vercel function: saves registrations, sends confirmation emails with Resend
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

## How teammates make changes (no coding)

1. Go to app.pagescms.org and sign in with the email you were invited with. No GitHub account needed.
2. Open "Website content," change the text or upload a photo, and click Save.
3. Wait a minute or two, then refresh the live site.

You can edit speaker and chef names, talk titles, bios and photos, books, section headings, benefits, our story, parking, accessibility, questions, alumni, the confirmation email wording, the contact email and the donation link.

- To highlight text as a placeholder, wrap it in [square brackets]. For a link, type [words](https://address).
- If a save breaks the build, the live site keeps the last good version.
- Photos: JPG, 1,200 to 2,000 pixels on the long side, under 500 KB, face centered.

**Needs Claude (or a developer):** dates, times, address, the headline, page layout, new sections, and the flyer. The flyer does not update from the editor.

**Dates** live in `tools/build.mjs`, `api/register.js`, `src/template.html` and `flyer-source/build.py`. Change them together.

**When livewellsouthbay.com is live:** change "Website address" in the editor under Settings, verify the domain in Resend, then update the flyer address and QR code before printing.

---

## How Claude should work on this project

These notes are for a new Claude chat.

1. **Read first.** Read this file and `docs/Questions-and-Todos.md` before editing.
2. **Edit the source.** Text and photo changes go in `content/site.json`. Layout goes in `src/template.html` and `tools/build.mjs`. Never edit `dist/`. A new editable field needs both `content/site.json` and `.pages.yml`. Never hand-edit `livewell-site-preview.html`, since it's generated.
3. **Keep these in sync** when dates change: `tools/build.mjs`, `api/register.js`, `src/template.html`, `flyer-source/build.py`.
4. **Preview.** Run `python3 tools/build-preview.py` and publish `livewell-site-preview.html` as an artifact so the user can review it.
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
7. **Deliver.**
   - an updated zip
   - the preview link
   - updated flyer files if they changed
   - a short list of what changed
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
