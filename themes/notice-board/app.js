/* The printed table. Moved entries are struck out and rewritten in pen. */
(function () {
  "use strict";
  const S = window.Solver;
  const table = document.getElementById("table");
  const remarks = document.getElementById("remarks");
  const restore = document.getElementById("restore");
  const ROW = ["Now", "Built", "Worked", "Studied", "Next"];

  // id, periods, row, start, highlighter, printed name, printed detail
  const blocks = [
    ["walker", 3, 0, 0, "now", "Walker Digital Table Systems", "Associate Software Developer"],
    ["invory", 2, 0, 3, "now", "Invory", "inventory platform, in progress"],
    ["devagent", 1, 0, 5, "now", "Dev Agent", "in progress"],
    ["timetable", 3, 1, 0, "built", "Timetable Management System", "8,000+ users · ₹20 lakh funded"],
    ["agent", 2, 1, 3, "built", "AI Test Automation", "14,000+ test cases"],
    ["army", 1, 1, 5, "built", "Banned App Check", "Indian Army"],
    ["defronix", 2, 2, 0, "worked", "Defronix", "cyber security intern"],
    ["rapsapp", 2, 2, 3, "worked", "RAPSAPP", "freelance Flutter developer"],
    ["sliet", 2, 3, 0, "studied", "Diploma, SLIET", "2020 – 2023"],
    ["btech", 2, 3, 3, "studied", "B.Tech, Thapar", "2023 – 2026"],
    ["hello", 3, 4, 0, "next", "This slot is free.", "write to me →"]
  ].map(([id, len, d, s, kind, name, detail]) => ({ id, len, kind, name, detail, home: { d, s } }));

  const printed = () => Object.fromEntries(blocks.map(b => [b.id, b.home]));
  let placed = printed();

  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    el.className = className;
    if (text) el.textContent = text;
    return el;
  };
  // --d: row, --c: column (lunch is column 3), --o: reading order on phones
  const put = (el, slot, len) => {
    el.style.setProperty("--d", slot.d);
    el.style.setProperty("--c", slot.s + (slot.s >= S.LUNCH ? 1 : 0));
    el.style.setProperty("--len", len);
    el.style.setProperty("--o", slot.d * 10 + slot.s + 1);
  };

  ROW.forEach((name, d) => {
    const head = make("span", "head row", name);
    put(head, { d, s: -1 }, 1);
    table.append(head);
  });
  table.append(make("span", "lunch", "LUNCH"));

  const cells = [];
  for (let d = 0; d < S.DAYS; d++)
    for (let s = 0; s < S.PERIODS; s++) {
      const el = make("i", "cell");
      put(el, { d, s }, 1);
      table.append(el);
      cells.push({ el, d, s });
    }

  for (const b of blocks) {
    b.old = make("span", "old", b.name);
    b.old.setAttribute("aria-hidden", "true");
    b.el = make("button", "entry");
    b.el.type = "button";
    b.el.dataset.kind = b.kind;
    b.el.append(make("b", "", b.name), make("small", "", b.detail));
    table.append(b.old, b.el);
    wire(b);
  }

  const same = (a, b) => a.d === b.d && a.s === b.s;
  const narrow = () => matchMedia("(max-width: 700px)").matches;

  function draw() {
    for (const b of blocks) {
      const at = placed[b.id], moved = !same(at, b.home);
      put(b.el, at, b.len);
      put(b.old, b.home, b.len);
      b.el.classList.toggle("pen", moved);
      // Show the struck-out print only where the old place is now empty.
      b.old.hidden = !moved || blocks.some(o => S.overlaps(b.home, b.len, placed[o.id], o.len));
      b.el.setAttribute("aria-label", `${b.name}, ${ROW[at.d]} row, slot ${at.s + 1}. Arrow keys move it.`);
    }
    restore.hidden = blocks.every(b => same(placed[b.id], b.home));
  }

  function move(b, slot) {
    const { placed: next } = S.solve(blocks, placed, { [b.id]: slot });
    if (!next) { remarks.textContent = "that one can't go there."; return draw(); }
    const others = blocks.filter(o => o !== b && !same(next[o.id], placed[o.id]));
    const from = placed[b.id], changed = !same(slot, from);
    placed = next;
    draw();
    if (!changed) return;
    remarks.textContent = (from.d === slot.d ? `moved ${b.name} along.` : `moved ${b.name} to "${ROW[slot.d]}".`) +
      (others.length ? ` also shifted ${others.map(o => o.id === "hello" ? "the free slot" : o.name).join(", ")}.` : " nothing else had to move.");
  }

  /* ---------- the story card ---------- */
  const card = document.getElementById("card");
  const cardBody = document.getElementById("card-body");

  function tell(b) {
    if (b.id === "hello") { location.href = "mailto:rg.ratn@gmail.com"; return; }
    cardBody.replaceChildren(document.querySelector(`#stories [data-id="${b.id}"]`).cloneNode(true));
    card.dataset.kind = b.kind;
    card.showModal();
  }
  card.addEventListener("click", e => { if (e.target === card) card.close(); });

  function slotNear(b, x, y) {
    let best, bestDistance = Infinity;
    for (const c of cells) {
      if (!S.fits(b.len, c)) continue;
      const r = c.el.getBoundingClientRect();
      const distance = Math.hypot(x - r.left, y - r.top);
      if (distance < bestDistance) { best = { d: c.d, s: c.s }; bestDistance = distance; }
    }
    return best;
  }

  function wire(b) {
    let drag = null, dragged = false;
    const el = b.el;
    const lift = () => { drag.active = dragged = true; el.classList.add("lifted"); };

    el.addEventListener("pointerdown", e => {
      dragged = false;
      if (e.button || narrow()) return; // phones show a plain list
      const r = el.getBoundingClientRect();
      drag = { x: e.clientX, y: e.clientY, left: r.left, top: r.top, active: false };
      dragged = false;
      el.setPointerCapture(e.pointerId);
      // On touch, hold to pick up, so swiping still scrolls the page.
      if (e.pointerType === "touch") drag.hold = setTimeout(lift, 250);
    });

    el.addEventListener("pointermove", e => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.active) {
        if (Math.hypot(dx, dy) < 6) return;
        if (e.pointerType === "touch") return clearTimeout(drag.hold);
        lift();
      }
      el.style.translate = `${dx}px ${dy}px`;
      drag.slot = slotNear(b, drag.left + dx, drag.top + dy);
    });

    const end = cancelled => {
      if (!drag) return;
      clearTimeout(drag.hold);
      const { active, slot } = drag;
      drag = null;
      el.classList.remove("lifted");
      el.style.translate = "";
      if (active && slot && !cancelled) move(b, slot);
    };
    el.addEventListener("pointerup", () => end(false));
    el.addEventListener("pointercancel", () => end(true));
    el.addEventListener("touchmove", e => { if (drag && drag.active) e.preventDefault(); }, { passive: false });
    el.addEventListener("contextmenu", e => e.preventDefault());

    el.addEventListener("click", e => {
      if (dragged && e.detail !== 0) return;
      tell(b);
    });

    el.addEventListener("keydown", e => {
      const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!step) return;
      e.preventDefault();
      if (narrow()) return;
      const [x, y] = step;
      for (let k = 1; k < S.PERIODS; k++) {
        const slot = { d: placed[b.id].d + y * k, s: placed[b.id].s + x * k };
        if (S.fits(b.len, slot)) return move(b, slot);
      }
    });
  }

  restore.addEventListener("click", () => {
    placed = printed();
    draw();
    remarks.textContent = "back to the printed copy.";
  });

  /* ---------- tear-off slips ---------- */
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  // A copy of the slip rips at one corner, hangs for a moment, then drops.
  // The torn gap is put in its place straight away, so the two edges match.
  function tear(slip) {
    const box = slip.getBoundingClientRect();
    const width = slip.offsetWidth, height = slip.offsetHeight;
    slip.replaceWith(make("i", "gone"));
    if (still.matches) return;

    const piece = make("div", "falling");
    piece.setAttribute("aria-hidden", "true");
    piece.append(make("span", "", "rg.ratn@gmail.com"));
    Object.assign(piece.style, {
      width: width + "px", height: height + "px",
      left: box.left + (box.width - width) / 2 + "px",
      top: box.top + (box.height - height) / 2 + "px"
    });
    document.body.append(piece);

    const side = Math.random() < 0.5 ? -1 : 1;
    piece.style.transformOrigin = side > 0 ? "100% 8%" : "0% 8%"; // the corner still attached
    piece.animate([
      { transform: "translate(0, 0) rotate(0deg)", opacity: 1, easing: "ease-out" },
      { transform: `translate(0, 2px) rotate(${side * 9}deg)`, opacity: 1, offset: 0.2, easing: "ease-in-out" },
      { transform: `translate(0, 4px) rotate(${side * 6}deg)`, opacity: 1, offset: 0.34, easing: "cubic-bezier(.5, 0, .9, .6)" },
      { transform: `translate(${side * 14}px, 90px) rotate(${side * 17}deg)`, opacity: 1, offset: 0.68, easing: "linear" },
      { transform: `translate(${side * 36}px, 260px) rotate(${side * 34}deg)`, opacity: 0 }
    ], { duration: 1100, fill: "forwards" }).onfinish = () => piece.remove();
  }
  const tabs = document.getElementById("tabs");
  for (let i = 0; i < 8; i++) {
    // Two slips are already gone, as on any notice board.
    if (i === 2 || i === 6) { tabs.append(make("i", "gone")); continue; }
    const slip = make("button", "slip", "rg.ratn@gmail.com");
    slip.type = "button";
    slip.setAttribute("aria-label", "Tear off a slip and copy my email address");
    slip.addEventListener("click", async () => {
      // The last slip always stays: it only gives a tug.
      if (tabs.querySelectorAll(".slip").length > 1) tear(slip);
      else if (!still.matches) slip.animate(
        [{ translate: "0 0" }, { translate: "0 7px" }, { translate: "0 -2px" }, { translate: "0 0" }],
        { duration: 420, easing: "ease-out" });
      try {
        await navigator.clipboard.writeText("rg.ratn@gmail.com");
        remarks.textContent = "copied rg.ratn@gmail.com. see you in your inbox.";
      } catch (e) {
        remarks.textContent = "my email is rg.ratn@gmail.com";
      }
    });
    tabs.append(slip);
  }

  draw();
})();
