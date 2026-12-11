# Content guide

Every kind of content on the site: its folder, its fields, a full example
file, where it shows, and the usual requests. The authority for field
names, types and allowed choices is `.pages.yml` (the Pages CMS editor's
forms); `npm run check` enforces it. If this guide and `.pages.yml` ever
disagree, `.pages.yml` wins, and fix this guide.

Field types, as the editor stores them:

| Type in `.pages.yml` | In the JSON | Empty value |
|---|---|---|
| `string`, `text` | `"text"` (`text` may contain `\n`; a blank line `\n\n` = new paragraph where the site uses paragraphs) | `""` |
| `number` | `28` (no quotes) | leave as `""` only if the existing files do; otherwise a number |
| `boolean` | `true` / `false` | `false` |
| `date` | `"2027-05-20"`; with time `"2027-05-20T15:30"` (Amman time) | `""` |
| `image` | `"/media/name.jpg"` | `""` |
| `select` | one of the listed values exactly (case matters) | the field's default |
| `select` + `multiple` | `["High-protein", "Quick"]` | `[]` |
| `list: true` | `["one", "two"]` | `[]` |
| `object` + `list: true` | `[{ ... }, { ... }]` | `[]` |

The site's address for links below: `https://acs-apex-club.github.io/ACS-Apex-Club-Website/`
(call it SITE).

---

## Announcements: `content/announcements/`

File name: `YYYY-MM-DD-slug-of-title.json` (date = the announcement's date).

| Field | What it is |
|---|---|
| `title` (required) | Headline, sentence case, short. |
| `date` (required) | `YYYY-MM-DD`. Usually today in Amman. Newest shows first. |
| `text` | One or two sentences: what, when, where, what to do. |
| `image` | Optional photo, shown beside it (opens large on tap). |
| `link` | Optional "Read more →": a site page (`index.html#events`, `athletes.html#padel-performance`) or a full `https://` link (a Google Form, Instagram post). |
| `pinned` | `true` = shows on the **home page** ("Latest announcements", up to 3 pinned, newest first). If nothing is pinned, home shows the 3 newest. |

Shows on: Home → "Announcements": `SITE/index.html#news`. Pinned ones first, then newest; the first 4 show, older ones fold under "Older announcements".
Home → Latest announcements (pinned ones).

Order within the same day: entries with the same `date` keep file-name
(alphabetical) order, so "newest first" only works across days. If a new
announcement must sit on top and others share its date, say so in your
report rather than faking a date.

```json
{
  "title": "Padel registration is open",
  "date": "2027-01-14",
  "text": "Find a partner and sign up for the End-of-Year Padel Tournament. Spots are limited to 16 teams.",
  "link": "index.html#end-of-year-padel-tournament",
  "pinned": true,
  "image": ""
}
```

Usual requests:
- "Post/announce X" → new file, `pinned: false` unless they say it's
  important, "on the home page" or "pin it". Use your judgement: big news
  (registration open, event day, new program) → pin.
- "Unpin the old one" / home is getting crowded (more than 3 pinned) →
  unpin the oldest; say so.
- "Take down the announcement about X" → delete its file.

---

## Events & tournaments: `content/events/`

File name: `slug-of-title.json`. The file name is the event's link:
`SITE/index.html#<file-name-without-.json>` (events live on the Home page; there is no separate Live page any more).

| Field | What it is |
|---|---|
| `title` (required) | Event name. |
| `status` | `auto` (default: LIVE between `start` and `end`, else Upcoming/Finished by the clock), `upcoming`, `live` (forces LIVE + a banner on every page), `finished` (moves to Past events). |
| `type` | `Tournament`, `Challenge`, `Workshop`, `Meeting`, `Social`, `Other`. |
| `start`, `end` | `YYYY-MM-DDTHH:mm`, Amman time. Empty if not decided. With `auto` and no `end`, it counts as 4 hours long. A `start` in the future shows a live countdown. |
| `dateLabel` | Text shown when there's no `start`, e.g. `End of the school year · date TBA`. |
| `location` | e.g. `ACS Padel Courts`. |
| `image` | Poster or photo. |
| `summary` | One to three sentences. |
| `details` | Bullet points (list of short sentences). |
| `registerUrl` | Sign-up form link. Empty = "Registration opens soon" (while upcoming). |
| `volunteerUrl` | Volunteer form. Empty = uses the club's Join link. |
| `liveEmbedUrl` | Optional live bracket (a *published* Google Sheet link), shown only while LIVE. |
| `matches` | List of `{ round, time, court, teamA, teamB, score, status }`; match `status` is `upcoming`, `live` or `final`. Shown as a scores table. |
| `results` | Recap after the event ("Champions: …"). |

Shows on: Home. While live: a "Live now" section near the top. Upcoming:
the "Events" section, and the soonest one also in "This week" → "Next up".
Finished: "Past events" under Events. Every other page gets a LIVE banner
while an event is live.

```json
{
  "title": "End-of-Year Padel Tournament",
  "type": "Tournament",
  "status": "auto",
  "start": "2027-05-20T14:30",
  "end": "2027-05-20T18:00",
  "dateLabel": "",
  "location": "ACS Padel Courts",
  "image": "",
  "summary": "Teams of two battle it out on court to close the year.",
  "details": [
    "Padel is played in doubles, so find your partner early.",
    "Check in by 2:15 pm."
  ],
  "registerUrl": "https://forms.gle/…",
  "volunteerUrl": "",
  "liveEmbedUrl": "",
  "matches": [
    { "round": "Quarter-final 1", "time": "14:30", "court": "1", "teamA": "Aydin & Omar", "teamB": "Lina & Sara", "score": "6–4", "status": "final" },
    { "round": "Quarter-final 2", "time": "14:30", "court": "2", "teamA": "", "teamB": "", "score": "", "status": "upcoming" }
  ],
  "results": ""
}
```

Usual requests:
- "The tournament is on 20 May, 2:30 to 6" → set `start`/`end`, set
  `status` to `auto`, clear `dateLabel`.
- "Registration is open, here's the form" → `registerUrl`; often also an
  announcement.
- "We're live" → `status: "live"` (or check `auto` times cover now).
- Scores → see `/tournament-day` (`.claude/skills/tournament-day/`).
- "It's over, X won" → `results`, every match `final`, `status: "finished"`.
- "Cancelled" → ask whether to remove it or keep it with a note; if they
  don't answer, set `finished` and put "Cancelled." at the start of
  `summary`.

Score format: `6–4` (en dash), sets separated by commas: `6–4, 3–6, 10–8`.
Team names as given; empty team = shows "TBD".

---

## Athletes & workouts: `content/workouts/`

The club backs (sponsors) students who put in the work and shows **their**
training. One file = one athlete and the program they actually do. The
folder is still called `workouts` (the editor shows it as "Athletes &
workouts").

- `featuring` filled in → it's an **athlete**: a big card on the Athletes
  page (photo, name, their words, their program, video).
- `featuring` empty → a **club workout**: a small card under "Want
  somewhere to start?" at the bottom of the Athletes page. The club is not
  trying to hand out splits, so don't add new club workouts unless asked.

File name: `slug-of-name.json`. Link: `SITE/athletes.html#<file-name>` (opens it).

| Field | What it is |
|---|---|
| `name` (required) | The program's name, e.g. `Aydin's padel prep`. |
| `image` | The athlete's photo (them training). Portrait works best. |
| `featuring` | The athlete's name as they want it shown. **Only with their OK** (see CLAUDE.md → Privacy). |
| `sport` | One line about them: `Grade 10 · Padel & varsity football`. |
| `story` | In their words: why they train this way, 2–4 short sentences, first person. Blank line = new paragraph. Use their words when given; if you wrote or tidied it, say so in the report. |
| `video` | Optional link to a video of them training (YouTube, Instagram, TikTok): a "Watch … train" button. |
| `featured` | **Athlete of the week**: the big photo at the top of the Home page. Only ONE. Only meaningful on an athlete (with `featuring`). |
| `order` | Position on the Athletes page (1 = first; the athlete of the week always shows first). |
| `level` | `Beginner`, `Intermediate`, `Advanced`, `All levels`. |
| `equipment` | `Gym`, `Dumbbells`, `No equipment`. |
| `daysPerWeek` | e.g. `3 days / week`. |
| `duration` | e.g. `45–55 min`. |
| `focus` | One line, e.g. `Lateral speed, rotational power`. |
| `summary` | Two or three sentences about the program. |
| `warmup` | One or two sentences. |
| `progression` | How they progress it, one or two sentences. |
| `exercises` | List of `{ day, name, sets, reps, rest, cue, image, video }`. `day` groups them (`Day A`, `Day B`); leave `""` for one-day workouts. `sets`/`reps`/`rest` are text (`"3"`, `"8–10"`, `"8 / side"`, `"90s"`, `"—"` when there's no rest). `cue` = a short form tip. `image` = demo photo/GIF; `video` = a link (shows a "Demo" link). |

Every exercise object keeps all eight keys. Copy an existing file
(`padel-performance.json` for one day, `apex-foundations-full-body-a-b.json`
for A/B days) and change it.

Usual requests:
- "Add Aydin as a sponsored athlete, here's his photo and program" → new
  file with `featuring`, `sport`, `story`, `image`, exercises.
- "Make Aydin athlete of the week" → his `featured: true`, everyone
  else's `false`, in the same change. Do this when they say "this week's
  athlete is…"; the home page only stays fresh if someone updates it weekly.
- "Add a video of Lina's workout" → `video` on her file (or an exercise's
  `video` for a single move).

---

## Recipes (with macros): `content/recipes/`

File name: `slug-of-name.json`. Link: `SITE/recipes.html#<file-name>`.
Shows on: the Recipes page; the recipe of the week also on Home → "This week".

| Field | What it is |
|---|---|
| `name` (required) | Recipe name. |
| `featured` | Recipe of the week (Home → "This week" + a tag; shown first on Recipes). Only ONE. |
| `by` | Optional: first name of the member who made it ("Made by Lina"). Only with their OK. |
| `order` | Position on the Recipes page. |
| `image` | Photo. |
| `description` | Two sentences: what it is and why it's good. |
| `servings` | Number. |
| `time` | e.g. `15 min`, `5 min + overnight`. |
| `kcal`, `protein`, `carbs`, `fat` | Numbers **per serving** (protein/carbs/fat in grams). |
| `tags` | Any of: `High-protein`, `Vegetarian`, `Breakfast`, `Meal-prep`, `Quick`, `Budget`, `No-cook`, `Post-training`, `Pre-training`, `Snack`, `Dessert`. These are the filter buttons. A new tag needs a `.pages.yml` change (code change). |
| `contains` | Allergens, e.g. `["Dairy", "Gluten", "Egg"]`. Empty list shows "none of the common allergens (check labels)", so only leave it empty when that's true. |
| `ingredients` | List, each with an amount in grams/ml where it matters: `"150 g Greek yogurt (2%)"`. |
| `steps` | List, one step each, imperative ("Stir…"). |

Macros: see the rule in `CLAUDE.md` (calculate per serving if not given,
check 4P + 4C + 9F ≈ kcal, say you calculated them). `High-protein` only if
protein is at least ~25 g per serving.

---

## International recipes: `content/international/`

Short cards linking to a full recipe elsewhere, on their own page: `SITE/international.html`. File name `slug-of-name.json`; link `SITE/international.html#<file-name>`.

| Field | What it is |
|---|---|
| `name` (required) | Dish. |
| `country` | e.g. `Vietnam`. |
| `flag` | Flag emoji, e.g. `🇻🇳`. |
| `image` | Optional photo (replaces the big flag). |
| `order` | Position. |
| `url` | Link to a reputable full recipe (check the link works). |
| `pros` | "Why it's good", a few words: `Balanced, protein and herbs`. |
| `watch` | "Watch out for", a few words: `Refined noodles, sodium`. |

---

## Cafeteria guide: `content/cafeteria/`

Its own page, `SITE/cafeteria.html`, for the nutrition numbers of food at
school. **Hidden while empty:** the Cafeteria menu link only appears once
the first item exists (the page itself shows "Coming soon" until then).
When they send the school's nutrition information, add one file per item.
File name `slug-of-item.json`. No `order` field; items show in file-name
order (alphabetical).

```json
{
  "item": "Chicken shawarma wrap",
  "image": "",
  "kcal": 520,
  "protein": 32,
  "carbs": 48,
  "fat": 21,
  "tip": "Ask for extra salad and skip the fries to keep it balanced."
}
```

---

## Photo gallery: `content/gallery/`

Empty today (the gallery sections are hidden until the first photo).
One file per photo: `YYYY-MM-DD-slug-of-caption.json`. Shows on Home
("Life at Apex", newest 12) and About ("Club photos", all), newest first,
tap to enlarge. Both sections stay hidden until there's at least one photo.

```json
{
  "image": "/media/padel-final-2027.jpg",
  "caption": "Padel final, May 2027",
  "date": "2027-05-20"
}
```

"Add these 6 photos from the tournament" → 6 photos in `media/`, 6 gallery
files, captions written from what each photo shows (keep them short, no
names unless given).

---

## Team (About page): `content/team/`

File name `slug-of-name.json`.

| Field | What it is |
|---|---|
| `name` (required) | Full name as they want it shown. |
| `role` | e.g. `President`, `Head of Media`. |
| `detail` | e.g. `Grade 11`. |
| `photo` | Square-ish headshot. Without one, their initials show. |
| `email` | Optional and **public**. Only if they asked for it. |
| `order` | 1 = first. |

The club photo (everyone together) and its caption are in `settings.json`
(`teamPhoto`, `teamPhotoCaption`); it's the big photo at the top of About.
Until it's set, a "Our club photo is coming soon" placeholder shows.

---

## Guides (top of the Learn page): `content/guides/`

File name `slug-of-title.json`.

| Field | What it is |
|---|---|
| `title` (required) | Guide name. |
| `audience` | Tag, e.g. `Everyone`, `Athletes`. |
| `cover` | An image of the guide itself (export the PDF page as a JPG). Shown on Learn; tap to read it full size. |
| `description` | One or two sentences. |
| `link` | Google Drive / PDF / website link ("Open the PDF" button). For a Drive file, use the share link that anyone can view. |
| `order` | Position. |

**Watch out:** the Learn page heading above the guides is fixed text in
`learn.html` that says **"Two one-page guides"**. When you add or remove a
guide, update that heading in the same change (e.g. "Three one-page
guides", or "Guides" if they're no longer all one page).

---

## Site settings: `content/settings.json`

One file, not a folder. Edit only the keys asked about; leave the rest
exactly as they are.

| Key | What it controls |
|---|---|
| `joinUrl` | Every "Join the club" button and every QR code on the site. |
| `email` | Club contact email (footer, contact links). |
| `meetings` | Meeting times text, e.g. `Tuesdays after school · Fitness Center`. Empty = the "When we meet" line is hidden. |
| `instagram`, `tiktok`, `youtube` | Handles without `@`. Empty = hidden. Shown in the footer. |
| `home.intro`, `home.photo` | Home page intro text; a wide club photo shown just above "Join the club". |
| `pages.<athletes/recipes/international/cafeteria/learn/about>.intro` / `.photo` | Each page's intro text under its title, and an optional photo at the top right. |
| `teamPhoto`, `teamPhotoCaption` | Club photo (everyone together) at the top of About. |
| `aboutStory` | "Our story" on About; blank line (`\n\n`) between paragraphs. |
| `apexCode` | The six rules: list of `{ title, text }`. |
| `faq` | About page FAQ: list of `{ question, answer }`. |

Page intros: each page's HTML also has a fallback copy of its intro text
(the element with `data-intro`), shown only if the content fails to load.
When you change an intro in `settings.json`, update that fallback text in
the page's `.html` to match, so the two never disagree.

---

## Fixed page text (not in `content/`)

Where the remaining words live, for "change the text that says…" requests.
Search for the exact words first: `grep -rn "the words" *.html assets/js/main.js`.

| Page | File | Fixed sections |
|---|---|---|
| Home | `index.html` | Hero (title, buttons), section headings ("This week at Apex", "Announcements", "Events", "Life at Apex"), "Train with us" (join) |
| Athletes | `athletes.html` | "Why their training works" (the science cards), "Want somewhere to start?" |
| Recipes | `recipes.html` | The macro estimates note |
| International | `international.html` | Heading only |
| Cafeteria | `cafeteria.html` | Heading only (the page and its menu link appear once `content/cafeteria/` has an item) |
| Learn | `learn.html` | "Two one-page guides" (count!), "The simplest nutrition rule there is" (plate) and the 3 timing cards, "What the numbers mean", "Four things that matter more than any supplement", "Trusted sources" |
| About | `about.html` | Headings, "Start today" (join) |
| Every page | `assets/js/main.js` | Header, nav, footer, LIVE banner, "Athlete of the week" spotlight, button labels, empty-state messages. **Code change.** |

`live.html`, `train.html`, `fuel.html` and `create.html` are only forwarding pages now (old links on posters and in chats still land in the right place). Don't add content to them.

Edit only the words between tags. Same rules as the rest of the site's copy.
