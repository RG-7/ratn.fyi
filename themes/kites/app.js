/* An evening of kite flying. Six kites, each with a paper ribbon that trails in the wind. */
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
  const svg = (tag, attrs, parent) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const key in attrs) el.setAttribute(key, attrs[key]);
    parent.append(el);
    return el;
  };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const narrow = matchMedia("(max-width: 760px)");
  const sky = $("sky"), strings = $("strings"), flyer = $("flyer"), tag = $("tag");

  /* ---------- the paper on each kite ---------- */
  const PAPER = {
    rings: (a, b) => `<path fill="${a}" d="M0 0H200V200H0Z"/><circle cx="100" cy="100" r="44" fill="${b}"/><circle cx="100" cy="100" r="27" fill="${a}"/><circle cx="100" cy="100" r="12" fill="${b}"/>`,
    halves: (a, b) => `<path fill="${a}" d="M0 0H100V200H0Z"/><path fill="${b}" d="M100 0H200V200H100Z"/><circle cx="66" cy="100" r="17" fill="${b}"/><circle cx="134" cy="100" r="17" fill="${a}"/>`,
    chevron: (a, b) => `<path fill="${a}" d="M0 0H200V200H0Z"/><path fill="${b}" d="M0 62L100 128L200 62V104L100 170L0 104Z"/>`,
    cap: (a, b) => `<path fill="${a}" d="M0 0H200V200H0Z"/><path fill="${b}" d="M0 0H200V96Q100 40 0 96Z"/><path fill="${b}" d="M100 112L136 196H64Z"/>`,
    checks: (a, b) => `<path fill="${a}" d="M0 0H200V200H0Z"/><path fill="${b}" d="M100 0H200V100H100ZM0 100H100V200H0Z"/>`
  };
  function kiteSvg(i, paper, a, b) {
    const shape = "M100 6Q146 62 194 100Q146 134 100 192Q54 134 6 100Q54 62 100 6Z";
    const face = paper === "photo"
      ? `<image href="../../me.jpg" x="-8" y="-6" width="216" height="196" preserveAspectRatio="xMidYMid slice"/>`
      : PAPER[paper](a, b);
    return `<svg viewBox="0 0 200 230" aria-hidden="true">
      <defs><clipPath id="clip${i}"><path d="${shape}"/></clipPath>
      <linearGradient id="light${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3a0f3a" stop-opacity=".28"/></linearGradient></defs>
      <g clip-path="url(#clip${i})">${face}<path fill="url(#light${i})" d="M0 0H200V230H0Z"/></g>
      <path d="M100 8V190M8 100Q100 2 192 100" fill="none" stroke="#3b1f14" stroke-width="2.6" opacity=".75"/>
      <path d="${shape}" fill="none" stroke="#2a1030" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M100 188L80 224Q100 214 120 224Z" fill="${b}" stroke="#2a1030" stroke-width="2"/></svg>`;
  }

  const me = { short: "that's me", title: ME.name, tools: "The one flying the others",
    story: "Associate Software Developer at Walker Digital Table Systems, from Samastipur, Bihar." };
  // desktop and phone places: [x, y] as shares of the sky, then width in px
  const LOOK = [
    { paper: "photo", a: "#fff", b: "#ff5a5f", at: [0.69, 0.27, 196], small: [0.6, 0.33, 128] },
    { paper: "rings", a: "#c8102e", b: "#ffd23f", at: [0.19, 0.6, 138], small: [0.19, 0.46, 92] },
    { paper: "halves", a: "#0f8b8d", b: "#fff1d0", at: [0.45, 0.47, 108], small: [0.82, 0.49, 82] },
    { paper: "chevron", a: "#2f7d32", b: "#ffb000", at: [0.89, 0.53, 122], small: [0.17, 0.7, 80] },
    { paper: "cap", a: "#ff6b1a", b: "#4b1d78", at: [0.73, 0.66, 100], small: [0.82, 0.71, 74] },
    { paper: "checks", a: "#1d4ed8", b: "#ff7ab6", at: [0.34, 0.72, 86], small: [0.5, 0.6, 70] }
  ];

  let held = null;          // the kite brought close
  let wind = 0, gust = 0;   // the pointer stirs the air

  const kites = [me, ...ME.projects].map((item, i) => {
    const look = LOOK[i];
    const el = make("button", "kite");
    el.type = "button";
    el.setAttribute("aria-label", item.title);
    el.innerHTML = kiteSvg(i, look.paper, look.a, look.b);
    el.append(make("span", "", item.short));
    $("kites").append(el);
    const line = svg("path", { class: "thread" }, strings);
    const ribbon = svg("path", { class: "ribbon", stroke: look.b }, strings);
    const kite = { item, look, el, line, ribbon, seed: i * 2.3, x: 0, y: 0, w: 0, home: null, moved: false, dragged: false, tail: [] };

    el.addEventListener("click", () => {
      if (kite.dragged) { kite.dragged = false; return; }
      hold(kite);
    });
    el.addEventListener("pointerdown", e => {
      if (held) return;
      const from = { x: e.clientX, y: e.clientY, kx: kite.home.x, ky: kite.home.y };
      kite.dragged = false;
      el.setPointerCapture(e.pointerId);
      const move = m => {
        const dx = m.clientX - from.x, dy = m.clientY - from.y;
        if (!kite.dragged && Math.hypot(dx, dy) < 7) return;
        kite.dragged = kite.moved = true;
        const half = kite.home.w * 0.62;
        kite.home.x = Math.max(half, Math.min(sky.clientWidth - half, from.kx + dx));
        kite.home.y = Math.max(half + 6, Math.min(sky.clientHeight - 190, from.ky + dy));
        kite.x = kite.home.x;
        kite.y = kite.home.y;
        if (still) draw(0);
      };
      const up = () => {
        for (const type of ["pointermove", "pointerup", "pointercancel"])
          el.removeEventListener(type, type === "pointermove" ? move : up);
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
    });
    return kite;
  });

  /* ---------- bringing a kite close ---------- */
  function hold(kite) {
    held = kite;
    const p = kite.item;
    const title = make("h2", "", p.title);
    title.id = "tag-title";
    const parts = [make("p", "tools", p.tools), title];
    if (p.figure) {
      const figure = make("p", "figure", " " + p.unit);
      figure.prepend(make("b", "", p.figure));
      parts.push(figure);
    }
    parts.push(make("p", "", p.story));
    $("story").replaceChildren(...parts);
    tag.hidden = false;
    sky.classList.add("holding");
    kites.forEach(k => k.el.classList.toggle("held", k === kite));
    $("release").focus({ preventScroll: true });
    if (still) { kites.forEach(snap); draw(0); }
  }
  function release() {
    if (!held) return;
    const el = held.el;
    held = null;
    tag.hidden = true;
    sky.classList.remove("holding");
    el.classList.remove("held");
    el.focus({ preventScroll: true });
    if (still) { kites.forEach(snap); draw(0); }
  }
  $("release").addEventListener("click", release);
  addEventListener("keydown", e => { if (e.key === "Escape") release(); });
  sky.addEventListener("click", e => { if (!e.target.closest(".kite, #tag")) release(); });

  function target(k) {
    if (k !== held) return k.home;
    const w = sky.clientWidth, h = sky.clientHeight;
    return narrow.matches
      ? { x: w / 2, y: Math.max(120, h * 0.2), w: 160 }
      : { x: w * 0.3, y: h * 0.45, w: Math.min(330, h * 0.46) };
  }
  function snap(k) { const t = target(k); k.x = t.x; k.y = t.y; k.w = t.w; }

  /* ---------- the city ---------- */
  // A small fixed random source, so the skyline is the same on every visit.
  function random(seed) {
    return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  }
  function city(el, seed, base, spread, colour, details) {
    const w = sky.clientWidth, h = sky.clientHeight, rand = random(seed);
    el.replaceChildren();
    el.setAttribute("viewBox", `0 0 ${w} ${h}`);
    for (let x = -20; x < w;) {
      const bw = 70 + rand() * 90, bh = base + rand() * spread, top = h - bh;
      svg("rect", { x, y: top, width: bw + 1, height: bh, fill: colour }, el);
      svg("rect", { x: x - 3, y: top - 5, width: bw + 6, height: 7, fill: colour }, el); // parapet
      if (details) {
        const pick = rand();
        if (pick < 0.3) { // water tank
          svg("rect", { x: x + bw * 0.55, y: top - 30, width: 28, height: 22, rx: 5, fill: colour }, el);
          svg("path", { d: `M${x + bw * 0.55 + 5} ${top - 9}v9m18 -9v9`, stroke: colour, "stroke-width": 3 }, el);
        } else if (pick < 0.55) { // clothes line
          svg("path", { d: `M${x + 8} ${top - 24}v22M${x + bw - 10} ${top - 24}v22M${x + 8} ${top - 22}q${bw / 2 - 9} 9 ${bw - 18} 0`, stroke: colour, "stroke-width": 2, fill: "none" }, el);
          for (let c = 0; c < 3; c++)
            svg("rect", { x: x + 18 + c * 17, y: top - 19, width: 11, height: 12, fill: ["#d9546a", "#e9a23b", "#4aa3a0"][c] }, el);
        } else if (pick < 0.75) { // aerial
          svg("path", { d: `M${x + bw * 0.3} ${top}v-36m-9 8h18m-15 8h12`, stroke: colour, "stroke-width": 2 }, el);
        }
      }
      for (let wy = top + 16; wy < h - 14; wy += 26)
        for (let wx = x + 12; wx < x + bw - 16; wx += 24)
          if (rand() < (details ? 0.16 : 0.1))
            svg("rect", { x: wx, y: wy, width: 7, height: 10, fill: "#ffd27a", opacity: details ? 0.9 : 0.5 }, el);
      x += bw + (rand() < 0.25 ? 10 : 0);
    }
  }

  /* ---------- small kites far away ---------- */
  const rand = random(77), hues = ["#ff5a5f", "#ffd23f", "#4ecdc4", "#fff1d0", "#b084f5"];
  for (let i = 0; i < 16; i++) {
    const dot = make("i");
    Object.assign(dot.style, { left: rand() * 98 + "%", top: 6 + rand() * 62 + "%", background: hues[i % hues.length] });
    dot.style.setProperty("--size", 7 + rand() * 9 + "px");
    dot.style.animationDelay = -rand() * 9 + "s";
    $("faraway").append(dot);
  }

  /* ---------- laying out, then flying ---------- */
  function layout() {
    const w = sky.clientWidth, h = sky.clientHeight;
    for (const k of kites) {
      const [x, y, size] = narrow.matches ? k.look.small : k.look.at;
      const scale = narrow.matches ? 1 : Math.max(0.75, Math.min(1.15, h / 760));
      if (!k.moved || !k.home) k.home = { x: x * w, y: y * h, w: size * scale };
      snap(k);
      k.tail = [];
    }
    city($("far"), 11, 80, 90, "#6b2f63", false);
    city($("near"), 23, 34, 66, "#140a24", true);
    // the flyer stands on the middle roof
    flyer.style.bottom = "56px";
    draw(0);
  }

  function draw(now) {
    const s = now / 1000;
    const box = flyer.getBoundingClientRect(), frame = sky.getBoundingClientRect();
    const hand = { x: box.left - frame.left + box.width / 2, y: box.top - frame.top + box.height * 0.43 };
    for (const k of kites) {
      const t = target(k), close = k === held;
      if (!still) { k.x += (t.x - k.x) * 0.09; k.y += (t.y - k.y) * 0.09; k.w += (t.w - k.w) * 0.09; }
      const phase = still ? 0 : s + k.seed;
      const calm = close ? 0.35 : 1;
      const x = k.x + (Math.sin(phase * 0.8) * 14 + Math.sin(phase * 2.1) * 4 + wind * 22) * calm;
      const y = k.y + (Math.sin(phase * 1.3) * 11 + Math.cos(phase * 2.7) * 3) * calm;
      const tilt = (Math.sin(phase * 0.8 + 1.2) * 8 + (x - hand.x) / sky.clientWidth * 26) * calm + wind * 6 * calm;
      k.el.style.width = k.w + "px";
      k.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -40%) rotate(${tilt}deg)`;

      // the string leaves from the middle of the kite and sags to the spool
      const sag = close ? 30 : 90;
      k.line.setAttribute("d", `M${hand.x} ${hand.y}Q${(hand.x + x) / 2 + (x - hand.x) * 0.2} ${(hand.y + y) / 2 + sag} ${x} ${y}`);

      // the ribbon: a chain of points, each dragged by the one before it
      const angle = tilt * Math.PI / 180, drop = k.w * 0.6;
      const root = { x: x - Math.sin(angle) * drop, y: y + Math.cos(angle) * drop };
      const gap = k.w / 11;
      if (!k.tail.length) k.tail = Array.from({ length: 14 }, (_, i) => ({ x: root.x + i * gap * 0.4, y: root.y + i * gap * 0.9 }));
      k.tail[0] = root;
      for (let i = 1; i < k.tail.length; i++) {
        const p = k.tail[i], q = k.tail[i - 1];
        if (!still) {
          p.x += 1.1 + gust * 0.6 + Math.sin(s * 6 - i * 0.7 + k.seed) * 1.5;
          p.y += 1.5 + Math.cos(s * 5 - i * 0.6 + k.seed) * 0.9;
        }
        const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1;
        p.x = q.x + dx / d * gap;
        p.y = q.y + dy / d * gap;
      }
      k.ribbon.setAttribute("d", "M" + k.tail.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("L"));
      k.ribbon.style.strokeWidth = Math.max(3, k.w / 24);
      k.line.classList.toggle("taut", close);
    }
    wind *= 0.95;
    gust = wind * 3;
  }

  let lastX = null;
  sky.addEventListener("pointermove", e => {
    if (lastX !== null) wind = Math.max(-1, Math.min(1, wind + (e.clientX - lastX) / 500));
    lastX = e.clientX;
  });

  let width = 0;
  const relayout = () => {
    // Phone browsers resize when the toolbar hides; only a new width moves the kites.
    if (sky.clientWidth === width) return;
    width = sky.clientWidth;
    kites.forEach(k => (k.moved = false));
    layout();
  };
  addEventListener("resize", relayout);
  relayout();
  if (!still) requestAnimationFrame(function fly(now) { draw(now); requestAnimationFrame(fly); });

  ME.journey.forEach(stop => {
    const item = make("li");
    item.append(make("span", "when", stop.when), make("h3", "", stop.place), make("p", "", stop.what));
    $("stops").append(item);
  });

  $("form").addEventListener("submit", e => {
    e.preventDefault();
    const body = $("note").value.trim();
    location.href = `mailto:${ME.email}?subject=${encodeURIComponent("A note from a kite")}&body=${encodeURIComponent(body)}`;
    $("sent").textContent = `Up it goes. If no email app opened, send it to ${ME.email}.`;
  });
})();
