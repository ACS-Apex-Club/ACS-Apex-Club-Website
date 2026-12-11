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
| `link` | Optional "Read more →": a site page (`live.html`, `train.html#padel-performance`) or a full `https://` link (a Google Form, Instagram post). |
| `pinned` | `true` = shows on the **home page** ("Latest announcements", up to 3 pinned, newest first). If nothing is pinned, home shows the 3 newest. |

Shows on: Live page → Announcements (all, newest first): `SITE/live.html#news`.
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
  "link": "live.html#end-of-year-padel-tournament",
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
`SITE/live.html#<file-name-without-.json>`.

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

Shows on: Live page (Live now / Upcoming events / Past events). Home →
"Next up" shows the live event, else the soonest upcoming one. Every page
gets a LIVE banner while an event is live.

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

## Workouts: `content/workouts/`

File name: `slug-of-name.json`. Link: `SITE/train.html#<file-name>` (opens it).

| Field | What it is |
|---|---|
| `name` (required) | e.g. `Padel Performance`. |
| `featured` | Workout of the Week (home page + a tag). Only ONE. |
| `order` | Position on the Train page (1 = first). |
| `image` | Main photo (e.g. a member doing it). |
| `featuring` | Name of the person in the photo ("Featuring Aydin"). |
| `level` | `Beginner`, `Intermediate`, `Advanced`, `All levels`. |
| `equipment` | `Gym`, `Dumbbells`, `No equipment`. |
| `daysPerWeek` | e.g. `3 days / week`. |
| `duration` | e.g. `45–55 min`. |
| `focus` | One line, e.g. `Full body: squat, push, pull, hinge`. |
| `summary` | Two or three sentences. |
| `warmup` | One or two sentences. |
| `progression` | How to progress, one or two sentences. |
| `exercises` | List of `{ day, name, sets, reps, rest, cue, image, video }`. `day` groups them (`Day A`, `Day B`); leave `""` for one-day workouts. `sets`/`reps`/`rest` are text (`"3"`, `"8–10"`, `"8 / side"`, `"90s"`, `"—"` when there's no rest). `cue` = a short form tip. `image` = demo photo/GIF; `video` = YouTube/Instagram/TikTok link (shows a "Demo" link). |

Every exercise object keeps all eight keys. Copy an existing workout
(`padel-performance.json` for one day, `apex-foundations-full-body-a-b.json`
for A/B days) and change it.

Filters on the Train page come from the `level` and `equipment` values.
The workout log on the Train page suggests exercise names from all
workouts, so name exercises consistently with the existing ones
("Romanian Deadlift", not "RDL").

---

## Recipes (with macros): `content/recipes/`

File name: `slug-of-name.json`. Link: `SITE/fuel.html#<file-name>`.

| Field | What it is |
|---|---|
| `name` (required) | Recipe name. |
| `featured` | Recipe of the Week (home + tag). Only ONE. |
| `order` | Position on the Fuel page. |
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

Short cards linking to a full recipe elsewhere. File name `slug-of-name.json`.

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

Empty today (the page shows "Coming soon" until the first item exists).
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
("Life at Apex", newest 8) and Create ("Club photos", all), newest first,
tap to enlarge.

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

The group team photo and its caption are in `settings.json`
(`teamPhoto`, `teamPhotoCaption`).

---

## Guides (Learn page): `content/guides/`

File name `slug-of-title.json`.

| Field | What it is |
|---|---|
| `title` (required) | Guide name. |
| `audience` | Tag, e.g. `Everyone`, `Athletes`. |
| `cover` | Cover image. |
| `description` | One or two sentences. |
| `link` | Google Drive / PDF / website link ("Open the guide" button). For a Drive file, use the share link that anyone can view. |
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
| `meetings` | Meeting times text, e.g. `Tuesdays after school · Fitness Center`. Empty = "Meeting times will be posted on the Live page." |
| `instagram`, `tiktok`, `youtube` | Handles without `@`. Empty = hidden. Shown in the footer. |
| `home.intro`, `home.photo` | Home page intro text; big photo (replaces the mountain graphic). |
| `pages.<live/train/fuel/learn/create/about>.intro` / `.photo` | Each page's intro text under its title, and an optional photo at the top. |
| `teamPhoto`, `teamPhotoCaption` | Group photo on About. |
| `aboutStory` | "Our story" on About; blank line (`\n\n`) between paragraphs. |
| `apexCode` | The six rules: list of `{ title, text }`. |
| `faq` | About page FAQ: list of `{ question, answer }`. |
| `healthCenter` | `{ hours, emergency, phone }`, shown in the footer and on Learn. |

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
| Home | `index.html` | Hero, "Four ways to reach your peak", "How we train", "Ready to reach your peak?" |
| Live | `live.html` | Section headings, "Help us run events" |
| Train | `train.html` | "Choose your program", "Your workout log", "How progress actually works", "Your first week" |
| Fuel | `fuel.html` | Section headings, "The simplest nutrition rule there is" (plate), "What the numbers mean" |
| Learn | `learn.html` | "Two one-page guides" (count!), "Four things that matter more than any supplement", "Feeling unwell?", "Trusted resources", Health Center box |
| Create | `create.html` | "Pick your role" (media roles), "Your progress could be next", brand kit, "This website is made by students" |
| About | `about.html` | Headings, "Start today" |
| Every page | `assets/js/main.js` | Header, nav, footer, LIVE banner, button labels, empty-state messages. **Code change.** |

Edit only the words between tags. Same rules as the rest of the site's copy.
