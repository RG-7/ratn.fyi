/* The clay is a stack of rings. Drag a ring's edge to widen or narrow it; fire it to keep it. */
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
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const me = { short: "Me", title: ME.name, tools: "The potter",
    story: "Associate Software Developer at Walker Digital Table Systems. I grew up in Samastipur, Bihar, and studied in Longowal and Patiala. I like building things that people actually use." };
  const PAINT = ["#fff1d0", "#1f3f73", "#f2b632", "#2f6b3a", "#7a1f2b", "#173b3a"];
  const items = [me, ...ME.projects].map((item, i) => ({ ...item, i, paint: PAINT[i], pot: null }));

  /* ---------- the clay ---------- */
  const RINGS = 28, BASE = 344, STEP = 8, MIDDLE = 200;
  // ready shapes: radius at a few heights, from the foot to the lip
  const SHAPES = {
    Matka: [50, 92, 118, 116, 88, 46, 58],
    Vase: [46, 72, 82, 62, 36, 34, 60],
    Bowl: [48, 70, 90, 106, 118, 128, 134],
    Jar: [62, 76, 80, 80, 74, 54, 62]
  };
  function profile(points) {
    return Array.from({ length: RINGS }, (_, k) => {
      const at = k / (RINGS - 1) * (points.length - 1), a = Math.floor(at), b = Math.min(a + 1, points.length - 1);
      const t = (1 - Math.cos((at - a) * Math.PI)) / 2;
      return points[a] * (1 - t) + points[b] * t;
    });
  }
  let clay = profile([78, 84, 84, 80, 72, 62, 46]), goal = null;

  /* ---------- drawing ---------- */
  const canvas = $("wheel"), g = canvas.getContext("2d");
  let turn = 0;

  function side(x, direction) {
    const order = Array.from({ length: RINGS }, (_, k) => direction > 0 ? RINGS - 1 - k : k);
    for (const k of order) g.lineTo(x + direction * clay[k], BASE - k * STEP);
  }
  function draw() {
    g.clearRect(0, 0, 400, 420);
    // the wheel
    g.fillStyle = "#3a2416";
    g.beginPath(); g.ellipse(MIDDLE, BASE + 36, 172, 34, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#8a5a34";
    g.beginPath(); g.ellipse(MIDDLE, BASE + 22, 172, 34, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#5d3a20";
    g.lineWidth = 4;
    for (let n = 0; n < 8; n++) {
      const a = turn * 0.6 + n * Math.PI / 4;
      g.beginPath();
      g.moveTo(MIDDLE + Math.cos(a) * 150, BASE + 22 + Math.sin(a) * 29);
      g.lineTo(MIDDLE + Math.cos(a) * 168, BASE + 22 + Math.sin(a) * 33);
      g.stroke();
    }
    // the pot
    const shade = g.createLinearGradient(MIDDLE - 130, 0, MIDDLE + 130, 0);
    shade.addColorStop(0, "#6e4027");
    shade.addColorStop(0.36, "#c4835a");
    shade.addColorStop(0.55, "#a96a45");
    shade.addColorStop(1, "#5a321f");
    g.fillStyle = shade;
    g.beginPath();
    g.moveTo(MIDDLE - clay[0], BASE);
    side(MIDDLE, -1);
    const top = BASE - (RINGS - 1) * STEP, lip = clay[RINGS - 1];
    g.lineTo(MIDDLE + lip, top);
    side(MIDDLE, 1);
    g.ellipse(MIDDLE, BASE, clay[0], clay[0] * 0.16, 0, 0, Math.PI);
    g.fill();
    // finger marks going round
    g.strokeStyle = "rgba(255,225,200,.35)";
    g.lineWidth = 2;
    for (let k = 2; k < RINGS - 1; k += 3) {
      const from = (turn + k * 0.9) % (Math.PI * 2);
      g.beginPath();
      g.ellipse(MIDDLE, BASE - k * STEP, clay[k] - 2, clay[k] * 0.16, 0, Math.min(from, Math.PI), Math.min(from + 0.8, Math.PI));
      g.stroke();
    }
    g.fillStyle = "#4a2918";
    g.beginPath(); g.ellipse(MIDDLE, top, lip, lip * 0.16, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#d1966c";
    g.lineWidth = 3;
    g.stroke();
  }

  let visible = true, frameId = 0;
  function spin() {
    turn += 0.09;
    if (goal) {
      clay = clay.map((r, k) => r + (goal[k] - r) * 0.14);
      if (clay.every((r, k) => Math.abs(goal[k] - r) < 0.5)) goal = null;
    }
    draw();
    frameId = visible ? requestAnimationFrame(spin) : 0;
  }
  if (!still) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frameId) frameId = requestAnimationFrame(spin);
    }).observe(canvas);
    frameId = requestAnimationFrame(spin);
  }
  draw();

  /* ---------- hands on the clay ---------- */
  let shaping = false;
  function press(e) {
    const box = canvas.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width * 400, y = (e.clientY - box.top) / box.height * 420;
    const at = (BASE - y) / STEP;
    if (at < -1 || at > RINGS) return;
    const ring = Math.max(0, Math.min(RINGS - 1, Math.round(at)));
    const want = Math.max(24, Math.min(150, Math.abs(x - MIDDLE)));
    // only a hand near the wall moves it
    if (Math.abs(want - clay[ring]) > 60) return;
    goal = null;
    clay = clay.map((r, k) => r + (want - r) * 0.45 * Math.exp(-((k - ring) ** 2) / 12));
    if (still) draw();
  }
  canvas.addEventListener("pointerdown", e => {
    shaping = true;
    canvas.setPointerCapture(e.pointerId);
    press(e);
  });
  canvas.addEventListener("pointermove", e => shaping && press(e));
  for (const type of ["pointerup", "pointercancel"]) canvas.addEventListener(type, () => (shaping = false));

  Object.keys(SHAPES).forEach(name => {
    const button = make("button", "", name);
    button.type = "button";
    button.addEventListener("click", () => {
      if (still) { clay = profile(SHAPES[name]); draw(); }
      else goal = profile(SHAPES[name]);
    });
    $("shapes").append(button);
  });

  /* ---------- the kiln and the shelf ---------- */
  // the fired pot: the same outline, in terracotta, with a painted band
  function fired(rings, paint, id) {
    const left = rings.map((r, k) => `${MIDDLE - r},${BASE - k * STEP}`);
    const right = rings.map((r, k) => `${MIDDLE + r},${BASE - k * STEP}`).reverse();
    const outline = `M${left.join("L")}L${right.join("L")}Z`;
    const top = BASE - (RINGS - 1) * STEP;
    return `<svg viewBox="45 112 310 244" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><clipPath id="${id}"><path d="${outline}"/></clipPath><path d="${outline}" fill="#c9582c"/><g clip-path="url(#${id})"><rect x="40" y="208" width="320" height="34" fill="${paint}"/><path d="M40 196H360M40 254H360" stroke="${paint}" stroke-width="5"/><path d="M40 225l16-13 16 13 16-13 16 13 16-13 16 13 16-13 16 13 16-13 16 13 16-13 16 13 16-13 16 13 16-13 16 13 16-13 16 13 16-13 16 13" fill="none" stroke="#8a2f14" stroke-width="5"/><rect x="232" y="100" width="130" height="260" fill="#000" opacity=".18"/></g><ellipse cx="${MIDDLE}" cy="${top}" rx="${rings[RINGS - 1]}" ry="${rings[RINGS - 1] * 0.16}" fill="#5a2410" stroke="#e8825a" stroke-width="5"/></svg>`;
  }

  function fire(item) {
    item.pot = clay.slice();
    item.slot.querySelector(".place").innerHTML = fired(item.pot, item.paint, "pot" + item.i);
    item.slot.classList.add("full");
    item.slot.setAttribute("aria-label", `Your pot for ${item.short}`);
    canvas.classList.remove("firing");
    void canvas.offsetWidth;
    canvas.classList.add("firing");
    read(item);
    status();
  }

  function status() {
    const made = items.filter(i => i.pot).length;
    $("count").textContent = made === 0 ? "Six empty places. Each pot you fire fills one."
      : made < 6 ? `${made} of 6 fired.` : "A full shelf. That's the whole story.";
    $("fire").textContent = made < 6 ? "Fire this pot" : "Clear the shelf";
  }

  function read(item) {
    items.forEach(i => i.slot.setAttribute("aria-pressed", i === item));
    const parts = [make("p", "tools", item.tools), make("h2", "", item.title)];
    if (item.i === 0) {
      const img = make("img");
      img.src = "../../me.jpg";
      img.alt = ME.name;
      parts.unshift(img);
    }
    if (item.figure) {
      const figure = make("p", "figure", " " + item.unit);
      figure.prepend(make("b", "", item.figure));
      parts.push(figure);
    }
    parts.push(make("p", "", item.story));
    $("card").replaceChildren(...parts);
  }

  function welcome() {
    $("card").replaceChildren(make("p", "wait", "Shape the clay, then fire it. Each pot comes out of the kiln carrying a story."));
  }

  items.forEach(item => {
    const slot = make("button", "slot");
    slot.type = "button";
    slot.setAttribute("aria-label", `Fire a pot for ${item.short}`);
    slot.append(make("span", "place"), make("span", "label", item.short));
    slot.addEventListener("click", () => (item.pot ? read(item) : fire(item)));
    item.slot = slot;
    $("shelf").append(slot);
  });

  $("fire").addEventListener("click", () => {
    const next = items.find(i => !i.pot);
    if (next) {
      fire(next);
      if (matchMedia("(max-width: 860px)").matches) $("card").scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
      return;
    }
    items.forEach(item => {
      item.pot = null;
      item.slot.querySelector(".place").replaceChildren();
      item.slot.classList.remove("full");
      item.slot.setAttribute("aria-pressed", "false");
      item.slot.setAttribute("aria-label", `Fire a pot for ${item.short}`);
    });
    welcome();
    status();
  });
  welcome();
  status();

  ME.journey.forEach(stop => {
    const item = make("li");
    item.append(make("h3", "", stop.place), make("p", "when", stop.when), make("p", "", stop.what));
    $("layers").append(item);
  });

  $("form").addEventListener("submit", e => {
    e.preventDefault();
    const body = $("note").value.trim();
    location.href = `mailto:${ME.email}?subject=${encodeURIComponent("A commission for the potter")}&body=${encodeURIComponent(body)}`;
    $("sent").textContent = `Order taken. If no email app opened, send it to ${ME.email}.`;
  });
})();
