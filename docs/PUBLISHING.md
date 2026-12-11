# Publishing

How a change gets from this folder to the live site, and what to do when a
step fails. The rules for *what* goes straight to `main` and what needs a
pull request are in `CLAUDE.md` → "Publishing rules".

Live site: https://acs-apex-club.github.io/ACS-Apex-Club-Website/
Deploys: https://github.com/ACS-Apex-Club/ACS-Apex-Club-Website/actions

## Once per machine

```bash
npm ci            # installs sharp (photos) and yaml (the content check)
gh auth status    # must be logged in to GitHub with access to ACS-Apex-Club
```

If `node_modules/` is missing or `npm run check` says a module can't be
found, run `npm ci` again.

## Content change: straight to main

```bash
git pull --rebase origin main      # 1. start from the latest (others edit via Pages CMS)
# 2. make the change in content/ (and media/)
npm run clean-photos               # 3. only if you added photos: strips GPS, shrinks
npm run check                      # 4. must end with "No errors." / "All good."
npm run build                      # 5. must print no WARNING you caused
# 6. preview and look at it (CLAUDE.md → "Looking at it")
git add -A content media           # 7. stage only what you changed (plus *.html for fixed text)
git status                         #    check nothing unexpected is staged
git commit -m "Add announcement: Padel registration is open"
git pull --rebase origin main      # 8. catch any editor commit made meanwhile
npm run check                      #    re-check if the pull brought anything in
git push origin main               # 9. publish
```

Then confirm it deployed:

```bash
gh run list --workflow deploy.yml --limit 1          # find the run for your commit
gh run watch <run-id> --exit-status                  # waits ~1 min; fails loudly if the deploy fails
curl -s https://acs-apex-club.github.io/ACS-Apex-Club-Website/data/content.json | grep -c "Padel registration is open"
```

The `curl` must find your new text (a count of 1 or more). GitHub Pages can
take a few extra seconds after the run finishes; retry once after 20
seconds before calling it a failure. If you added a photo, also check it
loads: `curl -sI SITE/media/name.jpg | head -1` should say `200`.

If photos were pushed, the "Clean uploaded photos" workflow also runs. You
already cleaned them, so it should change nothing.

### Commit messages

Plain English, saying what changed, the way a person would say it:

- `Add announcement: Padel registration is open`
- `Padel tournament: add date, time and sign-up form`
- `Live scores: quarter-finals`
- `Make Upper/Lower Split the workout of the week`
- `Add 6 photos from the padel final to the gallery`
- `Fix typo on the Fuel page`

Editor commits look like `Create content/… (via Pages CMS)`; yours should
be readable without opening the diff.

## Code or design change: branch and pull request

```bash
git pull --rebase origin main
git switch -c change/short-name            # e.g. change/cafeteria-filters
# make the change, then:
npm run check && npm run build             # and preview it at desktop + phone width
git add <the files you changed>
git commit -m "Plain description"
git push -u origin change/short-name
gh pr create --base main --title "Plain description" --body "What it changes, why, what to check. Screenshots."
```

Attach before/after screenshots (desktop and phone) to the pull request or
describe what to look at. Send the link. **Don't merge it yourself** unless
the person asks you to in so many words; merging publishes it. After it's
merged, `git switch main && git pull`.

## When something goes wrong

| Problem | What to do |
|---|---|
| `git pull` conflict in a content file | Someone edited the same entry in Pages CMS. Keep **both** changes where they don't overlap; where they do, theirs is newer unless the request was specifically about that field. Re-run `npm run check`. Say what happened in the report. |
| `git push` rejected (non-fast-forward) | `git pull --rebase origin main`, re-check, push again. Never `--force` on `main`. |
| `npm run check` errors | Fix every error; they're explained in plain words. Warnings: fix the ones you caused. |
| Deploy run failed | `gh run view <run-id> --log-failed`. Fix and push again. The previous version of the site stays up meanwhile, so nothing is broken for visitors. |
| Live site doesn't show the change after the run succeeded | Wait 30 seconds and re-check `data/content.json` with `curl`. Browsers cache; tell the person to hard-refresh. |
| Something published by mistake / they want it undone | `git revert <commit>` then push (it becomes a new commit; history stays). Never rewrite history on `main`. For a single entry it's often simpler to just change or delete the file again. |
| Something private was committed (phone number, GPS photo, password) | Stop. Tell the person right away, in one line, what and where. Reverting does **not** remove it from history; fixing that needs a history rewrite and a decision from the repo owner. |
| `gh` not logged in / no permission | Tell the person: run `gh auth login` and pick GitHub.com, HTTPS, log in with the browser. The account needs write access to ACS-Apex-Club/ACS-Apex-Club-Website. |
| Pages CMS shows the entry oddly after your edit | Your file doesn't match the editor's format: compare it to a file the editor wrote, fix keys/types, `npm run check`. |
