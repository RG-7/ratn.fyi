/* A card catalogue: four drawers, typed cards, and a date stamp for whatever you borrow. */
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
  const today = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).toUpperCase();

  const DRAWERS = [
    { id: "author", label: "Author", range: "GOV", cards: [{
      tab: "Govindam, Ratn", call: "920 GOV", title: ME.name, meta: ME.hindi, photo: true,
      text: "Associate Software Developer at Walker Digital Table Systems. Grew up in Samastipur, Bihar; studied in Longowal and Patiala. Likes building things that people actually use." }] },
    { id: "works", label: "Works", range: "A – T",
      cards: ME.projects.map((p, i) => ({ tab: p.short, call: `005.${i + 1} GOV`, title: p.title, meta: p.tools,
        figure: p.figure, unit: p.unit, text: p.story })) },
    { id: "places", label: "Places", range: "L – W",
      cards: ME.journey.map((j, i) => ({ tab: j.place, call: `915.4 GOV-${i + 1}`, title: j.place, meta: `${j.when} · ${j.hindi}`, text: j.what })) },
    { id: "write", label: "Requests", range: "you", cards: [{
      tab: "Write to the author", call: "000 NEW", title: "Request card", meta: "Fill it in and hand it over", form: true }] }
  ];

  const borrowed = new Set();

  /* ---------- the cabinet ---------- */
  DRAWERS.forEach(drawer => {
    const button = make("button", "drawer");
    button.type = "button";
    button.id = "drawer-" + drawer.id;
    const plate = make("span", "plate");
    plate.append(make("b", "", drawer.label), make("small", "", drawer.range));
    button.append(plate, make("span", "pull"));
    button.addEventListener("click", () => open(drawer, true));
    $("cabinet").append(button);
  });

  function open(drawer, fromClick) {
    DRAWERS.forEach(d => $("drawer-" + d.id).setAttribute("aria-pressed", d === drawer));
    $("tray-name").textContent = drawer.label;
    const cards = drawer.cards.map((card, i) => build(card, i));
    $("cards").replaceChildren(...cards);
    pull(cards[0]);
    const tray = $("tray");
    tray.classList.remove("slide");
    void tray.offsetWidth;
    tray.classList.add("slide");
    if (fromClick && matchMedia("(max-width: 860px)").matches)
      tray.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
  }

  /* ---------- the cards ---------- */
  function build(card, i) {
    const el = make("article", "card");
    const tab = make("button", "tab", card.tab);
    tab.type = "button";
    tab.style.setProperty("--step", i % 3);
    tab.addEventListener("click", () => pull(el));
    const body = make("div", "body");
    body.append(make("p", "call", card.call), make("h3", "", card.title), make("p", "meta", card.meta));
    if (card.photo) {
      const img = make("img");
      img.src = "../../me.jpg";
      img.alt = ME.name;
      body.append(img);
    }
    if (card.figure) {
      const figure = make("p", "figure", " " + card.unit);
      figure.prepend(make("b", "", card.figure));
      body.append(figure);
    }
    if (card.text) body.append(make("p", "", card.text));
    body.append(card.form ? form() : borrowButton(card));
    el.append(tab, body);
    return el;
  }

  function pull(card) {
    for (const el of $("cards").children) {
      el.classList.toggle("up", el === card);
      el.firstChild.setAttribute("aria-expanded", el === card);
    }
  }

  function borrowButton(card) {
    const button = make("button", "borrow", "Borrow this card");
    button.type = "button";
    const mark = () => {
      button.textContent = "Stamped ✓";
      button.disabled = true;
    };
    if (borrowed.has(card.call)) mark();
    button.addEventListener("click", () => {
      borrowed.add(card.call);
      mark();
      stamp(card);
    });
    return button;
  }

  function stamp(card) {
    if (borrowed.size === 1) $("stamps").replaceChildren();
    const li = make("li");
    li.style.setProperty("--tilt", ((borrowed.size * 37) % 9) - 4 + "deg");
    li.append(make("b", "", today), make("span", "", card.tab));
    $("stamps").append(li);
  }

  function form() {
    const el = make("form");
    const label = make("label", "", "Your request");
    label.htmlFor = "note";
    const note = make("textarea");
    note.id = "note";
    note.rows = 4;
    note.required = true;
    note.placeholder = "Dear Ratn,";
    const send = make("button", "borrow", "Hand it in");
    const said = make("p", "said", `It opens in your email app, addressed to ${ME.email}.`);
    said.setAttribute("aria-live", "polite");
    el.append(label, note, send, said);
    el.addEventListener("submit", e => {
      e.preventDefault();
      location.href = `mailto:${ME.email}?subject=${encodeURIComponent("A request card")}&body=${encodeURIComponent(note.value.trim())}`;
      said.textContent = `Thank you. If no email app opened, send it to ${ME.email}.`;
    });
    return el;
  }

  open(DRAWERS[1]);
})();
