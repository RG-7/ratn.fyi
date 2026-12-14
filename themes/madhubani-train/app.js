/* A painted train on a long paper scroll. Whichever coach is in the middle tells its story. */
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
  const train = $("train");

  /* ---------- the painting kit ---------- */
  const INK = "#1d1209", RED = "#b3361f", YELLOW = "#e3a31b", GREEN = "#3f7a3a", BLUE = "#27538c", PAPER = "#f6e7c4";
  const around = (n, x, y, shape) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${i * 360 / n} ${x} ${y})">${shape}</g>`).join("");
  // Mithila painters outline everything twice
  const twice = (d, fill) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${PAPER}" stroke-width="2" stroke-linejoin="round"/>`;
  const eye = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12 0Q0-9 12 0Q0 9-12 0Z" fill="${PAPER}" stroke="${INK}" stroke-width="2.5"/><circle r="4" fill="${INK}"/></g>`;
  const fish = (x, y, colour, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)">${twice("M-34 0Q-8-26 26-4L44-18V18L26 4Q-8 26-34 0Z", colour)}<path d="M-8-13Q2 0-8 13M2-13Q12 0 2 13M12-10Q21 0 12 10" fill="none" stroke="${INK}" stroke-width="2"/>${eye(-20, -2, .6)}</g>`;

  const MOTIF = {
    fish: () => fish(0, -20, YELLOW) + fish(0, 22, BLUE, true),
    lotus: () => around(10, 0, 0, `<path d="M0 0Q-13-22 0-46Q13-22 0 0Z" fill="${RED}" stroke="${INK}" stroke-width="3"/><path d="M0-10V-34" stroke="${PAPER}" stroke-width="2"/>`) + `<circle r="14" fill="${YELLOW}" stroke="${INK}" stroke-width="3"/><circle r="6" fill="${GREEN}" stroke="${INK}" stroke-width="2"/>`,
    sun: () => around(16, 0, 0, `<path d="M-7-32L0-48L7-32Z" fill="${RED}" stroke="${INK}" stroke-width="2.5"/>`) + `<circle r="31" fill="${YELLOW}" stroke="${INK}" stroke-width="4"/><circle r="25" fill="none" stroke="${INK}" stroke-width="1.5"/>` + eye(-11, -5, .8) + eye(11, -5, .8) + `<path d="M0-3V8M-10 14Q0 21 10 14" fill="none" stroke="${INK}" stroke-width="2.5"/>`,
    peacock: () => Array.from({ length: 7 }, (_, i) => `<g transform="rotate(${-90 + i * 30} 0 20)"><path d="M0 20V-30" stroke="${INK}" stroke-width="2.5"/><ellipse cy="-34" rx="10" ry="14" fill="${GREEN}" stroke="${INK}" stroke-width="2.5"/><circle cy="-34" r="4" fill="${BLUE}" stroke="${YELLOW}" stroke-width="2"/></g>`).join("") + twice("M-18 34Q-14 6 4 6Q-2-18 8-28Q22-28 22-16L34-12L22-8Q14-2 20 14Q24 36 4 40Q-12 44-18 34Z", BLUE) + eye(12, -18, .5),
    tree: () => twice("M-7 46L-4 0H4L7 46Z", RED) + [[0, -30], [-28, -16], [28, -16], [-20, 10], [20, 10], [0, -6]].map(([x, y]) => `<g transform="translate(${x} ${y})">${around(6, 0, 0, `<path d="M0 0Q-8-9 0-19Q8-9 0 0Z" fill="${GREEN}" stroke="${INK}" stroke-width="2"/>`)}<circle r="4" fill="${YELLOW}" stroke="${INK}" stroke-width="1.5"/></g>`).join(""),
    turtle: () => `${[[-30, -22], [30, -22], [-30, 24], [30, 24]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="8" fill="${YELLOW}" stroke="${INK}" stroke-width="3"/>`).join("")}<circle cy="-38" r="12" fill="${YELLOW}" stroke="${INK}" stroke-width="3"/>${eye(0, -40, .5)}<ellipse rx="34" ry="30" fill="${GREEN}" stroke="${INK}" stroke-width="5"/><ellipse rx="27" ry="23" fill="none" stroke="${PAPER}" stroke-width="2"/><path d="M0-13L13-5V9L0 17L-13 9V-5ZM0-13V-30M13-5L30-14M13 9L30 16M0 17V30M-13 9L-30 16M-13-5L-30-14" fill="none" stroke="${INK}" stroke-width="2.5"/>`
  };

  const wheel = x => `<g class="wheel" style="transform-origin:${x}px 208px"><circle cx="${x}" cy="208" r="26" fill="${INK}"/><circle cx="${x}" cy="208" r="21" fill="${PAPER}"/>${around(8, x, 208, `<path d="M${x} 208Q${x - 7} 198 ${x} 188Q${x + 7} 198 ${x} 208Z" fill="${RED}" stroke="${INK}" stroke-width="1.5"/>`)}<circle cx="${x}" cy="208" r="6" fill="${YELLOW}" stroke="${INK}" stroke-width="2"/></g>`;
  const teeth = (y, x1, x2, colour, down) => `<path d="${Array.from({ length: Math.floor((x2 - x1) / 16) }, (_, i) => `M${x1 + i * 16} ${y}l8 ${down ? 12 : -12}l8 ${down ? -12 : 12}z`).join("")}" fill="${colour}" stroke="${INK}" stroke-width="1.5"/>`;

  function coach(motif, colour, last) {
    const rail = last ? "" : `<path d="M300 172H330" stroke="${INK}" stroke-width="9"/>`;
    const windows = [46, 254].map(x => twice(`M${x - 26} 150V92Q${x} 60 ${x + 26} 92V150Z`, PAPER) + [104, 120, 136].map(y => fish(x, y, y === 120 ? RED : GREEN, y === 120).replace("scale(", "scale(.42) scale(")).join("")).join("");
    return `${rail}${twice("M8 52Q150 14 292 52V62H8Z", colour === RED ? GREEN : RED)}${twice("M12 62H288V188H12Z", colour)}${teeth(66, 22, 278, YELLOW, true)}${teeth(184, 22, 278, YELLOW)}${windows}<circle cx="150" cy="124" r="56" fill="${PAPER}" stroke="${INK}" stroke-width="5"/><circle cx="150" cy="124" r="50" fill="none" stroke="${INK}" stroke-width="1.5"/><g transform="translate(150 124) scale(.92)">${MOTIF[motif]()}</g>${wheel(62)}${wheel(238)}`;
  }
  function engine() {
    return `<path d="M300 172H330" stroke="${INK}" stroke-width="9"/>${twice("M36 66L30 22H66L60 66Z", RED)}<circle cx="44" cy="12" r="8" fill="${PAPER}" stroke="${INK}" stroke-width="3"/><circle cx="66" cy="0" r="11" fill="${PAPER}" stroke="${INK}" stroke-width="3"/>
      ${twice("M22 66H176V176H22Q6 121 22 66Z", GREEN)}${[56, 90, 124, 158].map(x => `<path d="M${x} 68V174" stroke="${INK}" stroke-width="8"/><path d="M${x} 68V174" stroke="${YELLOW}" stroke-width="3"/>`).join("")}${eye(38, 104, 1.5)}
      ${twice("M170 30H290V188H170Z", RED)}${twice("M160 18H300V36H160Z", BLUE)}<circle cx="230" cy="96" r="44" fill="${YELLOW}" stroke="${INK}" stroke-width="5"/><clipPath id="driver"><circle cx="230" cy="96" r="36"/></clipPath><image href="../../me.jpg" x="186" y="56" width="90" height="80" preserveAspectRatio="xMidYMid slice" clip-path="url(#driver)"/><circle cx="230" cy="96" r="36" fill="none" stroke="${INK}" stroke-width="3"/>
      ${teeth(182, 178, 282, YELLOW)}${twice("M8 176H290V190H8Z", YELLOW)}${twice("M8 186L-4 214L34 190Z", RED)}${wheel(70)}${wheel(146)}${wheel(236)}`;
  }

  const me = { short: "The driver", title: ME.name, tools: "In the engine",
    story: "Associate Software Developer at Walker Digital Table Systems. I grew up in Samastipur, Bihar, and studied in Longowal and Patiala. I like building things that people actually use." };
  const LOOK = [["fish", BLUE], ["sun", RED], ["peacock", YELLOW], ["lotus", GREEN], ["tree", BLUE]];
  const cars = [
    { ...me, art: engine() },
    ...ME.projects.map((p, i) => ({ ...p, art: coach(...LOOK[i]) })),
    { short: "Write to me", title: "The guard's coach", tools: "Hand in a letter", write: true, art: coach("turtle", RED, true) }
  ];

  cars.forEach((car, i) => {
    const button = make("button", "car");
    button.type = "button";
    button.setAttribute("aria-label", car.title);
    button.innerHTML = `<svg viewBox="-6 -14 336 250" aria-hidden="true">${car.art}</svg>`;
    button.append(make("span", "", car.short));
    button.addEventListener("click", () => go(i));
    car.el = button;
    train.append(button);
  });

  /* ---------- driving ---------- */
  let current = -1, waiting = 0;
  const centre = car => car.el.offsetLeft + car.el.offsetWidth / 2 - train.clientWidth / 2;

  function go(i) {
    i = Math.max(0, Math.min(cars.length - 1, i));
    train.scrollTo({ left: centre(cars[i]), behavior: still ? "auto" : "smooth" });
    show(i);
    // a pressed button holds until the train has arrived
    clearTimeout(waiting);
    waiting = setTimeout(() => (waiting = 0), 800);
  }

  function show(i) {
    if (i === current) return;
    current = i;
    const car = cars[i];
    cars.forEach(c => c.el.setAttribute("aria-pressed", c === car));
    $("where").textContent = `${i + 1} of ${cars.length}`;
    $("back").disabled = i === 0;
    $("next").disabled = i === cars.length - 1;
    const parts = [make("p", "tools", car.tools), make("h2", "", car.title)];
    if (car.figure) {
      const figure = make("p", "figure", " " + car.unit);
      figure.prepend(make("b", "", car.figure));
      parts.push(figure);
    }
    if (car.story) parts.push(make("p", "", car.story));
    if (car.write) parts.push(letter());
    $("story").replaceChildren(...parts);
  }

  function letter() {
    const form = make("form");
    const label = make("label", "", "Your letter");
    label.htmlFor = "note";
    const note = make("textarea");
    note.id = "note";
    note.rows = 4;
    note.required = true;
    note.placeholder = "Dear Ratn,";
    const send = make("button", "send", "Send it by this train");
    const said = make("p", "said", `It opens in your email app, addressed to ${ME.email}.`);
    said.setAttribute("aria-live", "polite");
    form.append(label, note, send, said);
    form.addEventListener("submit", e => {
      e.preventDefault();
      location.href = `mailto:${ME.email}?subject=${encodeURIComponent("Sent by the painted train")}&body=${encodeURIComponent(note.value.trim())}`;
      said.textContent = `On its way. If no email app opened, send it to ${ME.email}.`;
    });
    return form;
  }

  train.addEventListener("scroll", () => {
    // the wheels turn as far as the train has moved
    train.style.setProperty("--spin", train.scrollLeft * 1.7 + "deg");
    if (waiting) return;
    const at = train.scrollLeft;
    show(cars.reduce((best, car, i) => Math.abs(centre(car) - at) < Math.abs(centre(cars[best]) - at) ? i : best, 0));
  }, { passive: true });

  // a mouse can take hold of the train and pull it
  let grab = null, pulled = false;
  train.addEventListener("pointerdown", e => {
    pulled = false;
    if (e.pointerType === "mouse") grab = { x: e.clientX, left: train.scrollLeft };
  });
  addEventListener("pointermove", e => {
    if (!grab) return;
    const dx = e.clientX - grab.x;
    if (!pulled && Math.abs(dx) < 6) return;
    pulled = true;
    waiting = 0;
    train.classList.add("held");
    train.scrollLeft = grab.left - dx;
  });
  addEventListener("pointerup", () => {
    if (!grab) return;
    grab = null;
    train.classList.remove("held");
    if (pulled) go(current);
  });
  train.addEventListener("click", e => {
    if (pulled) { e.stopPropagation(); pulled = false; }
  }, true);

  train.addEventListener("keydown", e => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    go(current + (e.key === "ArrowRight" ? 1 : -1));
  });
  $("back").addEventListener("click", () => go(current - 1));
  $("next").addEventListener("click", () => go(current + 1));
  addEventListener("resize", () => train.scrollTo({ left: centre(cars[current]) }));
  show(0);
  train.scrollTo({ left: centre(cars[0]) });

  /* ---------- sky, river, stations ---------- */
  $("sky").innerHTML = `<svg viewBox="-60 -60 120 120">${MOTIF.sun()}</svg>`;
  $("river").innerHTML = `<svg width="100%" height="100%"><defs><pattern id="water" width="180" height="60" patternUnits="userSpaceOnUse"><path d="M0 12q22-12 45 0t45 0t45 0t45 0M0 50q22-12 45 0t45 0t45 0t45 0" fill="none" stroke="${PAPER}" stroke-width="2"/><g transform="translate(90 31) scale(.55)">${fish(0, 0, YELLOW)}</g></pattern></defs><rect width="100%" height="100%" fill="${BLUE}"/><rect width="100%" height="100%" fill="url(#water)"/></svg>`;

  const ART = ["tree", "lotus", "fish", "sun"];
  ME.journey.forEach((stop, i) => {
    const item = make("li");
    item.innerHTML = `<svg viewBox="-52 -52 104 104" aria-hidden="true">${MOTIF[ART[i % 4]]()}</svg>`;
    item.append(make("h3", "", stop.place), make("p", "hindi", stop.hindi), make("p", "when", stop.when), make("p", "", stop.what));
    $("stations").append(item);
  });
})();
