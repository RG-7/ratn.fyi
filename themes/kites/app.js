/* Six kites on six strings. Drag them; tap one to read it. */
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
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const sky = $("sky"), strings = $("strings"), card = $("card");

  const me = { short: "that's me", title: ME.name, tools: "The one flying the others", photo: true,
    story: "Associate Software Developer at Walker Digital Table Systems, from Samastipur, Bihar." };
  // [x %, y %, colour one, colour two] — me first, then ME.projects in order
  const PLACES = [[50, 17], [19, 33, "#d7263d", "#ffd23f"], [80, 29, "#1b998b", "#f4f1de"],
    [23, 64, "#4a6c2f", "#ffb627"], [78, 62, "#e8601c", "#2e1760"], [50, 47, "#6a2c91", "#7ee8fa"]];

  function kiteArt(item, one, two) {
    if (item.photo)
      return '<svg viewBox="0 0 100 130" aria-hidden="true"><defs><clipPath id="face"><path d="M50 2L98 46L50 104L2 46Z"/></clipPath></defs><image href="../../me.jpg" x="-9" y="0" width="118" height="107" clip-path="url(#face)" preserveAspectRatio="xMidYMid slice"/><path class="frame" d="M50 2L98 46L50 104L2 46Z"/><path class="tail" d="M50 104l-9 22h18Z" fill="#d7263d"/></svg>';
    return `<svg viewBox="0 0 100 130" aria-hidden="true"><path d="M50 2L98 46L50 104L2 46Z" fill="${one}"/><path d="M50 2L98 46H2Z" fill="${two}" opacity=".95"/><path d="M50 46L72 79L50 104L28 79Z" fill="${two}"/><path class="frame" d="M50 2L98 46L50 104L2 46Z"/><path class="rib" d="M50 2V104M2 46Q50 6 98 46"/><path d="M50 104l-9 22h18Z" fill="${one}" class="tail"/></svg>`;
  }

  const kites = [me, ...ME.projects].map((item, i) => {
    const [x, y, one, two] = PLACES[i];
    const el = make("button", "kite" + (item.photo ? " mine" : ""));
    el.type = "button";
    el.setAttribute("aria-label", item.title);
    el.innerHTML = kiteArt(item, one, two);
    el.append(make("span", "", item.short));
    sky.append(el);
    const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
    strings.append(line);
    const kite = { item, el, line, x: x / 100, y: y / 100, seed: i * 1.7, dragged: false };

    el.addEventListener("click", () => {
      if (kite.dragged) { kite.dragged = false; return; }
      show(kite);
    });
    el.addEventListener("pointerdown", e => {
      const start = { x: e.clientX, y: e.clientY, kx: kite.x, ky: kite.y };
      kite.dragged = false;
      el.setPointerCapture(e.pointerId);
      const move = m => {
        const dx = m.clientX - start.x, dy = m.clientY - start.y;
        if (Math.hypot(dx, dy) < 6 && !kite.dragged) return;
        kite.dragged = true;
        kite.x = Math.max(0.1, Math.min(0.9, start.kx + dx / sky.clientWidth));
        // Keep the whole kite inside the sky.
        const top = (el.offsetHeight / 2 + 10) / sky.clientHeight;
        kite.y = Math.max(top, Math.min(0.76, start.ky + dy / sky.clientHeight));
        draw(performance.now());
      };
      const up = () => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerup", up);
        el.removeEventListener("pointercancel", up);
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
    });
    return kite;
  });

  function show(kite) {
    const p = kite.item;
    kites.forEach(k => k.el.setAttribute("aria-pressed", k === kite));
    const parts = [make("p", "tag", p.tools), make("h2", "", p.title)];
    if (p.figure) {
      const figure = make("p", "figure", " " + p.unit);
      figure.prepend(make("b", "", p.figure));
      parts.push(figure);
    }
    parts.push(make("p", "", p.story));
    card.replaceChildren(...parts);
    if (matchMedia("(max-width: 860px)").matches)
      card.scrollIntoView({ block: "nearest", behavior: still.matches ? "auto" : "smooth" });
  }

  /* ---------- wind and string ---------- */
  function draw(now) {
    const w = sky.clientWidth, h = sky.clientHeight, spool = { x: w / 2, y: h - 34 };
    for (const k of kites) {
      const t = still.matches ? 0 : now / 1000 + k.seed;
      const x = k.x * w + Math.sin(t * 0.9) * 9, y = k.y * h + Math.sin(t * 1.4) * 7;
      const tilt = Math.sin(t * 0.9 + 1) * 6 + (x - spool.x) / w * 22;
      k.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${tilt}deg)`;
      // the string sags between the spool and the kite
      k.line.setAttribute("d", `M${spool.x} ${spool.y}Q${(spool.x + x) / 2 + (x - spool.x) * 0.18} ${(spool.y + y) / 2 + 46} ${x} ${y}`);
    }
  }
  if (still.matches) {
    draw(0);
    addEventListener("resize", () => draw(0));
  } else {
    const fly = now => { draw(now); requestAnimationFrame(fly); };
    draw(0);
    requestAnimationFrame(fly);
  }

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
