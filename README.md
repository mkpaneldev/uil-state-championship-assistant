# UIL Texas State Championship Assistant

Kickoff times, results and a recruiting board for the 24 teams in the 2026 UIL Texas football state championships.

It is a plain static site: no build step is needed to host it.

## Update a score

1. In `data/games.json`, replace `null` with each team's score, and change `asOf`.
2. Run `python3 tools/build.py`, then commit `data/games.json` and `data.js`.

## Data

- Schedule: UIL. Results: MaxPreps.
- Players: public 247Sports profiles, classes of 2027 to 2029, listed under a finalist high school with a Texas hometown, read December 19, 2026. Players now in junior college are left out.

Not affiliated with the UIL, MaxPreps or 247Sports.
