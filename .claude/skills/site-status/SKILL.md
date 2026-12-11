---
name: site-status
description: Summarise what's on the Apex Club website right now and what changed recently (including edits made by others in Pages CMS). Use when asked "what's on the site?", "what changed?", "who edited what?", "is the site up?", or at the start of a session to catch up.
---

# Site status

Read only. Change nothing, commit nothing.

1. `git pull --rebase origin main` (so the picture is current).
2. **Recent changes:** `git log --since="14 days ago" --format="%ad | %an | %s" --date=format:"%a %d %b"`.
   Translate into plain lines: "Tue 12 Jan: Aydin added the 'Media team
   meeting' announcement (in the editor)". Commits ending "(via Pages
   CMS)" were made in the editor.
3. **What's live now** (from `content/`):
   - Events: each with its status by the clock (see `statusOf` in
     `assets/js/main.js`: `auto` = live between start and end in Amman
     time) and date. Flag any event stuck on `live` whose date has passed.
   - Announcements: count, the pinned ones (these are on the home page),
     and the newest three.
   - Athlete of the week and recipe of the week (`featured: true`); say
     when the athlete of the week was last changed (`git log -1 --format=%cr -- content/workouts`),
     since it's meant to change weekly.
   - Counts: athletes (workouts with `featuring`), club workouts, recipes, international recipes, cafeteria items,
     gallery photos, guides, team members.
4. **Health:** `npm run check` (report errors and warnings in plain words),
   the last deploy `gh run list --workflow deploy.yml --limit 1`
   (succeeded/failed, when), and whether the live site answers:
   `curl -sI https://acs-apex-club.github.io/ACS-Apex-Club-Website/ | head -1`.
5. **Things that may need attention,** one line each: an event in the past
   still marked upcoming or live, an upcoming event with no date or sign-up
   link, nothing pinned or more than 3 pinned, old pinned announcements
   (over a month), empty sections (cafeteria, gallery), photos missing.

Reply in short sections: **Recent changes**, **On the site now**,
**Needs attention** (leave out if nothing). No file names unless asked.
