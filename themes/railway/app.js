/* Coaches are projects, stations are the journey. */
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

  /* ---------- coaches ---------- */
  const chart = $("chart");
  const coaches = ME.projects.map(p => {
    const coach = make("button", "coach");
    coach.type = "button";
    const windows = make("span", "panes");
    for (let i = 0; i < 6; i++) windows.append(make("i"));
    coach.append(make("span", "code", p.code), windows, make("span", "label", p.short));
    coach.addEventListener("click", () => show(p, coach));
    $("rake").append(coach);
    return coach;
  });

  function show(p, coach) {
    coaches.forEach(c => c.setAttribute("aria-pressed", c === coach));
    const head = make("div", "chart-head");
    head.append(make("h3", "", p.title), make("p", "tools", p.tools));
    chart.replaceChildren(head);
    if (p.figure) {
      const figure = make("p", "figure");
      figure.append(make("b", "", p.figure), make("span", "", p.unit));
      chart.append(figure);
    }
    chart.append(make("p", "story", p.story));
  }
  show(ME.projects[0], coaches[0]);

  /* ---------- stations ---------- */
  const next = { place: "Next station", hindi: "अगला स्टेशन", when: "Soon", what: "Not decided yet. It could be something we build together." };
  const stops = [...ME.journey, next].map(stop => {
    const item = make("li");
    const board = make("div", "board");
    const hindi = make("span", "", stop.hindi);
    hindi.lang = "hi";
    board.append(hindi, make("h3", "", stop.place));
    const info = make("div", "info");
    info.append(make("p", "when", stop.when), make("p", "", stop.what));
    item.append(board, info);
    $("stops").append(item);
    return item;
  });

  /* The engine follows the reader down the line. */
  const route = $("route"), loco = $("loco");
  let waiting = false;
  function travel() {
    waiting = false;
    const box = route.getBoundingClientRect();
    const end = box.height - loco.offsetHeight;
    // At the very bottom of the page the engine must still reach the last stop.
    const left = document.documentElement.scrollHeight - innerHeight - scrollY;
    const line = innerHeight * 0.55 + Math.max(0, innerHeight * 0.45 - left);
    const y = Math.max(0, Math.min(end, line - box.top));
    loco.style.translate = `0 ${y}px`;
    stops.forEach(s => s.classList.toggle("reached", s.offsetTop <= y + 20));
  }
  const schedule = () => { if (!waiting) { waiting = true; requestAnimationFrame(travel); } };
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  travel();
})();
