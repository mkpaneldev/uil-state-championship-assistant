# UIL Texas State Championship Assistant

Kickoff times, results and a recruiting board for the 24 teams in the 2026 UIL Texas football state championships.

Live at https://paneldev.com/uil/

It is a plain static site: no build step is needed to host it. paneldev.com serves a copy from `public/uil/` in the `paneldev` repository.

## Update a score

1. In `data/games.json`, replace `null` with each team's score, and change `asOf`.
2. Run `python3 tools/build.py`, then commit `data/games.json` and `data.js`.
3. Copy `index.html`, `styles.css`, `app.js` and `data.js` to `public/uil/` in the `paneldev` repository and push to `main`.

## Data

- Schedule: UIL. Results: MaxPreps.
- Players: public 247Sports profiles, classes of 2027 to 2029, listed under a finalist high school with a Texas hometown, read December 19, 2026. Players now in junior college are left out.

Not affiliated with the UIL, MaxPreps or 247Sports.
