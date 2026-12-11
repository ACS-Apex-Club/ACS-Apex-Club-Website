---
name: tournament-day
description: Fast live updates during an Apex Club event or tournament: go live, add matches, post scores, move winners on, finish and post results. Use when someone is running an event right now and sends scores or match updates ("QF1 6-4 to Aydin & Omar", "we're live", "court 2 starting", "final's over").
---

# Tournament day

The person is at the courts, on their phone, sending short messages. Speed
and accuracy matter more than anything else. Each message is one publish.

## First message of the day

1. `git pull --rebase origin main`.
2. Find the event in `content/events/` (if there are several upcoming, the
   one whose date is today in Amman: `TZ=Asia/Amman date +%F`). If there's
   no event file, create one from `docs/CONTENT-GUIDE.md` → Events.
3. Unless they said otherwise, set `status` to `"live"` so the LIVE banner
   shows on every page right away.
4. If they sent a draw/bracket, fill `matches` with every match: `round`
   (`Group A`, `Quarter-final 1`, `Semi-final 2`, `Final`), `time` (`14:30`),
   `court` (`"1"`), `teamA`, `teamB`, `score: ""`, `status: "upcoming"`.
   Unknown teams in later rounds stay `""` (the site shows "TBD").

## Every update

- Change only the matches mentioned. Read their shorthand generously
  ("QF1" = Quarter-final 1, "6-4" = `6–4`, "A&O won" = the team whose names
  start with those letters, if that's unambiguous).
- A match that has started: `status: "live"`. Finished: `status: "final"`
  and the `score`. Write the score in Team A–Team B order (swap it if they
  gave the winner's games first and the winner is Team B), with an en dash,
  sets separated by `, ` (`6–4, 3–6, 10–8`).
- When a match finishes and the next round's pairing follows from it, fill
  the winner into the next round's `teamA`/`teamB` (only when the bracket
  makes it certain).
- If a message is ambiguous in a way that would post a wrong score or
  winner, ask one short question instead of guessing. Everything else: do it.
- `npm run check`, commit `Live scores: <what changed>`, pull again, push.
  **Skip the visual preview on tournament day** for score-only changes
  (it costs a minute each time); do preview the first update of the day
  and any change that adds a photo or changes more than the matches.
- Watch the deploy (`gh run watch`), then reply in one line:
  `Live: QF1 Aydin & Omar 6–4 Lina & Sara (final). SITE/index.html#<event>`
- If several updates arrive while a deploy is running, batch them into the
  next commit.

## End of the event

When they say it's over (or the final is `final`):
- `results`: one or two sentences, e.g. `Champions: Aydin & Omar. Runners-up: Lina & Sara. Thanks to our 12 volunteers.`
- Every match `final` (or remove ones that never happened, and say so).
- `status: "finished"` so the LIVE banner disappears and it moves to Past events.
- Offer, in one line, to post a results announcement and add photos to the gallery.

SITE = https://acs-apex-club.github.io/ACS-Apex-Club-Website
