/* The printed table. Moved entries are struck out and rewritten in pen. */
(function () {
  "use strict";
  const S = window.Solver;
  const table = document.getElementById("table");
  const remarks = document.getElementById("remarks");
  const restore = document.getElementById("restore");
  const DAY = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const PERIOD = ["I", "II", "III", "IV", "V", "VI"];

  // id, periods, day, start, printed name, printed detail, remark
  const blocks = [
    ["timetable", 3, 0, 0, "Timetable Management System", "Go · Flutter · PostgreSQL", "funded with about ₹20 lakh, serves 8,000+ students and faculty."],
    ["army", 2, 0, 3, "Banned App Detection", "Indian Army", "tested by more than 250 soldiers."],
    ["defronix", 1, 1, 0, "Defronix", "Cyber security", "analyst intern, June 2023 to January 2024."],
    ["rapsapp", 1, 1, 1, "RAPSAPP", "Flutter", "freelance Flutter developer, June to July 2024."],
    ["agent", 3, 1, 3, "AI Test Automation", "agents · Playwright · pgvector", "agents that test software, designed around 14,000+ test cases."],
    ["walker", 3, 2, 0, "Walker Digital Table Systems", "Associate Software Developer", "working here since July 2026. Java, Spring Boot, Kafka."],
    ["btech", 2, 2, 3, "B.Tech, Computer Science", "Thapar Institute", "2023 to 2026, CGPA 7.45."],
    ["sliet", 2, 3, 0, "Diploma, Computer Science", "SLIET", "2020 to 2023. where it started."],
    ["invory", 2, 3, 3, "Invory (in progress)", "Go · PostgreSQL · Redis", "inventory that bends to each business, not the other way round."],
    ["devagent", 2, 4, 0, "Developer Agent (in progress)", "Java · local models", "an assistant that works inside a real dev environment."],
    ["hello", 1, 4, 5, "Say hello", "free period", "write to rg.ratn@gmail.com, I read it."]
  ].map(([id, len, d, s, name, detail, about]) => ({ id, len, name, detail, about, home: { d, s } }));

  const printed = () => Object.fromEntries(blocks.map(b => [b.id, b.home]));
  let placed = printed();

  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    el.className = className;
    if (text) el.textContent = text;
    return el;
  };
  // --d: day, --c: column (lunch is column 3), --len: periods
  const put = (el, slot, len) => {
    el.style.setProperty("--d", slot.d);
    el.style.setProperty("--c", slot.s + (slot.s >= S.LUNCH ? 1 : 0));
    el.style.setProperty("--len", len);
  };

  PERIOD.forEach((p, s) => {
    const head = make("span", "head period", p);
    put(head, { d: 0, s }, 1);
    table.append(head);
  });
  DAY.forEach((name, d) => {
    const head = make("span", "head day", name);
    head.style.setProperty("--d", d);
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
    b.el.dataset.len = b.len;
    b.el.append(make("b", "", b.name), make("small", "", b.detail));
    table.append(b.old, b.el);
    wire(b);
  }

  const same = (a, b) => a.d === b.d && a.s === b.s;
  const where = at => `${DAY[at.d]} ${PERIOD[at.s]}`;

  function draw() {
    for (const b of blocks) {
      const at = placed[b.id], moved = !same(at, b.home);
      put(b.el, at, b.len);
      put(b.old, b.home, b.len);
      b.el.classList.toggle("pen", moved);
      // Show the struck-out print only where the old place is now empty.
      b.old.hidden = !moved || blocks.some(o => S.overlaps(b.home, b.len, placed[o.id], o.len));
      b.el.setAttribute("aria-label", `${b.name}, ${where(at)}. Arrow keys move it.`);
    }
    restore.hidden = blocks.every(b => same(placed[b.id], b.home));
  }

  function move(b, slot) {
    const { placed: next } = S.solve(blocks, placed, { [b.id]: slot });
    if (!next) { remarks.textContent = "that one can't go there."; return draw(); }
    const others = blocks.filter(o => o !== b && !same(next[o.id], placed[o.id]));
    const changed = !same(slot, placed[b.id]);
    placed = next;
    draw();
    if (!changed) return;
    remarks.textContent = `${b.name} → ${where(slot)}.` +
      (others.length ? ` also shifted ${others.map(o => o.name).join(", ")}.` : " nothing else had to move.");
  }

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
      if (e.button) return;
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
      remarks.textContent = `${b.name}: ${b.about}`;
    });

    el.addEventListener("keydown", e => {
      const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!step) return;
      e.preventDefault();
      // On narrow screens days run across and periods run down.
      const [x, y] = step, tall = matchMedia("(max-width: 700px)").matches;
      for (let k = 1; k < S.PERIODS; k++) {
        const slot = { d: placed[b.id].d + (tall ? x : y) * k, s: placed[b.id].s + (tall ? y : x) * k };
        if (S.fits(b.len, slot)) return move(b, slot);
      }
    });
  }

  restore.addEventListener("click", () => {
    placed = printed();
    draw();
    remarks.textContent = "back to the printed copy.";
  });

  draw();
})();
