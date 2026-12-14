/* Every theme on the site. Add a folder under themes/ and one line here. */
(function () {
  "use strict";
  const THEMES = [
    { id: "notice-board", name: "Notice board" },
    { id: "railway", name: "Railway" },
    { id: "cricket", name: "Cricket" },
    { id: "terminal", name: "Terminal" },
    { id: "newspaper", name: "Newspaper" },
    { id: "mithila", name: "Mithila" },
    { id: "board-game", name: "Snakes and ladders" },
    { id: "stamps", name: "Postage stamps" },
    { id: "cinema", name: "Cinema poster" },
    { id: "blueprint", name: "Blueprint" },
    { id: "kites", name: "Kite flying" },
    { id: "chai", name: "Chai stall" },
    { id: "library", name: "Library cards" },
    { id: "truck", name: "Truck art" },
    { id: "radio", name: "Old radio" },
    { id: "stars", name: "Night sky" },
    { id: "post", name: "Post office" },
    { id: "carrom", name: "Carrom board" },
    { id: "madhubani-train", name: "Madhubani train" },
    { id: "studio", name: "Photo studio" },
    { id: "puppet", name: "Puppet show" },
    { id: "map", name: "Vintage map" },
    { id: "monsoon", name: "Monsoon window" },
    { id: "arcade", name: "Arcade machine" },
    { id: "toys", name: "Toy shop" },
    { id: "flowers", name: "Flower market" },
    { id: "fair", name: "Village fair" },
    { id: "bookshop", name: "Bookshop" },
    { id: "music", name: "Music studio" },
    { id: "pottery", name: "Potter's wheel" }
  ];

  // Changes at midnight in India, whoever is visiting.
  const day = Math.floor((Date.now() + 5.5 * 3600e3) / 86400e3);
  const today = THEMES[day % THEMES.length];

  const here = location.pathname.match(/themes\/([^/]+)/);

  // On the front page: go to the theme that was asked for, or today's.
  if (!here) {
    const asked = new URLSearchParams(location.search).get("theme");
    const theme = THEMES.find(t => t.id === asked) || today;
    location.replace(`themes/${theme.id}/${location.hash}`);
    return;
  }

  // On a theme: a small edge tab to see the next one.
  const index = THEMES.findIndex(t => t.id === here[1]);
  const next = THEMES[(index + 1) % THEMES.length];
  const tab = document.createElement("a");
  tab.href = `../${next.id}/`;
  tab.textContent = `try another look: ${next.name} →`;
  tab.style.cssText = "position:fixed;right:0;top:50%;translate:0 -50%;writing-mode:vertical-rl;z-index:40;" +
    "padding:12px 5px;background:#111;color:#fff;font:600 11px/1 system-ui,sans-serif;letter-spacing:.06em;" +
    "text-decoration:none;border-radius:6px 0 0 6px;opacity:.82";
  // On narrow screens it sits in the page's last line so it never covers text.
  if (matchMedia("(max-width: 700px)").matches) {
    tab.style.cssText = "display:block;width:max-content;margin:8px auto 24px;padding:10px 16px;background:#111;" +
      "color:#fff;font:600 13px/1 system-ui,sans-serif;text-decoration:none;border-radius:6px";
  }
  document.body.append(tab);
})();
