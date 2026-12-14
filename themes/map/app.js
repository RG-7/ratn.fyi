/* An explorer's map. Pick an island and the ship sails there, leaving a dotted wake. */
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
  const chart = $("chart"), sea = $("sea");
  const svg = (tag, attrs, parent = chart) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const key in attrs) el.setAttribute(key, attrs[key]);
    parent.append(el);
    return el;
  };
  let seed = 19;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const me = { short: "Home port", title: ME.name, tools: "Where the voyage starts",
    story: "Associate Software Developer at Walker Digital Table Systems. I grew up in Samastipur, Bihar, and studied in Longowal and Patiala. I like building things that people actually use." };
  // each island: its name on the map, where it lies, and what stands on it
  const ISLES = [
    { name: "Isle of Ratn", x: 165, y: 510, mark: `<path d="M-22 16V-6L0-24L22-6V16ZM-6 16V2H6V16"/><path d="M28 16V-34M28-34l26 8l-26 9"/>` },
    { name: "Clocktower Isle", x: 320, y: 215, mark: `<path d="M-16 24V-22H16V24ZM-20-22L0-44L20-22"/><circle cy="-6" r="10"/><path d="M0-6V-13M0-6H6"/>` },
    { name: "Lantern Rock", x: 600, y: 140, mark: `<path d="M-13 24L-8-20H8L13 24ZM-10-20V-32H10V-20M-12-32L0-42L12-32M-10 0H10M-11 12H11"/><path d="M16-28l20-7M16-22l20 7M-16-28l-20-7M-16-22l-20 7"/>` },
    { name: "Fort Vigil", x: 830, y: 300, mark: `<path d="M-30 22V-14h8v-8h9v8h9v-8h9v8h9v-8h9v8h7V22ZM-8 22V8q8-12 16 0V22"/><path d="M0-22V-40l18 5l-18 6"/>` },
    { name: "Storehouse Cay", x: 620, y: 480, mark: `<path d="M-32 20V-4L-16-16L0-4V20ZM4 20V-10L20-22L36-10V20ZM-22 20V6h12V20M14 20V4h12V20"/>` },
    { name: "Tinker's Reef", x: 855, y: 575, mark: `<path d="M-12 24L-6-8H6L12 24ZM0-14L-26-34L-18-42ZM0-14L26-34L18-42ZM0-14L-26 6L-30-4ZM0-14L26 6L30-4Z"/><circle cy="-14" r="4"/>` }
  ];
  const places = [me, ...ME.projects].map((item, i) => ({ ...item, ...ISLES[i] }));

  /* ---------- drawing the map ---------- */
  // little waves scattered over open water
  for (let i = 0; i < 120; i++) {
    const x = 30 + rand() * 940, y = 30 + rand() * 640;
    if (places.every(p => Math.hypot(p.x - x, p.y - y) > 120))
      svg("path", { class: "wave", d: `M${x} ${y}q6-6 12 0t12 0` });
  }
  // rhumb lines out of the compass rose
  for (let a = 0; a < 16; a++)
    svg("path", { class: "rhumb", d: `M105 115L${105 + Math.cos(a * Math.PI / 8) * 1200} ${115 + Math.sin(a * Math.PI / 8) * 1200}` });

  function coast(cx, cy, rx, ry) {
    const pts = Array.from({ length: 16 }, (_, i) => {
      const a = i * Math.PI / 8, k = 0.8 + rand() * 0.38;
      return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
    });
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    return "M" + mid(pts[15], pts[0]).join(" ") + pts.map((p, i) => `Q${p.join(" ")} ${mid(p, pts[(i + 1) % 16]).join(" ")}`).join("") + "Z";
  }

  const wake = svg("g", {});
  places.forEach((p, i) => {
    const g = svg("g", { class: "isle", tabindex: 0, role: "button", "aria-label": `Sail to ${p.name}: ${p.short}` });
    const d = coast(p.x, p.y, 92, 66);
    svg("path", { class: "shallows", d, transform: `translate(${p.x} ${p.y}) scale(1.17) translate(${-p.x} ${-p.y})` }, g);
    svg("path", { class: "land", d }, g);
    // a few hills and trees
    for (let t = 0; t < 5; t++) {
      const x = p.x - 55 + rand() * 110, y = p.y + 14 + rand() * 24;
      svg("path", { class: "tuft", d: t % 2 ? `M${x - 9} ${y}L${x} ${y - 12}L${x + 9} ${y}` : `M${x} ${y}v-7m-5 0q5-14 10 0z` }, g);
    }
    const mark = svg("g", { class: "mark", transform: `translate(${p.x} ${p.y - 8})` }, g);
    mark.innerHTML = p.mark;
    svg("text", { x: p.x, y: p.y + 70, class: "name" }, g).textContent = p.name;
    svg("text", { x: p.x, y: p.y + 92, class: "what" }, g).textContent = p.short;
    g.addEventListener("click", () => sail(i));
    g.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sail(i); }
    });
    p.isle = g;

    const chip = make("button", "", p.short);
    chip.type = "button";
    chip.addEventListener("click", () => sail(i, true));
    p.chip = chip;
    $("ports").append(chip);
  });

  // compass rose, sea serpent and the usual warning
  const rose = svg("g", { transform: "translate(105 115)", class: "rose" });
  for (let i = 0; i < 8; i++)
    svg("path", { d: i % 2 ? "M0 0L-6-8L0-34L6-8Z" : "M0 0L-11-13L0-64L11-13Z", transform: `rotate(${i * 45})`, class: i % 4 ? "soft" : "" }, rose);
  svg("circle", { r: 8 }, rose);
  svg("text", { y: -70 }, rose).textContent = "N";
  const serpent = svg("g", { class: "serpent", transform: "translate(420 380)" });
  serpent.innerHTML = `<path d="M-80 10q18-46 40 0M-30 10q22-60 48 0M28 10q18-40 36 0q8-52 36-46q24 8 12 24l-16-6"/><circle cx="94" cy="-28" r="2.5"/><path d="M106-22l22 4l-20 8M-80 10l-18-14m18 14l-22 6"/><path class="ripple" d="M-100 18q14-8 28 0t28 0t28 0t28 0t28 0t28 0t28 0"/>`;
  svg("text", { x: 430, y: 425, class: "warn" }).textContent = "here be unfinished ideas";

  const ship = svg("g", { class: "ship" });
  const hull = svg("g", {}, ship);
  hull.innerHTML = `<path d="M-30 4H30L20 20H-18Z"/><path d="M0 4V-40"/><path class="sail" d="M2-38Q30-24 2-6ZM-3-32Q-24-20-3-6Z"/><path d="M0-40l14 4l-14 5"/>`;

  /* ---------- sailing ---------- */
  // where the ship lies at anchor off an island
  const anchor = p => ({ x: p.x - 100, y: p.y - 6 });
  let at = anchor(places[0]), current = -1, frameId = 0;
  const moor = (pos, flip) => ship.setAttribute("transform", `translate(${pos.x} ${pos.y}) scale(${flip ? -1 : 1} 1)`);
  moor(at);

  function sail(i, fromChip) {
    const p = places[i];
    places.forEach((o, j) => {
      o.chip.setAttribute("aria-pressed", j === i);
      o.isle.classList.toggle("here", j === i);
    });
    if (i !== current) {
      cancelAnimationFrame(frameId);
      current = i;
      const from = at, to = anchor(p);
      const bend = { x: (from.x + to.x) / 2 + (to.y - from.y) * 0.22, y: (from.y + to.y) / 2 - (to.x - from.x) * 0.22 };
      const flip = to.x < from.x;
      const route = svg("path", { class: "route", d: "" }, wake);
      while (wake.children.length > 4) wake.firstChild.remove();
      const point = t => ({
        x: (1 - t) ** 2 * from.x + 2 * (1 - t) * t * bend.x + t * t * to.x,
        y: (1 - t) ** 2 * from.y + 2 * (1 - t) * t * bend.y + t * t * to.y
      });
      const trail = t => route.setAttribute("d", "M" + Array.from({ length: 25 }, (_, k) => point(t * k / 24)).map(q => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join("L"));
      const travel = t => { at = point(t); moor(at, flip); trail(t); };
      if (still) travel(1);
      else {
        const began = performance.now();
        frameId = requestAnimationFrame(function step(now) {
          const t = Math.min(1, (now - began) / 1400);
          travel(t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2);
          if (t < 1) frameId = requestAnimationFrame(step);
        });
      }
    }
    write(i);
    // on a small screen the map is wider than the window: keep the island in view
    sea.scrollTo({ left: p.x / 1000 * chart.clientWidth - sea.clientWidth / 2, behavior: still || current < 0 ? "auto" : "smooth" });
    if (fromChip && matchMedia("(max-width: 760px)").matches)
      $("log").scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
  }

  function write(i) {
    const p = places[i];
    const parts = [make("p", "tools", `Ship's log · ${p.name} · ${p.tools}`), make("h2", "", p.title)];
    if (i === 0) {
      const img = make("img");
      img.src = "../../me.jpg";
      img.alt = ME.name;
      parts.unshift(img);
    }
    if (p.figure) {
      const figure = make("p", "figure", " " + p.unit);
      figure.prepend(make("b", "", p.figure));
      parts.push(figure);
    }
    parts.push(make("p", "", p.story));
    const next = make("button", "next", i === places.length - 1 ? "Sail home" : "Sail on");
    next.type = "button";
    next.addEventListener("click", () => sail((i + 1) % places.length));
    parts.push(next);
    $("log").replaceChildren(...parts);
  }

  sail(0);

  ME.journey.forEach((stop, i) => {
    const item = make("li");
    item.append(make("span", "step", String(i + 1)), make("h3", "", stop.place), make("p", "hindi", stop.hindi), make("p", "when", stop.when), make("p", "", stop.what));
    $("route").append(item);
  });

  $("form").addEventListener("submit", e => {
    e.preventDefault();
    const body = $("note").value.trim();
    location.href = `mailto:${ME.email}?subject=${encodeURIComponent("A message in a bottle")}&body=${encodeURIComponent(body)}`;
    $("sent").textContent = `Away it floats. If no email app opened, send it to ${ME.email}.`;
  });
})();
