/* Rain outside, mist on the glass. Wipe it with a finger; tap the boats going past. */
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
  const glass = $("glass"), fog = $("fog"), rain = $("rain");
  const fogPaint = fog.getContext("2d"), rainPaint = rain.getContext("2d");
  // where the glass has been wiped, kept apart so the mist can creep back
  const wiped = document.createElement("canvas"), wipe = wiped.getContext("2d");
  let w = 0, h = 0, drops = [], last = null;

  function rub(x, y, from, size) {
    wipe.lineCap = wipe.lineJoin = "round";
    wipe.strokeStyle = "rgba(0,0,0,.95)";
    wipe.lineWidth = size;
    wipe.beginPath();
    wipe.moveTo(from ? from.x : x, from ? from.y : y);
    wipe.lineTo(x + 0.1, y);
    wipe.stroke();
  }

  // a greeting already written in the mist
  function greet() {
    wipe.font = `700 ${Math.min(w * 0.1, 64)}px Kalam, cursive`;
    wipe.textAlign = "center";
    wipe.fillStyle = "#000";
    wipe.fillText("नमस्ते, I'm Ratn", w / 2, h * 0.24);
  }

  function misted() {
    fogPaint.globalCompositeOperation = "source-over";
    fogPaint.clearRect(0, 0, w, h);
    const mist = fogPaint.createLinearGradient(0, 0, 0, h);
    mist.addColorStop(0, "rgba(214,228,232,.82)");
    mist.addColorStop(0.55, "rgba(214,228,232,.62)");
    mist.addColorStop(1, "rgba(214,228,232,.12)");
    fogPaint.fillStyle = mist;
    fogPaint.fillRect(0, 0, w, h);
    fogPaint.globalCompositeOperation = "destination-out";
    fogPaint.drawImage(wiped, 0, 0);
  }

  function size() {
    if (glass.clientWidth === w && glass.clientHeight === h) return;
    w = glass.clientWidth;
    h = glass.clientHeight;
    for (const c of [fog, rain, wiped]) { c.width = w; c.height = h; }
    drops = Array.from({ length: Math.round(w / 5) }, () => ({ x: Math.random() * w, y: Math.random() * h, len: 10 + Math.random() * 18, speed: 7 + Math.random() * 8 }));
    greet();
    misted();
    pour();
  }

  function pour() {
    rainPaint.clearRect(0, 0, w, h);
    rainPaint.strokeStyle = "rgba(225,240,245,.55)";
    rainPaint.lineWidth = 1.2;
    rainPaint.beginPath();
    for (const d of drops) {
      rainPaint.moveTo(d.x, d.y);
      rainPaint.lineTo(d.x - d.len * 0.2, d.y + d.len);
      d.y += d.speed;
      d.x -= d.speed * 0.2;
      if (d.y > h) { d.y = -d.len; d.x = Math.random() * (w + 80); }
    }
    rainPaint.stroke();
  }

  let tick = 0;
  function loop() {
    pour();
    if (++tick % 12 === 0) {
      wipe.globalCompositeOperation = "destination-out";
      wipe.fillStyle = "rgba(0,0,0,.012)";
      wipe.fillRect(0, 0, w, h);
      wipe.globalCompositeOperation = "source-over";
      misted();
    }
    requestAnimationFrame(loop);
  }

  function touch(e) {
    const box = glass.getBoundingClientRect();
    const at = { x: e.clientX - box.left, y: e.clientY - box.top };
    rub(at.x, at.y, last, e.pointerType === "mouse" ? 54 : 46);
    last = at;
    misted();
  }
  glass.addEventListener("pointerdown", touch);
  glass.addEventListener("pointermove", touch);
  for (const type of ["pointerleave", "pointerup", "pointercancel"])
    glass.addEventListener(type, () => (last = null));
  $("clear").addEventListener("click", () => {
    wipe.fillStyle = "#000";
    wipe.fillRect(0, 0, w, h);
    misted();
  });

  /* ---------- the paper boats ---------- */
  const me = { short: "About me", title: ME.name, tools: "Started raining, started writing",
    story: "Associate Software Developer at Walker Digital Table Systems. I grew up in Samastipur, Bihar, and studied in Longowal and Patiala. I like building things that people actually use." };
  const items = [me, ...ME.projects];
  const COLOURS = ["#e8503a", "#fdf6e3", "#f2c14e", "#8fd0c4", "#f5a6b8", "#b9a5e8"];
  // [left %, top %] on a wide window, then on a tall one
  const WIDE = [[12, 74], [28, 86], [43, 73], [58, 86], [73, 74], [88, 85]];
  const TALL = [[18, 72], [50, 76], [82, 72], [22, 89], [54, 91], [83, 87]];

  items.forEach((item, i) => {
    const boat = make("button", "boat");
    boat.type = "button";
    boat.setAttribute("aria-label", item.title);
    boat.innerHTML = `<svg viewBox="0 0 100 70" aria-hidden="true"><path d="M50 4L76 44H24Z" fill="${COLOURS[i]}"/><path d="M50 4V44H24Z" fill="#000" opacity=".12"/><path d="M4 40L26 44H74L96 40L78 66H22Z" fill="${COLOURS[i]}"/><path d="M4 40L50 52L96 40L78 66H22Z" fill="#000" opacity=".1"/><path d="M50 4L76 44L96 40L78 66H22L4 40L24 44Z" fill="none" stroke="#3a2a1a" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
    boat.append(make("span", "", item.short));
    boat.style.setProperty("--x", WIDE[i][0] + "%");
    boat.style.setProperty("--y", WIDE[i][1] + "%");
    boat.style.setProperty("--tx", TALL[i][0] + "%");
    boat.style.setProperty("--ty", TALL[i][1] + "%");
    boat.style.animationDelay = -i * 0.7 + "s";
    boat.addEventListener("click", () => read(i, true));
    item.boat = boat;
    $("boats").append(boat);
  });

  function read(i, fromClick) {
    const item = items[i];
    items.forEach((it, j) => it.boat.setAttribute("aria-pressed", j === i));
    const parts = [make("p", "tools", item.tools), make("h2", "", item.title)];
    if (item.figure) {
      const figure = make("p", "figure", " " + item.unit);
      figure.prepend(make("b", "", item.figure));
      parts.push(figure);
    }
    parts.push(make("p", "", item.story));
    $("note-card").replaceChildren(...parts);
    if (fromClick) $("note-card").scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
  }
  read(0);

  ME.journey.forEach(stop => {
    const item = make("li");
    item.append(make("span", "when", stop.when), make("h3", "", stop.place), make("p", "", stop.what));
    $("rains").append(item);
  });

  $("form").addEventListener("submit", e => {
    e.preventDefault();
    const body = $("note").value.trim();
    location.href = `mailto:${ME.email}?subject=${encodeURIComponent("A paper boat for you")}&body=${encodeURIComponent(body)}`;
    $("sent").textContent = `It's floating. If no email app opened, send it to ${ME.email}.`;
  });

  addEventListener("resize", size);
  size();
  // write the greeting again once its font has arrived
  document.fonts.ready.then(() => {
    wipe.clearRect(0, 0, w, h);
    greet();
    misted();
  });
  if (!still) requestAnimationFrame(loop);
})();
