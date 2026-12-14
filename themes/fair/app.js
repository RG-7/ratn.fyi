/* A giant wheel. Cabins hang upright; whichever stops at the bottom is the one you read. */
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
  const wheel = $("wheel");
  const svg = (tag, attrs, parent = wheel) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const key in attrs) el.setAttribute(key, attrs[key]);
    parent.append(el);
    return el;
  };

  const me = { short: "Me", title: ME.name, tools: "Cabin of the ticket holder",
    story: "Associate Software Developer at Walker Digital Table Systems. I grew up in Samastipur, Bihar, and studied in Longowal and Patiala. I like building things that people actually use." };
  const COLOURS = ["#ff4f6d", "#ffb627", "#27c4a8", "#4f8dff", "#b06bff", "#ff7a2f"];
  const items = [me, ...ME.projects].map((item, i) => ({ ...item, i, colour: COLOURS[i] }));
  const CX = 250, CY = 250, R = 190, STEP = 360 / items.length;
  const rad = d => d * Math.PI / 180;

  /* ---------- the wheel ---------- */
  // the two legs it stands on
  svg("path", { d: `M${CX} ${CY}L130 545M${CX} ${CY}L370 545`, stroke: "#8b93b8", "stroke-width": 14, fill: "none", "stroke-linecap": "round" });
  const frame = svg("g", {});
  svg("circle", { cx: CX, cy: CY, r: R, fill: "none", stroke: "#f3e9ff", "stroke-width": 7 }, frame);
  svg("circle", { cx: CX, cy: CY, r: R * 0.55, fill: "none", stroke: "#8b93b8", "stroke-width": 4 }, frame);
  for (let i = 0; i < 12; i++)
    svg("path", { d: `M${CX} ${CY}l${Math.cos(rad(i * 30)) * R} ${Math.sin(rad(i * 30)) * R}`, stroke: "#c9bfe6", "stroke-width": 3 }, frame);
  for (let i = 0; i < 36; i++)
    svg("circle", { class: "bulb b" + i % 3, cx: CX + Math.cos(rad(i * 10)) * R, cy: CY + Math.sin(rad(i * 10)) * R, r: 5.5 }, frame);
  svg("circle", { cx: CX, cy: CY, r: 22, fill: "#ffb627", stroke: "#fff", "stroke-width": 4 });

  const cabins = items.map(item => {
    const g = svg("g", { class: "cabin" });
    svg("path", { d: "M0 0V14", stroke: "#f3e9ff", "stroke-width": 4 }, g);
    svg("path", { d: "M-52 30Q0 0 52 30Z", fill: item.colour, stroke: "#2a1650", "stroke-width": 3 }, g);
    svg("path", { d: "M-42 30V66M42 30V66", stroke: "#f3e9ff", "stroke-width": 4 }, g);
    if (item.i === 0) {
      const clip = svg("clipPath", { id: "face" }, g);
      svg("circle", { cx: 0, cy: 48, r: 19 }, clip);
      svg("image", { href: "../../me.jpg", x: -23, y: 28, width: 46, height: 43, "clip-path": "url(#face)", preserveAspectRatio: "xMidYMid slice" }, g);
    } else {
      // two riders
      for (const x of [-12, 12]) {
        svg("circle", { cx: x, cy: 46, r: 9, fill: "#e8a878" }, g);
        svg("path", { d: `M${x - 9} 44q9-14 18 0`, fill: "#2a1650" }, g);
      }
    }
    svg("path", { d: "M-50 62H50L44 92H-44Z", fill: item.colour, stroke: "#2a1650", "stroke-width": 3 }, g);
    svg("text", { y: 82, class: "plate" }, g).textContent = item.short;
    g.addEventListener("click", () => { if (dragged < 6) bring(item.i, true); });
    return g;
  });

  let angle = 0, speed = 0, goal = null, frameId = 0, dragged = 0, last = null, shown = -1, follow = false;

  function place() {
    frame.setAttribute("transform", `rotate(${angle} ${CX} ${CY})`);
    cabins.forEach((g, i) => {
      const a = rad(90 + i * STEP + angle);
      const sway = still ? 0 : Math.max(-14, Math.min(14, -speed * 2.2));
      g.setAttribute("transform", `translate(${CX + Math.cos(a) * R} ${CY + Math.sin(a) * R}) rotate(${sway})`);
    });
  }
  // which cabin is nearest the ground
  const boarded = () => ((Math.round(-angle / STEP) % items.length) + items.length) % items.length;

  function run() {
    if (goal === null) {
      angle += speed;
      speed *= 0.975;
      if (Math.abs(speed) < 0.6) goal = Math.round(angle / STEP) * STEP;
    } else {
      const before = angle;
      angle += (goal - angle) * 0.1;
      speed = angle - before;
      if (Math.abs(goal - angle) < 0.2) {
        angle = goal;
        speed = 0;
        goal = null;
        place();
        return arrive();
      }
    }
    place();
    frameId = requestAnimationFrame(run);
  }

  function arrive() {
    const i = boarded();
    cabins.forEach((g, j) => g.classList.toggle("here", j === i));
    items.forEach((it, j) => it.button.setAttribute("aria-pressed", j === i));
    if (i !== shown) tell(items[i]);
    shown = i;
    if (follow && matchMedia("(max-width: 860px)").matches)
      $("card").scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
    follow = false;
  }

  // turn the short way round until cabin i is at the bottom
  function bring(i, fromClick) {
    cancelAnimationFrame(frameId);
    follow = fromClick;
    const want = -i * STEP;
    goal = angle + ((((want - angle) % 360) + 540) % 360) - 180;
    if (still) { angle = goal; goal = null; place(); arrive(); }
    else frameId = requestAnimationFrame(run);
  }

  const pointerAngle = e => {
    const box = wheel.getBoundingClientRect();
    return Math.atan2(e.clientY - box.top - box.height * CY / 560, e.clientX - box.left - box.width / 2) * 180 / Math.PI;
  };
  wheel.addEventListener("pointerdown", e => {
    cancelAnimationFrame(frameId);
    goal = null;
    speed = 0;
    dragged = 0;
    last = pointerAngle(e);
  });
  addEventListener("pointermove", e => {
    if (last === null) return;
    const a = pointerAngle(e), d = ((a - last + 540) % 360) - 180;
    last = a;
    dragged += Math.abs(d);
    angle += d;
    speed = Math.max(-16, Math.min(16, d));
    place();
  });
  const letGo = () => {
    if (last === null) return;
    last = null;
    if (still) { speed = 0; angle = Math.round(angle / STEP) * STEP; place(); arrive(); }
    else frameId = requestAnimationFrame(run);
  };
  addEventListener("pointerup", letGo);
  addEventListener("pointercancel", letGo);

  items.forEach((item, i) => {
    const button = make("button", "", item.short);
    button.type = "button";
    button.style.setProperty("--c", item.colour);
    button.addEventListener("click", () => bring(i, true));
    item.button = button;
    $("tickets").append(button);
  });
  const spin = make("button", "spin", "Spin the wheel!");
  spin.type = "button";
  spin.addEventListener("click", () => {
    if (still) return bring((boarded() + 1) % items.length, true);
    cancelAnimationFrame(frameId);
    follow = true;
    goal = null;
    speed = 13 + Math.random() * 9;
    frameId = requestAnimationFrame(run);
  });
  $("tickets").append(spin);

  function tell(item) {
    const parts = [make("p", "tools", item.tools), make("h2", "", item.title)];
    if (item.i === 0) {
      const img = make("img");
      img.src = "../../me.jpg";
      img.alt = ME.name;
      parts.unshift(img);
    }
    if (item.figure) {
      const figure = make("p", "figure", " " + item.unit);
      figure.prepend(make("b", "", item.figure));
      parts.push(figure);
    }
    parts.push(make("p", "", item.story));
    const next = make("button", "next", "Next cabin");
    next.type = "button";
    next.addEventListener("click", () => bring((item.i + 1) % items.length, true));
    parts.push(next);
    $("card").style.setProperty("--c", item.colour);
    $("card").replaceChildren(...parts);
  }

  place();
  arrive();

  ME.journey.forEach(stop => {
    const item = make("li");
    item.append(make("h3", "", stop.place), make("p", "when", stop.when), make("p", "", stop.what));
    $("stalls").append(item);
  });

  $("form").addEventListener("submit", e => {
    e.preventDefault();
    const body = $("note").value.trim();
    location.href = `mailto:${ME.email}?subject=${encodeURIComponent("An announcement from the fair")}&body=${encodeURIComponent(body)}`;
    $("sent").textContent = `Announced. If no email app opened, send it to ${ME.email}.`;
  });
})();
