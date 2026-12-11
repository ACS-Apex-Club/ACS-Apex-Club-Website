# ACS Apex Club website

Strength & Nutrition · Reach Your Peak Performance.
Plain HTML/CSS/JS, hosted free on **GitHub Pages**, edited with **Pages CMS** (a free visual editor, no code).

## Editing (no code)

1. Go to **https://app.pagescms.org** and sign in with GitHub.
2. Open **ACS-Apex-Club / ACS-Apex-Club-Website**.
3. Pick what to edit in the sidebar (Recipes, Workouts, Events, Announcements, Photo gallery, Team, Guides, Site settings), fill in the form, upload photos, and click **Save**.
4. The site updates in about **1 minute**. To watch it, open the repo's **Actions** tab.

What lives where in the editor:

| Want to… | Open |
|---|---|
| Post news | **Announcements** (tick *Pinned* to show it on the home page) |
| Add or update a tournament, or post **live scores** | **Events & tournaments** (Status: *LIVE now*, then fill in *Matches & live scores*) |
| Add a sponsored athlete and their workout | **Athletes & workouts** (*Athlete photo*, *Athlete name*, *In their words*, video link, then the exercises) |
| Change the athlete of the week (top of the home page) | **Athletes & workouts**: tick *Athlete of the week* on the new one and untick the old one |
| Add a meal | **Recipes** (photo, macros, ingredients, method; tick *Recipe of the week* for the home page) |
| Add a dish from another country | **International recipes** |
| Add cafeteria nutrition info | **Cafeteria guide** (the Cafeteria page appears in the menu once there's one item) |
| Add club photos | **Photo gallery** (shows on Home and About) |
| Change the members, the club photo, or About text | **Team** and **Site settings** |
| Change the join link, socials, meeting times, page intros or page photos | **Site settings** |

Photo tips: upload JPG or PNG files (max 8 MB). The site shrinks photos automatically and removes hidden location data. Only post people who've agreed to it.

## Tournament day

Open the event, set **Status** to **LIVE now** (or pick *Auto* and set the start and end times, and it goes live by itself). A LIVE banner appears on every page. Add each match under **Matches & live scores** and update the score and status as games finish. Every save goes live in about a minute.

## How it works (for whoever maintains it)

- `content/`: everything the editor changes, one JSON file per entry. `content/settings.json` holds site-wide settings.
- `media/`: uploaded photos.
- `.pages.yml`: defines the editor's forms.
- `scripts/build.mjs`: bundles `content/` into `data/content.json` and resizes photos into `_site/`. Run it with `npm run build`; preview with `npm run preview` (http://localhost:8000).
- `scripts/clean-photos.mjs` + `.github/workflows/clean-photos.yml`: strip GPS and camera data from uploads and shrink huge photos.
- `.github/workflows/deploy.yml`: builds and deploys to GitHub Pages on every push to `main`.
- Pages: `index.html` (home, with events and live scores) and `athletes`, `recipes`, `international`, `cafeteria`, `learn`, `about` (`.html`). `live`, `train`, `fuel` and `create` (`.html`) only forward old links to the new pages. Fixed page text is in the HTML. Styles are in `assets/css/style.css`. Everything dynamic is built by `assets/js/main.js`.
- Colours: Cream `#F9F7F2` · Navy `#202A42` · Coral `#ED7462` · Slate `#5B6273` · Font: Montserrat.

A broken content file is skipped with a warning in the Actions log instead of taking the site down.

## Privacy

This repository is **public**. Don't put passwords, students' phone numbers or anything private in it. Photos are cleaned automatically, but GitHub keeps file history, so only upload photos you're happy to be public.
