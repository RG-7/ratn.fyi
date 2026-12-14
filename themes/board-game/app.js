/* Snakes and ladders, played through one person's story. */
(function () {
  "use strict";
  const ME = window.ME;
  const $ = id => document.getElementById(id);
  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  };
  const svg = (tag, attrs) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const key in attrs) el.setAttribute(key, attrs[key]);
    $("art").append(el);
    return el;
  };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = ms => new Promise(done => setTimeout(done, still ? 0 : ms));

  const [home, longowal, patiala, walker] = ME.journey;
  const [timetable, tester, army, invory, devagent] = ME.projects;
  const place = (p, tag) => ({ tag: tag + " · " + p.when, title: p.place, text: p.what });
  const built = p => ({ tag: p.tools, title: p.title, text: p.story, figure: p.figure, unit: p.unit });

  // Square number: [name on the board, card]
  const STORIES = {
    1: ["Samastipur", place(home, "Start")],
    4: ["Longowal", place(longowal, "Diploma")],
    9: ["Timetable", built(timetable)],
    14: ["Patiala", place(patiala, "B.Tech")],
    17: ["Test agent", built(tester)],
    22: ["Army app", built(army)],
    26: ["Walker Digital", place(walker, "Work")],
    29: ["Invory", built(invory)],
    33: ["Dev agent", built(devagent)],
    36: ["Your turn", { tag: "Finish", title: "You made it", text: "That's the story so far. The next square is one we could make together.", email: true }]
  };
  const LADDERS = { 6: [19, "A clean build. Climb up!"], 11: [24, "All tests green. Climb up!"], 20: [31, "Shipped on a good day. Climb up!"] };
  const SNAKES = { 16: [5, "Merge conflict. Slide down."], 27: [15, "It worked on my machine. Slide down."], 35: [23, "One more bug. Slide down."] };

  // Rows run from the bottom and snake left, then right.
  const spot = n => {
    const row = Math.floor((n - 1) / 6), step = (n - 1) % 6;
    return { col: row % 2 ? 5 - step : step, row: 5 - row };
  };
  const middle = n => { const s = spot(n); return { x: s.col * 100 + 50, y: s.row * 100 + 50 }; };

  const board = $("board"), piece = $("piece"), die = $("die"), message = $("message"), card = $("card");
  const found = new Set();
  let at = 1, busy = false;

  for (let n = 1; n <= 36; n++) {
    const story = STORIES[n];
    const cell = make(story ? "button" : "div", "cell tone" + ((n * 5) % 4) + (story ? " story" : ""));
    if (story) {
      cell.type = "button";
      cell.setAttribute("aria-label", `Square ${n}: ${story[0]}`);
      cell.addEventListener("click", () => show(n));
    }
    cell.style.gridArea = `${spot(n).row + 1} / ${spot(n).col + 1}`;
    cell.append(make("small", "", String(n)));
    if (story) cell.append(make("b", "", story[0]));
    board.append(cell);
  }

  /* ---------- ladders and snakes ---------- */
  for (const [from, [to]] of Object.entries(LADDERS)) {
    const a = middle(+from), b = middle(to);
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    const ux = (b.x - a.x) / length, uy = (b.y - a.y) / length;
    const side = (s, d) => ({ x: a.x + ux * d - uy * s, y: a.y + uy * d + ux * s });
    for (let d = 26; d < length - 12; d += 28) {
      const p = side(-15, d), q = side(15, d);
      svg("path", { d: `M${p.x} ${p.y}L${q.x} ${q.y}`, class: "rung" });
    }
    for (const s of [-15, 15]) {
      const p = side(s, 6), q = side(s, length - 6);
      svg("path", { d: `M${p.x} ${p.y}L${q.x} ${q.y}`, class: "rail" });
    }
  }
  for (const [from, [to]] of Object.entries(SNAKES)) {
    const head = middle(+from), tail = middle(to);
    const dx = tail.x - head.x, dy = tail.y - head.y, length = Math.hypot(dx, dy);
    const nx = -dy / length * 48, ny = dx / length * 48;
    const d = `M${head.x} ${head.y}C${head.x + dx * 0.25 + nx} ${head.y + dy * 0.25 + ny} ${head.x + dx * 0.7 - nx} ${head.y + dy * 0.7 - ny} ${tail.x} ${tail.y}`;
    svg("path", { d, class: "snake-edge" });
    svg("path", { d, class: "snake" });
    svg("path", { d, class: "snake-marks" });
    svg("path", { d: `M${head.x} ${head.y - 14}q-6 -12 -12 -10m12 10q3 -13 10 -13`, class: "tongue" });
    svg("circle", { cx: head.x, cy: head.y, r: 17, class: "snake-head" });
    for (const s of [-6, 6]) {
      svg("circle", { cx: head.x + s, cy: head.y - 4, r: 4.5, class: "eye" });
      svg("circle", { cx: head.x + s, cy: head.y - 4, r: 2, class: "pupil" });
    }
  }

  function stand(n) {
    const s = spot(n);
    piece.style.left = (s.col + 0.5) * 100 / 6 + "%";
    piece.style.top = (s.row + 0.5) * 100 / 6 + "%";
  }

  function show(n) {
    const story = STORIES[n][1];
    const parts = [make("p", "tag", story.tag), make("h2", "", story.title)];
    if (story.figure) {
      const figure = make("p", "figure", " " + story.unit);
      figure.prepend(make("b", "", story.figure));
      parts.push(figure);
    }
    parts.push(make("p", "", story.text));
    if (story.email) {
      const link = make("a", "send", "Email me");
      link.href = "mailto:" + ME.email;
      parts.push(link);
    }
    card.replaceChildren(...parts);
    if (n !== 36) found.add(n);
    $("count").textContent = `${found.size} of 9 stories found`;
  }

  /* ---------- the die ---------- */
  function face(n) {
    const pips = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[n];
    die.replaceChildren(...Array.from({ length: 9 }, (_, i) => make("i", pips.includes(i) ? "pip" : "")));
  }

  async function roll() {
    if (busy) return;
    busy = true;
    if (at === 36) { at = 1; stand(at); }
    // On a phone, keep the die, board and card on screen together.
    if (matchMedia("(max-width: 820px)").matches)
      document.querySelector(".controls").scrollIntoView({ behavior: still ? "auto" : "smooth" });
    for (let i = 0; i < 7 && !still; i++) { face(1 + Math.floor(Math.random() * 6)); await wait(70); }
    const rolled = 1 + Math.floor(Math.random() * 6);
    face(rolled);
    message.textContent = `You rolled ${rolled}.`;
    for (let i = 0; i < rolled && at < 36; i++) { stand(++at); await wait(190); }

    const jump = LADDERS[at] || SNAKES[at];
    if (jump) {
      message.textContent = jump[1];
      await wait(500);
      at = jump[0];
      stand(at);
      await wait(500);
    }
    if (STORIES[at]) show(at);
    if (at === 36) message.textContent = "Home! Roll again to replay.";
    die.setAttribute("aria-label", `Rolled ${rolled}. Roll again`);
    busy = false;
  }

  die.addEventListener("click", roll);
  face(5);
  stand(at);
})();
