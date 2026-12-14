/* A floor plan: rooms are projects, the wiring layer is the tools they share. */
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

  // [grid area, room name, furniture seen from above] in the order of ME.projects
  const ROOMS = [
    ["hall", "Timetable hall", '<path d="M10 10H190V80H10ZM10 27H190M10 45H190M10 63H190M46 10V80M82 10V80M118 10V80M154 10V80"/><path d="M47 28h70v16H47zM119 46h70v16h-70z" class="hatch"/>'],
    ["lab", "Test lab", '<path d="M10 16H60V46H10ZM75 16H125V46H75ZM140 16H190V46H140Z"/><path d="M22 24h26v16H22zM87 24h26v16H87zM152 24h26v16h-26z"/><circle cx="35" cy="64" r="9"/><circle cx="100" cy="64" r="9"/><circle cx="165" cy="64" r="9"/>'],
    ["guard", "Guard room", '<path d="M100 8L142 22V46C142 66 122 78 100 86C78 78 58 66 58 46V22Z"/><path d="M82 46l13 13l25-27"/>'],
    ["store", "Store room", '<path d="M10 10H52V80H10ZM79 10H121V80H79ZM148 10H190V80H148Z"/><path d="M10 33H52M10 56H52M79 33H121M79 56H121M148 33H190M148 56H190"/>'],
    ["shop", "Workshop", '<path d="M30 14H170V48H30Z"/><path d="M74 20h52v22H74zM82 27l8 4l-8 4M96 36h14"/><circle cx="100" cy="68" r="14"/>']
  ];

  const toolsOf = p => p.tools.replace("In progress · ", "").split(" · ");
  const plan = $("plan"), detail = $("detail");

  function show(i) {
    const p = ME.projects[i];
    rooms.forEach((r, n) => r.setAttribute("aria-pressed", n === i));
    const parts = [make("p", "label", `NOTE 0${i + 2} · ${ROOMS[i][1].toUpperCase()}`), make("h2", "", p.title)];
    if (p.figure) {
      const figure = make("p", "figure", " " + p.unit);
      figure.prepend(make("b", "", p.figure));
      parts.push(figure);
    }
    parts.push(make("p", "", p.story), make("p", "made", "Materials: " + toolsOf(p).join(", ")));
    detail.replaceChildren(...parts);
    if (matchMedia("(max-width: 860px)").matches)
      detail.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  const rooms = ME.projects.map((p, i) => {
    const [area, name, drawing] = ROOMS[i];
    const room = make("button", "room");
    room.type = "button";
    room.style.gridArea = area;
    room.setAttribute("aria-pressed", "false");
    const art = make("span", "furniture");
    art.innerHTML = `<svg viewBox="0 0 200 90" aria-hidden="true">${drawing}</svg>`;
    room.append(make("span", "name", name), art);
    if (p.figure) room.append(make("span", "dimension", `${p.figure} ${p.unit}`));
    else room.append(make("span", "dimension", "still being built"));
    room.addEventListener("click", () => show(i));
    plan.append(room);
    return room;
  });
  const porch = make("a", "room porch");
  porch.href = "mailto:" + ME.email;
  porch.style.gridArea = "porch";
  porch.append(make("span", "name", "Porch"), make("span", "welcome", "Visitors welcome. Knock here →"));
  plan.append(porch);

  /* ---------- the wiring layer ---------- */
  const tools = [...new Set(ME.projects.flatMap(toolsOf))];
  let live = null;
  const chips = tools.map(tool => {
    const chip = make("button", "", tool);
    chip.type = "button";
    chip.setAttribute("aria-pressed", "false");
    chip.addEventListener("click", () => {
      live = live === tool ? null : tool;
      chips.forEach(c => c.setAttribute("aria-pressed", c.textContent === live));
      plan.classList.toggle("wired", live !== null);
      rooms.forEach((room, i) => room.classList.toggle("on", live !== null && toolsOf(ME.projects[i]).includes(live)));
    });
    $("tools").append(chip);
    return chip;
  });

  /* ---------- revision history: the journey, newest first ---------- */
  [...ME.journey].reverse().forEach((stop, i, all) => {
    const row = make("tr");
    const change = make("td");
    change.append(make("b", "", stop.place), document.createTextNode(". " + stop.what));
    row.append(make("td", "", "ABCD"[all.length - 1 - i]), make("td", "", stop.when), change);
    $("revs").append(row);
  });
})();
