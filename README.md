# ratn.fyi

My portfolio, with a different look each day. Plain HTML, CSS and JavaScript, no build step.

- `themes.js`: the list of themes and the calendar. Each month is its own shuffle: no theme repeats within a month, and a 31-day month repeats only one. The day changes at midnight in India.
- `/`: shows today's theme without changing the address
- `themes/`: the collection page, with this month's calendar and every theme
- `themes/<name>/`: one folder per theme
- `themes/shots/`: two screenshots of each theme, `<name>.webp` (720px) and `<name>-s.webp` (360px)
- `_headers`: tells Cloudflare to let browsers keep the pictures for a day
- `content.js`: facts shared by the themes (the notice board still keeps its own text)

To add a theme: make `themes/<name>/index.html`, load `../../themes.js` in it, add one line to the list in `themes.js`, and save its two screenshots in `themes/shots/`. Adding a theme reshuffles the calendar.

Run it with `python3 -m http.server 4173`. Preview any theme with `/?theme=<name>`.
