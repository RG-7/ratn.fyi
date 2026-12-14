/* A tree in the manner of Mithila painting. Tapping a creature colours it in. */
(function () {
  "use strict";
  const ME = window.ME;
  const $ = id => document.getElementById(id);
  const svg = (tag, attrs, parent) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const key in attrs) el.setAttribute(key, attrs[key]);
    if (parent) parent.append(el);
    return el;
  };
  // Shapes: "a", "b", "c" take colour once painted; "line" is brushwork only.
  const path = (g, d, cls = "a") => svg("path", { d, class: cls }, g);
  const dot = (g, cx, cy, r, cls = "ink") => svg("circle", { cx, cy, r, class: cls }, g);
  const eye = (g, x, y, s = 1) => {
    path(g, `M${x - 13 * s} ${y}Q${x} ${y - 11 * s} ${x + 13 * s} ${y}Q${x} ${y + 11 * s} ${x - 13 * s} ${y}Z`, "white");
    dot(g, x, y, 5 * s);
  };
  const almond = (g, x, y, angle, len, cls) => {
    const leaf = svg("g", { transform: `translate(${x} ${y}) rotate(${angle})` }, g);
    path(leaf, `M0 0Q${len / 2} ${-len / 3} ${len} 0Q${len / 2} ${len / 3} 0 0Z`, cls);
    path(leaf, `M3 0H${len - 4}`, "line");
  };

  /* ---------- the five creatures, each drawn around 0,0 ---------- */
  const creatures = {
    fish(g) {
      path(g, "M54 0L92 -34L80 0L92 34Z", "b");
      path(g, "M-72 0C-44 -52 24 -48 58 0C24 48 -44 52 -72 0Z");
      path(g, "M-62 0C-38 -41 20 -38 48 0C20 38 -38 41 -62 0Z", "line");
      for (const [x, y] of [[-12, -16], [-12, 4], [6, -24], [6, -4], [6, 16], [24, -14], [24, 6]])
        path(g, `M${x} ${y}q16 9 0 20`, "line");
      path(g, "M-28 -30Q-10 0 -28 30", "line");
      path(g, "M-20 -37Q0 -62 30 -30", "c");
      path(g, "M-20 37Q0 62 30 30", "c");
      eye(g, -46, -8);
    },
    parrot(g) {
      for (const [a, cls] of [[18, "b"], [34, "a"], [50, "c"]]) almond(g, 16, 26, a, 82, cls);
      path(g, "M-40 -30C-10 -52 40 -10 38 30C36 52 4 52 -18 36C-40 20 -52 -10 -40 -30Z");
      path(g, "M-16 -12C10 -18 34 8 32 36C8 38 -14 18 -16 -12Z", "b");
      path(g, "M-6 -4Q16 8 24 30M-10 6Q4 14 14 28", "line");
      dot(g, -34, -36, 25, "a");
      path(g, "M-56 -46C-82 -46 -84 -20 -66 -10C-66 -24 -62 -30 -52 -30Z", "c");
      path(g, "M-38 -15Q-26 -6 -12 -14", "line");
      eye(g, -34, -40, 0.9);
      path(g, "M-8 46v16m16 -14v14", "line");
    },
    turtle(g) {
      for (const [x, y, a] of [[-42, -34, -135], [42, -34, -45], [-42, 34, 135], [42, 34, 45]])
        almond(g, x, y, a, 34, "b");
      almond(g, 56, 0, 0, 24, "b");
      dot(g, -72, 0, 23, "b");
      eye(g, -76, -5, 0.8);
      svg("ellipse", { rx: 62, ry: 52, class: "a" }, g);
      svg("ellipse", { rx: 48, ry: 39, class: "c" }, g);
      svg("ellipse", { rx: 24, ry: 19, class: "a" }, g);
      for (let i = 0; i < 10; i++) {
        const t = i * Math.PI / 5, c = Math.cos(t), s = Math.sin(t);
        path(g, `M${24 * c} ${19 * s}L${48 * c} ${39 * s}`, "line");
        dot(g, 55 * Math.cos(t + 0.31), 45.5 * Math.sin(t + 0.31), 3);
      }
      dot(g, 0, 0, 6);
    },
    lotus(g) {
      for (const a of [180, 150, 30, 0]) almond(g, 0, 36, a, 82, "c");
      for (const [a, len, cls] of [[-160, 70, "b"], [-20, 70, "b"], [-135, 80, "a"], [-45, 80, "a"], [-112, 90, "b"], [-68, 90, "b"], [-90, 100, "a"]])
        almond(g, 0, 36, a, len, cls);
      path(g, "M-30 36Q0 14 30 36Q0 58 -30 36Z", "c");
      for (const x of [-14, 0, 14]) dot(g, x, 36, 4);
    },
    peacock(g) {
      for (let i = 0; i < 9; i++) {
        const a = -180 + i * 22.5, t = a * Math.PI / 180;
        almond(g, 0, 12, a, 100, i % 2 ? "a" : "c");
        const x = 76 * Math.cos(t), y = 12 + 76 * Math.sin(t);
        dot(g, x, y, 10, "b");
        dot(g, x, y, 4.5);
      }
      path(g, "M-30 34C-30 8 -6 -2 4 14C12 2 6 -30 -2 -42C16 -44 30 -16 24 12C40 28 34 56 4 56C-18 56 -30 48 -30 34Z", "d");
      path(g, "M-18 34Q0 20 22 36Q4 48 -18 34Z", "b");
      dot(g, -2, -46, 16, "d");
      path(g, "M-16 -48L-34 -42L-15 -38Z", "c");
      eye(g, -2, -49, 0.6);
      for (const [x, y] of [[-12, -72], [0, -78], [12, -72]]) {
        path(g, `M-2 -61L${x} ${y}`, "line");
        dot(g, x, y, 4);
      }
      path(g, "M-6 56v16h-8m22 -16v16h8", "line");
    }
  };

  // [creature, x, y, scale, why it stands for the project] in the order of ME.projects.
  const PLACES = [
    ["fish", 488, 250, 1.12, "The fish, an old sign of plenty: thousands of people, one timetable."],
    ["parrot", 142, 244, 1.08, "The parrot repeats every test, patiently."],
    ["turtle", 150, 466, 1.05, "The turtle's shell, for protection."],
    ["lotus", 496, 462, 1, "A lotus opens differently for each shop."],
    ["peacock", 322, 128, 1.02, "The peacock is still spreading its feathers."]
  ];

  const tree = $("tree");

  /* ---------- trunk, branches, leaves and water ---------- */
  const branches = [
    "M320 420C370 360 380 300 488 292",
    "M320 420C270 360 260 300 160 298",
    "M318 560C270 520 240 500 160 514",
    "M322 560C370 530 400 520 496 516",
    "M320 420C316 340 326 280 322 184"
  ];
  for (const d of branches) {
    const limb = path(tree, d, "bough");
    path(tree, d, "heart");
    const length = limb.getTotalLength();
    for (let at = 40, side = 1; at < length - 30; at += 26, side = -side) {
      const p = limb.getPointAtLength(at), q = limb.getPointAtLength(at + 4);
      const along = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
      almond(tree, p.x, p.y, along + side * 58, 34, "leaf");
    }
  }
  path(tree, "M262 640C300 610 300 520 300 420C300 390 340 390 340 420C340 520 340 610 378 640Z", "trunk");
  for (let y = 432; y < 632; y += 18) path(tree, `M305 ${y}q15 12 30 0`, "line");
  for (let row = 0; row < 3; row++) {
    let d = `M14 ${648 + row * 17}`;
    for (let x = 14; x < 620; x += 36) d += "q18 -13 36 0";
    path(tree, d, "wave");
  }

  /* ---------- painting ---------- */
  const painted = new Set();
  const story = $("story");
  const things = ME.projects.map((project, i) => {
    const [kind, x, y, scale, why] = PLACES[i];
    const place = svg("g", { transform: `translate(${x} ${y}) scale(${scale})` }, tree);
    const g = svg("g", { class: "creature", tabindex: 0, role: "button", "aria-label": `Paint the ${kind}: ${project.title}` }, place);
    svg("ellipse", { rx: 96, ry: 74, class: "hit" }, g);
    creatures[kind](g);
    const item = document.createElement("li");
    const name = document.createElement("button");
    name.type = "button";
    name.textContent = project.short;
    item.append(name);
    $("names").append(item);

    const paint = () => {
      painted.add(i);
      g.classList.add("painted");
      name.classList.add("painted");
      things.forEach((t, n) => t.name.setAttribute("aria-current", n === i));
      const el = (tag, text, cls) => {
        const node = document.createElement(tag);
        node.textContent = text;
        if (cls) node.className = cls;
        return node;
      };
      const parts = [el("p", why, "why"), el("h2", project.title), el("p", project.tools, "tools")];
      if (project.figure) {
        const figure = el("p", " " + project.unit, "figure");
        figure.prepend(el("b", project.figure));
        parts.push(figure);
      }
      parts.push(el("p", project.story));
      story.replaceChildren(...parts);
      $("count").textContent = painted.size === ME.projects.length
        ? "All painted. Thank you for finishing it."
        : `${painted.size} of ${ME.projects.length} painted`;
      document.body.classList.toggle("complete", painted.size === ME.projects.length);
      // On a phone the story sits under the painting.
      if (matchMedia("(max-width: 820px)").matches)
        story.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    };
    g.addEventListener("click", paint);
    g.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); paint(); }
    });
    name.addEventListener("click", paint);
    return { g, name };
  });

  /* ---------- the sun around the photo ---------- */
  const rays = $("rays");
  for (let i = 0; i < 20; i++) almond(rays, 0, 0, i * 18, 98, i % 2 ? "r1" : "r2");
  svg("circle", { r: 70, class: "r3" }, rays);
  svg("circle", { r: 63, class: "r4" }, rays);

  /* ---------- the river ---------- */
  ME.journey.forEach(stop => {
    const item = document.createElement("li");
    for (const [tag, text] of [["span", stop.when], ["h3", stop.place], ["p", stop.what]]) {
      const el = document.createElement(tag);
      el.textContent = text;
      item.append(el);
    }
    $("stops").append(item);
  });
})();
