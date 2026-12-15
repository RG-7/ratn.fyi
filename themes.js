/* Every theme on the site, and which one shows on which day.
   Add a folder under themes/, one line here, and a screenshot in themes/shots/. */
(function () {
  "use strict";
  const THEMES = [
    { id: "notice-board", name: "Notice board", does: "Tear a slip off a college notice board." },
    { id: "railway", name: "Railway", does: "Read the journey off a station departure board." },
    { id: "cricket", name: "Cricket", does: "Follow the innings on a hand-run scoreboard." },
    { id: "terminal", name: "Terminal", does: "Type commands into an old computer." },
    { id: "newspaper", name: "Newspaper", does: "Unfold a morning paper full of my own news." },
    { id: "mithila", name: "Mithila", does: "Walk through a painting in the style of home." },
    { id: "board-game", name: "Snakes and ladders", does: "Roll the die and climb the board." },
    { id: "stamps", name: "Postage stamps", does: "Leaf through an album of stamps." },
    { id: "cinema", name: "Cinema poster", does: "Step up to a hand-painted picture house." },
    { id: "blueprint", name: "Blueprint", does: "Study the drawings like an architect." },
    { id: "kites", name: "Kite flying", does: "Catch kites in a Sankranti evening sky." },
    { id: "chai", name: "Chai stall", does: "Order a glass and run up a tab." },
    { id: "library", name: "Library cards", does: "Pull drawers from a card catalogue." },
    { id: "truck", name: "Truck art", does: "Drop the tailgate of a painted lorry." },
    { id: "radio", name: "Old radio", does: "Turn the dial through the static." },
    { id: "stars", name: "Night sky", does: "Join the stars into constellations." },
    { id: "post", name: "Post office", does: "Take letters from the sorting rack." },
    { id: "carrom", name: "Carrom board", does: "Strike the coins and play a real game." },
    { id: "madhubani-train", name: "Madhubani train", does: "Ride a painted train, coach by coach." },
    { id: "studio", name: "Photo studio", does: "Develop prints in a red-lit darkroom." },
    { id: "puppet", name: "Puppet show", does: "Pull the strings of a puppet in six acts." },
    { id: "map", name: "Vintage map", does: "Sail between islands on an explorer's chart." },
    { id: "monsoon", name: "Monsoon window", does: "Wipe the mist and tap the paper boats." },
    { id: "arcade", name: "Arcade machine", does: "Drive an auto-rickshaw and pick up fares." },
    { id: "toys", name: "Toy shop", does: "Turn a key and wake a tin toy." },
    { id: "flowers", name: "Flower market", does: "Thread a garland and hang it on a door." },
    { id: "fair", name: "Village fair", does: "Spin the giant wheel at dusk." },
    { id: "bookshop", name: "Bookshop", does: "Take a book down and turn its pages." },
    { id: "music", name: "Music studio", does: "Play a harmonium, one story per note." },
    { id: "pottery", name: "Potter's wheel", does: "Shape the clay and fire your own pots." }
  ];

  /* ---------- the calendar ----------
     Each month shuffles all the themes, so nothing repeats inside a month.
     A 31-day month repeats just one, at least sixteen days after its first showing.
     The first five days of a month never reuse the last five of the month before.
     Months are counted from January 2026 and `month` is 0 to 11. */
  const FIRST_YEAR = 2026, EDGE = 5;
  const cache = [];

  function random(seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function monthOf(year, month) {
    const wanted = Math.max(0, (year - FIRST_YEAR) * 12 + month);
    while (cache.length <= wanted) {
      const n = cache.length, roll = random(n * 7919 + 17);
      const days = new Date(Date.UTC(FIRST_YEAR, n + 1, 0)).getUTCDate();
      const order = THEMES.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(roll() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      const recent = new Set(n ? cache[n - 1].slice(-EDGE) : []);
      for (let i = 0; i < EDGE; i++) {
        if (!recent.has(order[i])) continue;
        const free = [];
        for (let j = EDGE; j < order.length - EDGE; j++) if (!recent.has(order[j])) free.push(j);
        const j = free[Math.floor(roll() * free.length)];
        [order[i], order[j]] = [order[j], order[i]];
      }
      while (order.length < days) order.push(order[Math.floor(roll() * 15)]);
      cache.push(order.slice(0, days));
    }
    return cache[wanted].map(i => THEMES[i]);
  }

  // The date in India, so the theme changes at midnight there, whoever is visiting.
  function today() {
    const now = new Date(Date.now() + 5.5 * 3600e3);
    return { year: now.getUTCFullYear(), month: now.getUTCMonth(), day: now.getUTCDate() };
  }
  const todaysTheme = () => {
    const d = today();
    return monthOf(d.year, d.month)[d.day - 1];
  };

  window.ROTATION = { themes: THEMES, monthOf, today, todaysTheme };

  /* ---------- what happens on a page ---------- */
  // the gallery only needs the list and the calendar
  if (document.documentElement.hasAttribute("data-gallery")) return;

  // `SHOWING` is set when the front page is displaying a theme under "/"
  const inFolder = location.pathname.match(/themes\/([^/]+)\//);
  const shown = window.SHOWING || (inFolder && inFolder[1]);

  if (!shown) return front();

  // screenshots for the gallery are taken without the tab
  if (location.search.includes("shot")) return;
  addTab(shown, window.SHOWING ? "themes/" : "../");

  /* The front page: show the theme asked for, or today's, without leaving "/". */
  async function front() {
    const asked = new URLSearchParams(location.search).get("theme");
    const theme = THEMES.find(t => t.id === asked) || todaysTheme();
    const folder = `themes/${theme.id}/`;
    // start these now, side by side with the page that asks for them
    for (const [href, as] of [[`${folder}style.css`, "style"], ["content.js", "script"], [`${folder}app.js`, "script"]]) {
      const link = Object.assign(document.createElement("link"), { rel: "preload", href, as });
      document.head.append(link);
    }
    try {
      const response = await fetch(folder);
      if (!response.ok) throw new Error(response.status);
      const page = (await response.text())
        // files that sit beside the theme's page
        .replace(/(href|src)="(?!https?:|mailto:|data:|#|\/|\.\.\/)([^"]+)"/g, `$1="${folder}$2"`)
        // files shared by the whole site
        .replace(/(href|src)="\.\.\/\.\.\//g, '$1="');
      window.SHOWING = theme.id;
      document.open();
      document.write(page);
      document.close();
    } catch (error) {
      location.replace(folder + location.hash);
    }
  }

  /* A small edge tab: the next look, and the whole collection. */
  function addTab(id, root) {
    const next = THEMES[(THEMES.findIndex(t => t.id === id) + 1) % THEMES.length];
    const narrow = matchMedia("(max-width: 700px)").matches;
    const tab = document.createElement("nav");
    // On narrow screens it sits in the page's last line so it never covers text.
    tab.style.cssText = narrow
      ? "display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:8px auto 24px;padding:0 10px"
      : "position:fixed;right:0;top:50%;translate:0 -50%;z-index:40;display:flex;flex-direction:column;gap:6px";
    for (const [href, label] of [[`${root}${next.id}/`, `try another look: ${next.name} →`], [root, "all 30 looks"]]) {
      const link = document.createElement("a");
      link.href = href;
      link.textContent = label;
      link.style.cssText = "background:#111;color:#fff;text-decoration:none;font-family:system-ui,sans-serif;font-weight:600;line-height:1;" +
        (narrow ? "font-size:13px;padding:10px 16px;border-radius:6px"
          : "writing-mode:vertical-rl;font-size:11px;letter-spacing:.06em;padding:12px 5px;border-radius:6px 0 0 6px;opacity:.82");
      tab.append(link);
    }
    document.body.append(tab);
  }
})();
