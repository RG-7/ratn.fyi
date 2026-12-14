/* "Meter Down": an auto-rickshaw, three lanes, six fares. Each fare is a part of the story. */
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

  const me = { short: "Player one", title: ME.name, tools: "Your driver today",
    story: "Associate Software Developer at Walker Digital Table Systems. I grew up in Samastipur, Bihar, and studied in Longowal and Patiala. I like building things that people actually use." };
  const COLOURS = ["#ff5d73", "#ffd23f", "#4ee1a0", "#57c7ff", "#c792ff", "#ff9f45"];
  const fares = [me, ...ME.projects].map((item, i) => ({ ...item, i, colour: COLOURS[i], got: false }));

  /* ---------- the cards ---------- */
  function open(fare) {
    fares.forEach(f => f.button.setAttribute("aria-pressed", f === fare));
    const parts = [make("p", "tools", fare.tools), make("h2", "", fare.title)];
    if (fare.i === 0) {
      const img = make("img");
      img.src = "../../me.jpg";
      img.alt = ME.name;
      parts.unshift(img);
    }
    if (fare.figure) {
      const figure = make("p", "figure", " " + fare.unit);
      figure.prepend(make("b", "", fare.figure));
      parts.push(figure);
    }
    parts.push(make("p", "", fare.story));
    $("card").replaceChildren(...parts);
  }

  fares.forEach(fare => {
    const button = make("button", "", fare.short);
    button.type = "button";
    button.style.setProperty("--c", fare.colour);
    button.addEventListener("click", () => {
      open(fare);
      if (matchMedia("(max-width: 800px)").matches) $("card").scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
    });
    fare.button = button;
    $("fares").append(button);
  });
  open(me);

  /* ---------- the game ---------- */
  const canvas = $("screen"), g = canvas.getContext("2d");
  const LANES = [90, 180, 270], CAR_Y = 396;
  let state = "title", lane = 1, x = 180, road = 0, things = [], wait = 0, wave = 0, bumps = 0, shake = 0, toast = null, frameId = 0, before = 0;

  const PIXEL = '"Press Start 2P", monospace';
  function text(words, px, py, size, colour) {
    g.font = `${size}px ${PIXEL}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#000";
    g.fillText(words, px + 2, py + 2);
    g.fillStyle = colour;
    g.fillText(words, px, py);
  }
  const box = (px, py, w, h, colour) => { g.fillStyle = colour; g.fillRect(px, py, w, h); };

  function auto(px, py) {
    box(px - 26, py + 24, 12, 18, "#111");
    box(px + 14, py + 24, 12, 18, "#111");
    box(px - 5, py - 46, 10, 16, "#111");
    box(px - 24, py - 14, 48, 50, "#1f8a4c");
    box(px - 16, py - 34, 32, 22, "#1f8a4c");
    box(px - 28, py - 6, 56, 30, "#ffd23f");
    box(px - 22, py - 2, 44, 20, "#f2b90c");
    box(px - 14, py - 30, 28, 14, "#9fe4ff");
    box(px - 20, py + 30, 10, 6, "#ff4b4b");
    box(px + 10, py + 30, 10, 6, "#ff4b4b");
  }

  // a person waving from the roadside end of a lane
  function person(px, py, colour, lift) {
    g.fillStyle = colour;
    g.globalAlpha = 0.25;
    g.beginPath();
    g.arc(px, py, 30, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;
    box(px - 7, py - 24, 14, 14, "#e8a878");
    box(px - 10, py - 9, 20, 22, colour);
    box(px - 9, py + 13, 7, 12, "#e9e9f5");
    box(px + 2, py + 13, 7, 12, "#e9e9f5");
    box(px + 10, py - 20 - lift, 5, 14, "#e8a878");
  }

  function draw(now) {
    g.save();
    if (shake > 0) g.translate(Math.sin(now / 18) * shake * 20, 0);
    box(-20, 0, 400, 480, "#1b1440");
    box(45, 0, 270, 480, "#3a3a4d");
    box(41, 0, 4, 480, "#ffd23f");
    box(315, 0, 4, 480, "#ffd23f");
    for (let y = -60; y < 480; y += 60) {
      box(133, y + road, 4, 30, "#d9d9e8");
      box(223, y + road, 4, 30, "#d9d9e8");
    }
    // stalls and trees along the sides
    for (let i = -1; i < 5; i++) {
      const y = i * 120 + (road * 2) % 120;
      box(8, y, 24, 30, "#c2477a");
      box(4, y - 6, 32, 8, "#ffd23f");
      box(330, y + 70, 8, 16, "#7a4a2a");
      box(322, y + 44, 24, 28, "#2f9d5c");
    }
    for (const t of things) {
      const px = LANES[t.lane];
      if (t.fare) {
        person(px, t.y, t.fare.colour, Math.floor(now / 250) % 2 * 4);
        text(t.fare.short.toUpperCase(), px, t.y - 40, 7, "#fff");
      } else {
        g.fillStyle = "#15151f";
        g.beginPath();
        g.ellipse(px, t.y, 27, 14, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = "#6b6b80";
        g.lineWidth = 3;
        g.stroke();
      }
    }
    auto(x, CAR_Y);
    g.restore();

    const got = fares.filter(f => f.got).length;
    box(0, 0, 360, 30, "rgba(0,0,0,.65)");
    text(`FARES ${got}/6`, 70, 16, 9, "#4ee1a0");
    text(`BUMPS ${bumps}`, 290, 16, 9, "#ff5d73");
    if (toast && now < toast.until) {
      box(20, 60, 320, 56, "rgba(0,0,0,.8)");
      text(toast.line, 180, 78, 9, toast.colour);
      text(toast.sub, 180, 100, 8, "#fff");
    }
    if (state !== "playing") {
      box(0, 30, 360, 450, "rgba(10,6,30,.72)");
      if (state === "title") {
        text("METER", 180, 160, 30, "#ffd23f");
        text("DOWN", 180, 204, 30, "#ff5d73");
        text("PICK UP ALL 6 FARES", 180, 256, 10, "#fff");
        text("PRESS START", 180, 292, 11, "#4ee1a0");
        auto(180, 380);
      } else if (state === "paused") {
        text("PAUSED", 180, 210, 22, "#ffd23f");
        text("PRESS START", 180, 260, 11, "#4ee1a0");
      } else {
        text("ALL FARES", 180, 170, 22, "#ffd23f");
        text("DROPPED HOME", 180, 210, 18, "#ffd23f");
        text(`BUMPS: ${bumps}`, 180, 260, 12, "#fff");
        text("START TO DRIVE AGAIN", 180, 300, 9, "#4ee1a0");
      }
    }
  }

  function spawn() {
    wave++;
    const next = fares.find(f => !f.got && !things.some(t => t.fare === f));
    const at = Math.floor(Math.random() * 3);
    if (next && wave % 2 === 0) things.push({ lane: at, y: -40, fare: next });
    else things.push({ lane: at, y: -40 });
  }

  function step(now) {
    const dt = Math.min(0.05, (now - before) / 1000);
    before = now;
    const speed = (150 + fares.filter(f => f.got).length * 14) * (shake > 0 ? 0.45 : 1);
    road = (road + speed * dt) % 60;
    shake = Math.max(0, shake - dt);
    x += (LANES[lane] - x) * Math.min(1, dt * 14);
    wait -= dt;
    if (wait <= 0) { spawn(); wait = 1.05; }
    for (const t of things) {
      t.y += speed * dt;
      if (t.done || t.lane !== lane || Math.abs(t.y - CAR_Y) > 34) continue;
      t.done = true;
      if (t.fare) {
        t.fare.got = true;
        t.fare.button.classList.add("got");
        open(t.fare);
        toast = { line: `PICKED UP!`, sub: t.fare.short.toUpperCase(), colour: t.fare.colour, until: now + 1500 };
      } else {
        bumps++;
        shake = 0.45;
        toast = { line: "POTHOLE!", sub: "WATCH THE ROAD", colour: "#ff5d73", until: now + 900 };
      }
    }
    things = things.filter(t => t.y < 520 && !(t.done && t.fare));
    if (fares.every(f => f.got)) set("won");
    draw(now);
    if (state === "playing") frameId = requestAnimationFrame(step);
  }

  function set(next) {
    state = next;
    $("start").textContent = next === "playing" ? "PAUSE" : "START";
    cancelAnimationFrame(frameId);
    if (next === "playing") {
      before = performance.now();
      frameId = requestAnimationFrame(step);
    } else draw(performance.now());
  }

  $("start").addEventListener("click", () => {
    if (state === "playing") return set("paused");
    if (state === "won") {
      fares.forEach(f => { f.got = false; f.button.classList.remove("got"); });
      things = []; bumps = 0; wave = 0; wait = 0; toast = null;
    }
    set("playing");
    canvas.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
  });

  const steer = d => {
    lane = Math.max(0, Math.min(2, lane + d));
    if (state !== "playing") { x = LANES[lane]; draw(performance.now()); }
  };
  $("left").addEventListener("click", () => steer(-1));
  $("right").addEventListener("click", () => steer(1));
  canvas.addEventListener("pointerdown", e => {
    if (state !== "playing") return;
    const r = canvas.getBoundingClientRect();
    steer(e.clientX - r.left < r.width / 2 ? -1 : 1);
  });
  addEventListener("keydown", e => {
    if (e.target.closest("textarea")) return;
    const d = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
    if (d) { e.preventDefault(); steer(d); }
    if (e.key === "Escape" && state === "playing") set("paused");
  });
  // stop the auto when the screen is out of sight
  new IntersectionObserver(([entry]) => { if (!entry.isIntersecting && state === "playing") set("paused"); }, { threshold: 0.3 }).observe(canvas);
  document.addEventListener("visibilitychange", () => { if (document.hidden && state === "playing") set("paused"); });

  draw(0);
  document.fonts.load(`10px ${PIXEL}`).then(() => draw(performance.now()));

  ME.journey.forEach((stop, i) => {
    const item = make("li");
    item.append(make("span", "lvl", `LEVEL ${i + 1}`), make("h3", "", stop.place), make("p", "when", stop.when), make("p", "", stop.what));
    $("levels").append(item);
  });

  $("form").addEventListener("submit", e => {
    e.preventDefault();
    const body = $("note").value.trim();
    location.href = `mailto:${ME.email}?subject=${encodeURIComponent("A message for player one")}&body=${encodeURIComponent(body)}`;
    $("sent").textContent = `Coin accepted. If no email app opened, send it to ${ME.email}.`;
  });
})();
