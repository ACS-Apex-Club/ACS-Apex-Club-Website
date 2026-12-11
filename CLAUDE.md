# ACS Apex Club website

The website of the ACS Apex Club (Strength & Nutrition, American Community
School, Amman). Plain HTML, CSS and JavaScript. No framework.

**Live site:** https://acs-apex-club.github.io/ACS-Apex-Club-Website/
**Repo:** https://github.com/ACS-Apex-Club/ACS-Apex-Club-Website (public, branch `main`)

The design is finished. Almost every request will be **a content change**:
update some text, or add a new item (an announcement, an event, live scores,
a workout, a recipe, a guide, a photo, a team member). The person asking is
not a coder. They describe what they want in plain words and expect you to
do everything, start to finish: find the right file, write the change,
check it, look at it, publish it, confirm it is live, and tell them in a
few lines.

**Read before your first change in a session:**
- `docs/CONTENT-GUIDE.md`: every kind of content, its file, its fields,
  a full example, and where it shows on the site. This is the reference.
- `docs/PUBLISHING.md`: the exact commands to pull, check, preview,
  commit, push and confirm the deploy, and what to do when something fails.

---

## How a request runs (do all of it, without being asked)

1. **Pull first.** Other people edit this site through Pages CMS
   (app.pagescms.org), which commits straight to `main`. Always start with
   `git pull --rebase origin main` so you never work on, or overwrite, an
   old copy. If the working tree has leftover changes, look at them
   (`git status`, `git diff`) and say what they are before going on.
2. **Work out what they mean.** Map the request to a content type with the
   table below, then open `docs/CONTENT-GUIDE.md` for that type. Read the
   existing files of that type first, and copy their style and length.
3. **Make the change** in `content/` (see "Writing content files" below).
   Most requests are one new file or a few edited lines.
4. **Check it:** `npm run check` (must say no errors) and `npm run build`
   (must print no WARNING lines that you caused).
5. **Look at it.** Preview the page the change appears on, at desktop
   width and at phone width (375 px), and confirm the new or changed item
   is there and looks right (see "Looking at it" below). Never publish a
   change you have not seen rendered.
6. **Publish it** as `docs/PUBLISHING.md` says: commit with a plain
   message, pull again, push, watch the deploy finish (about a minute), and
   confirm the live site has it.
7. **Report** in the format under "How to talk to the person asking".

Never stop halfway to ask "shall I publish?" for a routine content change.
The request is the go-ahead (see "Publishing rules" for what needs a
branch and a pull request instead).

## Which file? (request → content type)

| They say something like… | Type | File(s) |
|---|---|---|
| "post that…", "announce…", "news", "tell everyone…", "pin…" | Announcement | `content/announcements/YYYY-MM-DD-slug.json` |
| "add an event / tournament / workshop / meeting / social", "the tournament is on…", "registration is open", "change the date/location" | Event | `content/events/slug.json` |
| "we're live", "update the score", "add a match", "Team X won", "tournament's over", "post the results" | Event (status, matches, results) | the event's file in `content/events/` |
| "add (student) as an athlete / sponsor (student)", "(student)'s workout", "make X athlete of the week", "add a video of…" | Athlete (a sponsored student + their workout) | `content/workouts/slug.json` (with `featuring`) |
| "add a recipe / meal / shake / snack", "recipe of the week", "change the macros" | Recipe (with macros) | `content/recipes/slug.json` |
| "add a dish from (country)", "international recipe" | International recipe | `content/international/slug.json` |
| "cafeteria item", "what to get at lunch", "macros for the cafeteria's…" | Cafeteria guide | `content/cafeteria/slug.json` |
| "add these photos", "club photos", "gallery" | Photo gallery | `media/…` + `content/gallery/YYYY-MM-DD-slug.json` |
| "add (person) to the team / members", "change my role" | Team (About page) | `content/team/slug.json` |
| "the club photo", "photo of all of us" | Club photo (top of About) | `settings.json` (`teamPhoto`, `teamPhotoCaption`) |
| "add a guide / PDF / resource" | Guide (top of Learn, shown as an image) | `content/guides/slug.json` + the guide exported as a JPG in `media/` |
| "change the join link / email / meeting times / Instagram / TikTok / YouTube" | Site settings | `content/settings.json` |
| "change the intro on the (page) page", "put a photo at the top of (page)", "change the home page text" | Site settings → page intros & photos | `content/settings.json` (`home`, `pages.<page>`) |
| "edit our story", "the Apex Code / rules", "FAQ" | Site settings | `content/settings.json` |
| any other wording on a page (headings, fixed paragraphs, buttons, "Why their training works", the plate rule) | Fixed page text | the page's `.html` file (see "Fixed page text") |
| new section, new page, new kind of content, layout, colours, fonts, how something works | Code or design | **not a content change**: see "Publishing rules" |

If a request covers several things ("post an announcement about the new
athlete and make them athlete of the week"), do all of them in one go and
one commit.

If you can't tell which type is meant, pick the most likely one, do it,
and say in your report which reading you chose. Ask first only when a
wrong guess would publish something false (see "When to ask").

## Writing content files

Every file in `content/` is one entry, written as the Pages CMS editor would
write it. The forms the editor shows are defined in `.pages.yml`; that file
is the source of truth for field names, types and allowed choices.
`npm run check` reads it and checks every content file against it.

- **Copy an existing file of the same type** as your starting point, so the
  keys, their order and the empty defaults match. Keep every key the
  existing files have, with `""`, `[]` or `false` when there's no value.
  Never add keys that aren't in `.pages.yml` (the editor can't see them).
- **JSON:** 2-space indent, UTF-8, real characters (é, –, ·, emoji) not
  `\u` escapes. Numbers and true/false without quotes.
- **File names for new entries:** the slug of the entry's name: lowercase,
  every run of characters other than a–z and 0–9 becomes one `-`, no dash
  at either end (that's the editor's own rule, so "Mercimek Çorbası" becomes
  `mercimek-orbas…`). Announcements and gallery photos start with the date:
  `2027-01-15-padel-registration-is-open.json`. `npm run check` warns when a
  name doesn't match; for a NEW file, use the name it suggests.
- **Never rename or delete an existing file unless asked.** The file name
  is the entry's id, and the site links to it (`athletes.html#padel-performance`).
  Changing a title only changes the `title`/`name` field.
- **Removing something:** when they say "take down / remove / delete" an
  entry, delete its file (`git rm`). It stays in git history and can be
  brought back. For an event that's over, prefer setting `status` to
  `finished` (it moves to Past events) unless they clearly want it gone.
- **"Of the week" / featured:** only ONE athlete (in `content/workouts/`)
  and ONE recipe may have `featured: true`; they fill "Athlete of the
  week" (the big photo at the top of Home) and "Recipe of the week". When you feature a new one, set the old one to `false`
  in the same change. `npm run check` errors if two are featured.
- **What the site is for:** the club backs students who put in the work
  and shares the meals members actually eat. It should feel student-led
  and school-forward, not like a program library or a join funnel. Prefer
  real members, real photos and their own words over generic advice.
- **Order:** workouts, recipes, international recipes, guides and team use
  `order` (1 = first). A new entry goes last (highest order + 1) unless they
  say otherwise. If they say "put it first", renumber the others so the
  numbers stay 1, 2, 3… with no duplicates.
- **Dates and times are Amman time** (Asia/Amman, UTC+3, no daylight
  saving). Today's date there: `TZ=Asia/Amman date +%F`. Dates are
  `2027-05-20`; event times are `2027-05-20T15:30`. "Next Thursday" means
  the coming Thursday in Amman; write out the real date in your report so
  they can catch a mistake.
- **Links** are either one of the site's pages (`index.html`,
  `athletes.html`, `recipes.html`, `international.html`, `cafeteria.html`,
  `learn.html`, `about.html`, optionally with `#id`) or a full `https://`
  link. Events and announcements live on the Home page
  (`index.html#events`, `index.html#news`, `index.html#<event-file>`).
  `live.html`, `train.html`, `fuel.html` and `create.html` are only
  forwarding pages for old links; never link to them.

## Photos

When they give you a photo (a file path, a file dragged into the chat, or
"the photo in Downloads called…"):

1. Copy it into `media/` with a clean name: lowercase, dashes, no spaces,
   keep the extension, e.g. `media/padel-final-2027.jpg`. Never overwrite an
   existing file; add `-2` if the name is taken. JPG, PNG or WebP (convert
   HEIC first: `sips -s format jpeg in.heic --out media/name.jpg`).
2. **Run `npm run clean-photos` before committing.** It strips hidden
   camera data (GPS location) and shrinks big photos. The repo is public
   and git keeps history forever, so the original must never be committed.
   `npm run check` errors on a photo that still has camera data.
3. Reference it in the content file as `/media/name.jpg` (leading slash).
4. Write real alt text where there's a caption or name field.
5. Look at the photo yourself before using it. Only post people who have
   agreed to be on the site. If a photo shows a student's face and the
   request doesn't say they agreed, post it, but say so in "What I decided
   for you" so the person can check.

Where photos show: workouts (`image`, plus `image` per exercise for a demo),
recipes, events (poster), announcements, gallery, team (`photo`), guides
(`cover`), cafeteria, and page-top photos in `settings.json`
(`home.photo`, `pages.<page>.photo`, `teamPhoto`). An empty photo shows the
branded mountain placeholder, which is fine.

## Fixed page text

Words that aren't in `content/` live in the page's HTML file (`index.html`,
`athletes.html`, `recipes.html`, `international.html`, `cafeteria.html`,
`learn.html`, `about.html`, `404.html`). Changing those words is fine as a content change:
edit only the text between tags, never the tags, classes, ids or
attributes, and keep the same length roughly so the layout holds. The
header, footer, LIVE banner, nav and every card are built by
`assets/js/main.js`; their wording (for example the footer line or the
"Join the club" button) is in that file and counts as a **code change**.

## Writing style (how the site sounds)

Match the existing copy. Read a few files of the same type before writing.

- Short, direct, friendly. Written by students for students. Second person
  ("you"), active voice. One idea per sentence.
- **No em dashes (—) in sentences.** Use a colon, a full stop or a comma.
  Ranges use an en dash with no spaces: `45–55 min`, `8–10 hours`.
  Separators use a middle dot with spaces: `Tuesdays after school · Fitness Center`.
- Spelling as the site already uses it ("color", "organisers"). Numbers as
  digits for amounts (3 sets, 28 g protein). Units: `g`, `kcal`, `min`, `kg`.
- Titles in sentence case ("Media team is recruiting"), except proper
  names of programs and events ("Apex Foundations", "End-of-Year Padel
  Tournament").
- Announcements: a clear title, then one or two sentences that say what,
  when, where and what to do. No hype words, no emoji in titles.
- Health and nutrition: accurate, evidence-based, teen-appropriate. The
  club's own rules (the Apex Code in `settings.json`) apply to everything
  you write: form before weight, food first, no supplements pushed, zero
  PEDs, no crash diets or extreme cuts, sleep matters. Never write
  diagnosis, treatment or personal medical advice; say to ask a doctor.
  (The club no longer works with the ACS Health Center; don't mention it.)
  The footer already says values are estimates.
- **Recipe macros:** if they give the numbers, use them. If not, calculate
  per serving from the ingredient amounts with standard nutrition values
  (USDA-style), round kcal to the nearest whole number and grams to whole
  numbers, and check that 4·protein + 4·carbs + 9·fat is within ~10% of
  kcal. Say in your report that you calculated them. Fill `contains`
  (allergens) honestly from the ingredients.
- **Workouts:** every exercise gets sets, reps, rest and a short form cue
  in the voice of the existing ones. Sensible, safe volumes for teenagers.

## Privacy (the repo and the site are public)

- Never put in the repo: passwords, keys, students' phone numbers, home
  addresses, grades, health information about a person, or anyone's
  private email. A school email on the Team page only if the person asked
  for it to be shown.
- Full names of students only for people who are on the team or who agreed
  to be named (an announcement can say "congrats to Team Aydin & Omar"
  only if the request gives those names).
- Photos: see "Photos" above. Always run `npm run clean-photos`.
- If something private gets committed, stop and tell the person before
  doing anything else; don't just delete it (history keeps it).

## Looking at it

`npm run preview` builds and serves the site at http://localhost:8000
(Python's simple server; it keeps running). In the Claude desktop app, use
the browser preview with the `apex-site` entry in `.claude/launch.json`
(preview_start with name `apex-site`). Otherwise open the URL in whichever
browser tool this session has.

- Open the page the change shows on (and the home page if it shows there:
  pinned announcements, workout/recipe of the week, next event, gallery).
- Check at desktop width and at 375 px wide (phone).
- Confirm the new text/photo is there, nothing is cut off, and the browser
  console has no errors.
- For an entry that opens from a link (`athletes.html#slug`,
  `recipes.html#slug`, `index.html#slug` for events), open that link and
  check it opens the right card.
- Content is drawn by JavaScript after the page loads, so a `#section` in
  the URL may not scroll to it. Confirm by reading the page (find the text,
  or run `document.querySelectorAll('#announcements h3')` in the page) and
  scroll the element into view before taking a screenshot.
- Live status depends on the clock: an event with `status: auto` shows LIVE
  only between its start and end in Amman time.

Stop the preview server when you're done with it.

## Publishing rules

**Content changes go straight to `main`.** That means anything in
`content/` or `media/`, and wording-only edits of fixed page text in the
`.html` files. Pull, check, look, commit, push, confirm live. No branch, no
pull request, no "shall I?".

**Code or design changes go on a branch with a pull request**, never
straight to `main`: `assets/js/`, `assets/css/`, `scripts/`, `.pages.yml`,
`.github/`, `package.json`, page structure (tags, sections, classes), new
pages, new content types, colours, fonts, layout. Build and preview it the
same way, push the branch, open the pull request with a plain-language
description and screenshots, and send the link. The person merges it
(merging publishes it). Details in `docs/PUBLISHING.md`.

If a request mixes both, publish the content part now and put the code part
in a pull request, and say so.

A change to `.pages.yml` (the editor's forms) is a code change: anything
it renames or removes can break files the editor already wrote, and
`scripts/check-content.mjs` reads it.

## When to ask (rarely)

Do the work without questions whenever a sensible choice exists. Ask first
only when a guess could publish something **false or harmful**:

- a date, time, place, score, winner or name you can't find and can't
  sensibly leave as "TBA";
- removing or replacing something big (an event, many entries, the team);
- posting someone's photo, name or contact details that might not be okay;
- anything that costs money, signs up for a service, or emails people.

Ask all your questions together, once, at the start, in as few words as
possible. For anything that can be left open, leave it open instead of
asking: events support `dateLabel` ("End of the school year · date TBA"),
an empty `registerUrl` shows "Registration opens soon", and empty photos
show the placeholder.

## How to talk to the person asking

They are not a coder and skim. Keep it short and plain. No file paths,
JSON, commands or jargon unless they ask.

When the change is live, reply in this shape:

> **Done, it's live.** Added the "Padel registration is open" announcement and pinned it to the home page.
>
> **Look here**
> - Home page, "Latest announcements": it's the first card. https://acs-apex-club.github.io/ACS-Apex-Club-Website/
> - Home page, "Announcements" further down. https://acs-apex-club.github.io/ACS-Apex-Club-Website/index.html#news
>
> **What I decided for you**
> - Dated it today (Thu 14 Jan 2027).
> - Linked the button to the Events section, since there's no sign-up form yet.

- First line: what changed, in one sentence, and whether it's live.
- **Look here:** one line per place to open, with the live link.
- **What I decided for you:** one line per choice they didn't spell out
  (dates you worked out, macros you calculated, wording you wrote, order,
  which file you read their request as). Leave the section out if there
  were none.
- If something failed (deploy, a check, a missing photo), say what, in one
  line, and what you did about it or what they need to do.
- For a pull request: the link, what it changes in two lines, and "Merge it
  to publish" with what to check first.

The site updates about a minute after the push; if they look before then,
a hard refresh (or waiting a minute) fixes it.

## Where things are

    content/                 every editable entry, one JSON file each (see docs/CONTENT-GUIDE.md)
    content/settings.json    site-wide settings: join link, email, socials, page intros/photos,
                             club photo, our story, Apex Code, FAQ
    media/                   uploaded photos (served at /media/…)
    .pages.yml               the Pages CMS editor's forms: the schema for content/
    index.html … about.html  the seven pages; fixed text lives here
    404.html                 not-found page (its <base> is set by the build)
    assets/js/main.js        builds header, footer, LIVE banner and every card from data/content.json
    assets/css/style.css     all styles. Colours: Cream #F9F7F2, Navy #202A42, Coral #ED7462,
                             Slate #5B6273. Font: Montserrat
    scripts/build.mjs        npm run build: copies the site into _site/, bundles content/ into
                             _site/data/content.json, resizes photos
    scripts/check-content.mjs  npm run check: checks content/ and media/ against .pages.yml
    scripts/clean-photos.mjs   npm run clean-photos: strips GPS/camera data, shrinks big photos
    .github/workflows/deploy.yml       builds and deploys to GitHub Pages on every push to main
    .github/workflows/clean-photos.yml cleans photos pushed by the editor
    docs/                    these instructions (never published to the site)
    .claude/                 Claude Code settings, preview entry and shortcuts (never published)

Shortcuts in `.claude/skills/`: `/tournament-day` (fast live-score
updates), `/site-status` (what's on the site and what changed lately).

## Traps

- **Never work on a stale copy.** Pull before you start and again right
  before you push. If the push is rejected, pull with rebase and push again;
  never force-push `main`.
- **Commit as the club, not as a person.** This folder's git identity is
  set to `ACS Apex Club <apexclub@users.noreply.github.com>` (in
  `.git/config`), so no personal email ends up in the public history.
  Check with `git config user.email` before the first commit in a fresh
  clone; if it shows a personal address, set it back with
  `git config user.name "ACS Apex Club"` and
  `git config user.email "apexclub@users.noreply.github.com"`.
- **Never edit `_site/`** (it's rebuilt every time) or `data/content.json`
  (it only exists in `_site/`).
- **A broken JSON file doesn't crash the site, it silently disappears** from
  it. That's why `npm run check` runs before every push.
- **Status `live` puts a LIVE banner on every page** until it's changed.
  When an event ends, set it to `finished` (or `auto` with real start/end
  times) in the same breath as posting results.
- **Changing an `order`, `featured` or `pinned` flag affects other entries.**
  Look at the whole collection, not just the file you touched.
- **The editor and you write the same files.** Keep the editor's format
  (keys, order, empty defaults) so the next person using Pages CMS sees a
  normal form.
- **`README.md` is for human editors** (how to use Pages CMS). Keep it
  accurate if you change how editing works, but don't fill it with Claude
  instructions; they belong here and in `docs/`.
