/* Six constellations. Tap the blinking star, then the next, until the picture is drawn. */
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
  const panel = $("panel");

  const me = { short: "About me", title: ME.name, tools: "Ratn means jewel",
    story: "Associate Software Developer at Walker Digital Table Systems. I grew up in Samastipur, Bihar, and studied in Longowal and Patiala. I like building things that people actually use." };

  // each picture: star positions, then the strokes that join them
  const SHAPES = [
    { name: "The Jewel", stars: [[30, 22], [70, 22], [89, 44], [50, 88], [11, 44]], strokes: [[0, 1, 2, 3, 4, 0]] },
    { name: "The Clock", stars: [[50, 11], [78, 22], [89, 50], [78, 78], [50, 89], [22, 78], [11, 50], [22, 22], [50, 50]], strokes: [[0, 1, 2, 3, 4, 5, 6, 7, 0, 8, 2]] },
    { name: "The Lens", stars: [[40, 12], [63, 22], [69, 45], [54, 64], [30, 65], [14, 45], [18, 21], [87, 89]], strokes: [[3, 4, 5, 6, 0, 1, 2, 3, 7]] },
    { name: "The Shield", stars: [[50, 9], [84, 22], [78, 60], [50, 91], [22, 60], [16, 22], [33, 45], [47, 59], [68, 34]], strokes: [[0, 1, 2, 3, 4, 5, 0], [6, 7, 8]] },
    { name: "The Crate", stars: [[16, 32], [50, 15], [84, 32], [50, 50], [16, 70], [50, 88], [84, 70]], strokes: [[0, 1, 2, 3, 0, 4, 5, 6, 2], [3, 5]] },
    { name: "The Little Machine", stars: [[50, 9], [50, 24], [19, 24], [19, 81], [81, 81], [81, 24], [35, 46], [65, 46], [37, 66], [63, 66]], strokes: [[0, 1, 2, 3, 4, 5, 1], [6], [7], [8, 9]] }
  ];
  const sky = [me, ...ME.projects].map((item, i) => {
    // the taps in order; "join" says whether a line runs from the tap before
    const taps = SHAPES[i].strokes.flatMap(stroke => stroke.map((star, k) => ({ star, join: k > 0 })));
    return { ...item, ...SHAPES[i], taps, step: 0 };
  });

  let current, drawing = 0;

  sky.forEach(c => {
    const button = make("button", "", c.name);
    button.type = "button";
    button.append(make("small", "", c.short));
    button.addEventListener("click", () => look(c));
    c.button = button;
    $("list").append(button);
  });

  function look(c) {
    clearInterval(drawing);
    current = c;
    sky.forEach(o => o.button.setAttribute("aria-pressed", o === c));
    $("lines").replaceChildren();
    $("points").replaceChildren();
    c.dots = c.stars.map(([x, y], i) => {
      const g = svg("g", { class: "star", tabindex: 0, role: "button", "aria-label": `Star ${i + 1}` }, $("points"));
      svg("circle", { class: "hit", cx: x, cy: y, r: 7 }, g);
      svg("circle", { class: "halo", cx: x, cy: y, r: 4 }, g);
      svg("path", { class: "glint", d: `M${x} ${y - 3}Q${x + .4} ${y - .4} ${x + 3} ${y}Q${x + .4} ${y + .4} ${x} ${y + 3}Q${x - .4} ${y + .4} ${x - 3} ${y}Q${x - .4} ${y - .4} ${x} ${y - 3}Z` }, g);
      g.addEventListener("click", () => tap(i));
      g.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(i); }
      });
      return g;
    });
    // lines already traced on an earlier visit
    for (let i = 0; i < c.step; i++) line(i, false);
    mark();
    tell();
  }

  function line(i, fresh) {
    const c = current, t = c.taps[i];
    if (!t.join) return;
    const [x1, y1] = c.stars[c.taps[i - 1].star], [x2, y2] = c.stars[t.star];
    svg("line", { x1, y1, x2, y2, pathLength: 1, class: fresh ? "fresh" : "" }, $("lines"));
  }

  function mark() {
    const c = current, next = c.taps[c.step];
    c.dots.forEach((dot, i) => {
      dot.classList.toggle("next", !!next && next.star === i);
      dot.classList.toggle("lit", c.taps.slice(0, c.step).some(t => t.star === i));
    });
    $("chart").classList.toggle("done", !next);
  }

  function tap(i) {
    const c = current, next = c.taps[c.step];
    if (!next || next.star !== i) return;
    line(c.step, true);
    c.step++;
    mark();
    if (c.step === c.taps.length) {
      c.button.classList.add("seen");
      tell();
      if (matchMedia("(max-width: 860px)").matches)
        panel.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
    } else count();
  }

  function count() {
    const el = $("count");
    if (el) el.textContent = `${current.step} of ${current.taps.length} stars joined`;
  }

  function tell() {
    const c = current;
    if (c.step < c.taps.length) {
      const help = make("button", "action", "Draw it for me");
      help.type = "button";
      help.addEventListener("click", () => {
        clearInterval(drawing);
        const next = () => current === c && c.step < c.taps.length ? (tap(c.taps[c.step].star), true) : false;
        if (still) while (next());
        else drawing = setInterval(() => { if (!next()) clearInterval(drawing); }, 160);
      });
      const n = make("p", "count");
      n.id = "count";
      panel.replaceChildren(make("p", "tools", "Trace it"), make("h2", "", c.name), make("p", "", "Tap the blinking star, then the next one."), n, help);
      count();
      return;
    }
    const parts = [make("p", "tools", `${c.name} · ${c.tools}`), make("h2", "", c.title)];
    if (c.figure) {
      const figure = make("p", "figure", " " + c.unit);
      figure.prepend(make("b", "", c.figure));
      parts.push(figure);
    }
    parts.push(make("p", "", c.story));
    const on = make("button", "action", "Next constellation");
    on.type = "button";
    on.addEventListener("click", () => look(sky[(sky.indexOf(c) + 1) % sky.length]));
    parts.push(on);
    panel.replaceChildren(...parts);
  }

  look(sky[0]);

  /* ---------- the rest of the stars ---------- */
  let seed = 41;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 220; i++) {
    const dot = svg("circle", { cx: rand() * 100 + "%", cy: rand() * 92 + "%", r: rand() < .93 ? .4 + rand() * .9 : 1.9, fill: "#fff", opacity: .25 + rand() * .65 }, $("field"));
    if (i % 9 === 0) { dot.classList.add("twinkle"); dot.style.animationDelay = -rand() * 4 + "s"; }
  }

  /* ---------- four moons for four places ---------- */
  // the lit part grows from a crescent to a full moon
  const PHASE = ["M30 4A26 26 0 0 1 30 56A34 34 0 0 0 30 4Z", "M30 4A26 26 0 0 1 30 56Z",
    "M30 4A26 26 0 0 1 30 56A14 26 0 0 1 30 4Z", "M30 4A26 26 0 0 1 30 56A26 26 0 0 1 30 4Z"];
  ME.journey.forEach((stop, i) => {
    const item = make("li");
    item.innerHTML = `<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="26" fill="#262449"/><path d="${PHASE[i % 4]}" fill="#f6efd2"/></svg>`;
    item.append(make("h3", "", stop.place), make("p", "when", stop.when), make("p", "", stop.what));
    $("moons").append(item);
  });

  $("form").addEventListener("submit", e => {
    e.preventDefault();
    const body = $("note").value.trim();
    const meteor = $("meteor");
    meteor.classList.remove("go");
    void meteor.offsetWidth;
    meteor.classList.add("go");
    location.href = `mailto:${ME.email}?subject=${encodeURIComponent("A wish on a shooting star")}&body=${encodeURIComponent(body)}`;
    $("sent").textContent = `Off it goes. If no email app opened, send it to ${ME.email}.`;
  });
})();
