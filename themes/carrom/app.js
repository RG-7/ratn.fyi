/* Carrom. Six coins, four pockets, one striker; each coin pocketed tells a story. */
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

  const me = { short: "The queen: me", title: ME.name, tools: "The red one",
    story: "Associate Software Developer at Walker Digital Table Systems. I grew up in Samastipur, Bihar, and studied in Longowal and Patiala. I like building things that people actually use." };
  const items = [me, ...ME.projects];

  /* ---------- the table ---------- */
  const canvas = $("board"), ctx = canvas.getContext("2d");
  const LOW = 40, HIGH = 560, POCKET = 38, BASE = 470;
  const POCKETS = [[LOW + 20, LOW + 20], [HIGH - 20, LOW + 20], [LOW + 20, HIGH - 20], [HIGH - 20, HIGH - 20]];
  const striker = { x: 300, y: BASE, vx: 0, vy: 0, r: 22, m: 1.7 };
  let coins = [], moving = false, pull = null;

  function rack() {
    // the queen in the middle, five around her
    coins = items.map((item, i) => {
      const a = (i - 1) * Math.PI * 2 / 5 - Math.PI / 2, d = i ? 38 : 0;
      return { x: 300 + Math.cos(a) * d, y: 300 + Math.sin(a) * d, vx: 0, vy: 0, r: 18, m: 1, i, out: false };
    });
    coins.forEach(c => items[c.i].button.classList.remove("gone"));
    moving = false;
    spot();
  }
  function spot() {
    Object.assign(striker, { x: +$("place").value, y: BASE, vx: 0, vy: 0, out: false });
    draw();
  }

  /* ---------- the story card ---------- */
  function tell(i, how) {
    const item = items[i];
    items.forEach((it, j) => it.button.setAttribute("aria-pressed", j === i));
    const parts = [make("p", "tools", how ? `${how} · ${item.tools}` : item.tools), make("h2", "", item.title)];
    if (item.figure) {
      const figure = make("p", "figure", " " + item.unit);
      figure.prepend(make("b", "", item.figure));
      parts.push(figure);
    }
    parts.push(make("p", "", item.story));
    $("card").replaceChildren(...parts);
  }
  function note(title, text) {
    $("card").replaceChildren(make("h2", "", title), make("p", "", text));
  }

  items.forEach((item, i) => {
    const button = make("button", i ? (i % 2 ? "white" : "black") : "queen", item.short);
    button.type = "button";
    button.addEventListener("click", () => tell(i));
    item.button = button;
    const li = make("li");
    li.append(button);
    $("coins").append(li);
  });

  /* ---------- movement ---------- */
  function strike(angle, speed) {
    if (moving) return;
    striker.vx = Math.cos(angle) * speed;
    striker.vy = Math.sin(angle) * speed;
    moving = true;
    requestAnimationFrame(run);
  }

  function collide(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = a.r + b.r;
    if (d >= min || d === 0) return;
    const nx = dx / d, ny = dy / d, ia = 1 / a.m, ib = 1 / b.m, push = (min - d) / (ia + ib);
    a.x -= nx * push * ia; a.y -= ny * push * ia;
    b.x += nx * push * ib; b.y += ny * push * ib;
    const closing = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (closing >= 0) return;
    const j = -1.92 * closing / (ia + ib);
    a.vx -= j * nx * ia; a.vy -= j * ny * ia;
    b.vx += j * nx * ib; b.vy += j * ny * ib;
  }

  function step() {
    const bodies = [striker, ...coins].filter(b => !b.out);
    for (let sub = 0; sub < 4; sub++) {
      for (const b of bodies) {
        if (b.out) continue;
        b.x += b.vx / 4;
        b.y += b.vy / 4;
        if (POCKETS.some(([px, py]) => Math.hypot(b.x - px, b.y - py) < POCKET)) { sink(b); continue; }
        if (b.x < LOW + b.r) { b.x = LOW + b.r; b.vx = Math.abs(b.vx) * 0.75; }
        if (b.x > HIGH - b.r) { b.x = HIGH - b.r; b.vx = -Math.abs(b.vx) * 0.75; }
        if (b.y < LOW + b.r) { b.y = LOW + b.r; b.vy = Math.abs(b.vy) * 0.75; }
        if (b.y > HIGH - b.r) { b.y = HIGH - b.r; b.vy = -Math.abs(b.vy) * 0.75; }
      }
      for (let i = 0; i < bodies.length; i++)
        for (let j = i + 1; j < bodies.length; j++)
          if (!bodies[i].out && !bodies[j].out) collide(bodies[i], bodies[j]);
    }
    // the powdered board slows everything down
    let busy = false;
    for (const b of bodies) {
      b.vx *= 0.982;
      b.vy *= 0.982;
      if (Math.hypot(b.vx, b.vy) < 0.12) b.vx = b.vy = 0;
      else if (!b.out) busy = true;
    }
    return busy;
  }

  function sink(b) {
    b.out = true;
    b.vx = b.vy = 0;
    if (b === striker) return;
    items[b.i].button.classList.add("gone");
    tell(b.i, "Pocketed");
  }

  // a fixed 60 steps a second, whatever the screen refreshes at
  let last = 0, owed = 0;
  function run(now) {
    owed += last ? Math.min(100, now - last) : 1000 / 60;
    last = now;
    let busy = true;
    while (owed >= 1000 / 60 && busy) { busy = step(); owed -= 1000 / 60; }
    draw();
    if (busy) return requestAnimationFrame(run);
    last = owed = 0;
    moving = false;
    const foul = striker.out;
    const left = coins.filter(c => !c.out).length;
    if (!left) note("Board cleared", "You've pocketed all six. Set them again, or send that challenge below.");
    else if (foul) note("Foul!", "The striker went in. It's back on your line.");
    spot();
  }

  /* ---------- drawing ---------- */
  function circle(x, y, r, fill, stroke, width) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width || 1; ctx.stroke(); }
  }
  function line(x1, y1, x2, y2, colour, width) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function draw() {
    ctx.fillStyle = "#4a2410";
    ctx.fillRect(0, 0, 600, 600);
    ctx.fillStyle = "#f0cd92";
    ctx.fillRect(LOW, LOW, HIGH - LOW, HIGH - LOW);
    // grain in the plywood
    for (let y = LOW + 7; y < HIGH; y += 13) line(LOW, y, HIGH, y + ((y * 7) % 9) - 4, "rgba(150,95,40,.13)", 2);
    ctx.save();
    for (let side = 0; side < 4; side++) {
      line(170, BASE - 14, 430, BASE - 14, "#3b2413", 1.5);
      line(170, BASE + 14, 430, BASE + 14, "#3b2413", 4);
      for (const x of [170, 430]) circle(x, BASE, 14, "#b8321f", "#3b2413", 1.5);
      line(105, 495, 205, 395, "#3b2413", 1.2);
      circle(205, 395, 10, null, "#b8321f", 2);
      ctx.translate(300, 300);
      ctx.rotate(Math.PI / 2);
      ctx.translate(-300, -300);
    }
    ctx.restore();
    circle(300, 300, 66, null, "#3b2413", 1.5);
    circle(300, 300, 58, null, "#b8321f", 3);
    for (const [x, y] of POCKETS) circle(x, y, 30, "#140b05", "#8a5a2b", 5);

    if (pull && !moving) {
      const dx = striker.x - pull.x, dy = striker.y - pull.y, d = Math.hypot(dx, dy) || 1;
      const reach = Math.min(d, 130) * 1.8;
      ctx.setLineDash([8, 8]);
      line(striker.x, striker.y, striker.x + dx / d * reach, striker.y + dy / d * reach, "#1d4ed8", 3);
      ctx.setLineDash([]);
      line(striker.x, striker.y, pull.x, pull.y, "rgba(184,50,31,.7)", 5);
    } else if (!moving) {
      const a = (+$("aim").value - 90) * Math.PI / 180, reach = 40 + +$("power").value;
      ctx.setLineDash([6, 8]);
      line(striker.x, striker.y, striker.x + Math.cos(a) * reach, striker.y + Math.sin(a) * reach, "rgba(29,78,216,.7)", 2.5);
      ctx.setLineDash([]);
    }

    for (const c of coins) {
      if (c.out) continue;
      const [face, ring] = c.i === 0 ? ["#c3242b", "#ffd1c4"] : c.i % 2 ? ["#fff6df", "#a8845a"] : ["#2b1d14", "#b89878"];
      circle(c.x + 2, c.y + 3, c.r, "rgba(60,30,5,.35)");
      circle(c.x, c.y, c.r, face, "#2b1d14", 1.5);
      circle(c.x, c.y, c.r * 0.64, null, ring, 2);
      circle(c.x, c.y, c.r * 0.28, null, ring, 1.5);
    }
    if (!striker.out) {
      circle(striker.x + 3, striker.y + 4, striker.r, "rgba(60,30,5,.35)");
      circle(striker.x, striker.y, striker.r, "#e7f0ff", "#1d4ed8", 3);
      circle(striker.x, striker.y, 11, null, "#1d4ed8", 2);
      circle(striker.x, striker.y, 4, "#c3242b");
    }
  }

  /* ---------- controls ---------- */
  const where = e => {
    const box = canvas.getBoundingClientRect();
    return { x: (e.clientX - box.left) * 600 / box.width, y: (e.clientY - box.top) * 600 / box.height };
  };
  canvas.addEventListener("pointerdown", e => {
    if (moving) return;
    canvas.setPointerCapture(e.pointerId);
    pull = where(e);
    draw();
  });
  canvas.addEventListener("pointermove", e => {
    if (!pull) return;
    pull = where(e);
    draw();
  });
  canvas.addEventListener("pointerup", e => {
    if (!pull) return;
    const at = where(e), dx = striker.x - at.x, dy = striker.y - at.y, d = Math.hypot(dx, dy);
    pull = null;
    if (d > 28) strike(Math.atan2(dy, dx), Math.min(d, 130) / 130 * 28);
    else draw();
  });
  canvas.addEventListener("pointercancel", () => { pull = null; draw(); });

  $("place").addEventListener("input", () => { if (!moving) spot(); });
  for (const id of ["aim", "power"]) $(id).addEventListener("input", () => { if (!moving) draw(); });
  $("strike").addEventListener("click", () => strike((+$("aim").value - 90) * Math.PI / 180, +$("power").value / 100 * 28));
  $("rack").addEventListener("click", () => {
    if (moving) return;
    rack();
    note("Board set", "Six coins in the middle. Your strike.");
  });

  rack();
  note("Your strike", "Pocket a coin to read what it is. The red queen is me; the other five are things I've built.");

  ME.journey.forEach((stop, i) => {
    const item = make("li");
    item.append(make("span", "when", stop.when), make("h3", "", `Board ${i + 1}: ${stop.place}`), make("p", "", stop.what));
    $("rounds").append(item);
  });

  $("form").addEventListener("submit", e => {
    e.preventDefault();
    const body = $("note").value.trim();
    location.href = `mailto:${ME.email}?subject=${encodeURIComponent("A game of carrom?")}&body=${encodeURIComponent(body)}`;
    $("sent").textContent = `Challenge sent your way. If no email app opened, send it to ${ME.email}.`;
  });
})();
