/* One puppet, six acts. The bar follows your hand; the puppet swings after it. */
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

  const me = { short: "Meet Ratn", title: ME.name, tools: "Prologue",
    story: "Associate Software Developer at Walker Digital Table Systems. I grew up in Samastipur, Bihar, and studied in Longowal and Patiala. I like building things that people actually use." };

  /* ---------- the puppet ---------- */
  const INK = "#2a1009", GOLD = "#ffd23f";
  // what it holds in each act, drawn at the right hand
  const PROPS = [
    "",
    `<rect x="-22" y="-4" width="44" height="34" rx="3" fill="#2f4858" stroke="${INK}" stroke-width="3"/><path d="M-22 8H22M-22 19H22M-7-4V30M8-4V30" stroke="#fff4d6" stroke-width="2"/>`,
    `<circle cy="14" r="17" fill="#bfe3ff" fill-opacity=".7" stroke="${INK}" stroke-width="5"/><path d="M11 26L24 42" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`,
    `<path d="M0-6L22 2Q21 30 0 40Q-21 30-22 2Z" fill="#3f7a3a" stroke="${INK}" stroke-width="3"/><path d="M-9 14l7 8l13-15" fill="none" stroke="#fff4d6" stroke-width="4"/>`,
    `<rect x="-20" y="0" width="40" height="32" fill="#c98a45" stroke="${INK}" stroke-width="3"/><path d="M-20 10H20M0 0V10" stroke="${INK}" stroke-width="3"/>`,
    `<path d="M0 0V8" stroke="${INK}" stroke-width="3"/><rect x="-13" y="8" width="26" height="30" rx="8" fill="${GOLD}" stroke="${INK}" stroke-width="3"/><path d="M-13 17H13M-13 29H13" stroke="${INK}" stroke-width="2"/>`
  ];
  // skirt, coat, turban
  const COSTUME = [["#d7263d", "#f46036", "#ffd23f"], ["#1b7f79", "#d7263d", "#f46036"], ["#6a2c91", "#1b7f79", "#ffd23f"],
    ["#2f6b2f", "#8a1c1c", "#f46036"], ["#c0571b", "#2e4a8c", "#d7263d"], ["#2e4a8c", "#6a2c91", "#1fb5a8"]];

  const arm = (side, colour) => `<g class="arm" data-side="${side}"><path d="M-10 0Q0-8 10 0L7 66H-7Z" fill="${colour}" stroke="${INK}" stroke-width="3"/><circle cy="72" r="8" fill="#e8a878" stroke="${INK}" stroke-width="2.5"/>${side === 1 ? '<g class="prop" transform="translate(0 74)"></g>' : ""}</g>`;
  function dress(i) {
    const [skirt, coat, turban] = COSTUME[i];
    const stripes = [-54, -27, 0, 27, 54].map(x => `<path d="M${x * 0.28} 112L${x * 1.5} 238" stroke="${GOLD}" stroke-width="5"/>`).join("");
    $("body").innerHTML = `
      <g class="skirt"><path d="M-22 108H22L84 240Q42 258 0 244Q-42 258-84 240Z" fill="${skirt}" stroke="${INK}" stroke-width="3.5"/>${stripes}<path d="M-80 232Q-40 248 0 234Q40 248 80 232" fill="none" stroke="${GOLD}" stroke-width="7" stroke-dasharray="2 9" stroke-linecap="round"/></g>
      ${arm(-1, coat)}
      <path d="M-30 30Q0 20 30 30L23 112H-23Z" fill="${coat}" stroke="${INK}" stroke-width="3.5"/>
      <path d="M0 30V108" stroke="${GOLD}" stroke-width="4" stroke-dasharray="3 7" stroke-linecap="round"/><path d="M-24 104H24" stroke="${GOLD}" stroke-width="9"/>
      ${arm(1, coat)}
      <ellipse rx="27" ry="31" fill="#e8a878" stroke="${INK}" stroke-width="3"/>
      ${[-11, 11].map(x => `<path d="M${x - 10} -3Q${x} -13 ${x + 10} -3Q${x} 5 ${x - 10} -3Z" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="${x}" cy="-3" r="3.6" fill="${INK}"/><path d="M${x - 11} -13Q${x} -19 ${x + 11} -13" fill="none" stroke="${INK}" stroke-width="2.5"/>`).join("")}
      <path d="M-18 13Q-8 6 0 12Q8 6 18 13Q10 17 0 14Q-10 17-18 13Z" fill="${INK}"/><path d="M-6 20Q0 23 6 20" fill="none" stroke="#b3261e" stroke-width="3" stroke-linecap="round"/><circle cy="-17" r="3" fill="#b3261e"/>
      <path d="M-30-18Q-34-58 0-56Q36-60 30-18Q0-32-30-18Z" fill="${turban}" stroke="${INK}" stroke-width="3"/><path d="M-27-28Q0-48 27-30M-22-42Q2-58 24-44" fill="none" stroke="${INK}" stroke-width="1.8"/><circle cy="-40" r="6" fill="${GOLD}" stroke="${INK}" stroke-width="2"/><path d="M28-24q18 8 10 34" fill="none" stroke="${turban}" stroke-width="8" stroke-linecap="round"/>`;
    $("body").querySelector(".prop").innerHTML = PROPS[i];
  }

  /* ---------- the strings and the swing ---------- */
  const stage = $("stage"), strings = $("strings").children;
  let target = 200, bar = 200, x = 200, v = 0, lift = 0, liftSpeed = 0, frameId = 0;

  function pose(time) {
    const tilt = Math.max(-16, Math.min(16, (bar - x) * 0.35));
    const idle = still ? 0 : Math.sin(time / 420);
    const y = 150 - lift + idle * 3;
    $("body").setAttribute("transform", `translate(${x} ${y}) rotate(${tilt})`);
    $("body").querySelector(".skirt").setAttribute("transform", `rotate(${-tilt * 0.9 + v * 1.4 + idle * 2} 0 108)`);
    $("bar").setAttribute("transform", `translate(${bar} 0) rotate(${tilt * 0.6})`);
    const hands = {};
    for (const el of $("body").querySelectorAll(".arm")) {
      const side = +el.dataset.side;
      const angle = -side * (32 + lift * 0.9 + idle * side * 9) + v * 3;
      el.setAttribute("transform", `translate(${side * 29} 40) rotate(${angle})`);
      // where the hand ends up on the stage, for its string
      const a = angle * Math.PI / 180, t = tilt * Math.PI / 180;
      const hx = side * 29 - 72 * Math.sin(a), hy = 40 + 72 * Math.cos(a);
      hands[side] = [x + hx * Math.cos(t) - hy * Math.sin(t), y + hx * Math.sin(t) + hy * Math.cos(t)];
    }
    const head = [x + 56 * Math.sin(tilt * Math.PI / 180), y - 56 * Math.cos(tilt * Math.PI / 180)];
    [[bar - 62, hands[-1]], [bar, head], [bar + 62, hands[1]]].forEach(([from, to], i) =>
      strings[i].setAttribute("d", `M${from} 13L${to[0]} ${to[1]}`));
  }

  function run(time) {
    bar += (target - bar) * 0.14;
    v = (v + (bar - x) * 0.035) * 0.9;
    x += v;
    liftSpeed -= 0.9;
    lift = Math.max(0, lift + liftSpeed);
    if (lift === 0) liftSpeed = 0;
    pose(time);
    frameId = requestAnimationFrame(run);
  }

  const hop = () => { if (!still) liftSpeed = 11; };
  function follow(e) {
    const box = $("scene").getBoundingClientRect();
    target = Math.max(100, Math.min(300, (e.clientX - box.left) / box.width * 400));
    if (still) { bar = x = target; pose(0); }
  }
  stage.addEventListener("pointermove", follow);
  stage.addEventListener("pointerdown", e => { follow(e); hop(); });

  /* ---------- the acts ---------- */
  const acts = [me, ...ME.projects];
  let current = -1, swapping = 0;

  acts.forEach((act, i) => {
    const button = make("button", "", act.short);
    button.type = "button";
    button.addEventListener("click", () => play(i));
    act.button = button;
    $("acts").append(button);
  });

  function play(i) {
    if (i === current) { hop(); return; }
    const first = current < 0;
    current = i;
    acts.forEach((a, j) => a.button.setAttribute("aria-pressed", j === i));
    tell(i);
    clearTimeout(swapping);
    const change = () => {
      dress(i);
      pose(0);
      stage.classList.remove("closed");
      hop();
    };
    if (first || still) change();
    else {
      // the curtain falls while the puppet changes
      stage.classList.add("closed");
      swapping = setTimeout(change, 420);
    }
  }

  function tell(i) {
    const act = acts[i];
    const parts = [make("p", "tools", i ? `Act ${i} · ${act.tools}` : act.tools), make("h2", "", act.title)];
    if (i === 0) {
      const img = make("img");
      img.src = "../../me.jpg";
      img.alt = ME.name;
      parts.unshift(img);
    }
    if (act.figure) {
      const figure = make("p", "figure", " " + act.unit);
      figure.prepend(make("b", "", act.figure));
      parts.push(figure);
    }
    parts.push(make("p", "", act.story));
    const next = make("button", "next", i === acts.length - 1 ? "From the top" : "Next act");
    next.type = "button";
    next.addEventListener("click", () => play((i + 1) % acts.length));
    parts.push(next);
    $("script").replaceChildren(...parts);
  }

  play(0);
  if (!still) frameId = requestAnimationFrame(run);

  /* ---------- travels, applause, a note ---------- */
  ME.journey.forEach(stop => {
    const item = make("li");
    item.append(make("span", "when", stop.when), make("h3", "", stop.place), make("p", "", stop.what));
    $("bill").append(item);
  });

  let claps = 0;
  $("clap").addEventListener("click", () => {
    claps++;
    $("claps").textContent = claps === 1 ? "The puppet takes a bow." : `${claps} claps. Encore!`;
    hop();
    if (still) return;
    // marigold petals over the stage
    for (let i = 0; i < 18; i++) {
      const petal = make("i");
      petal.style.left = Math.random() * 100 + "%";
      petal.style.animationDelay = Math.random() * 0.4 + "s";
      petal.style.background = i % 3 ? "#ffb000" : "#ff5a36";
      $("petals").append(petal);
      setTimeout(() => petal.remove(), 2400);
    }
    stage.scrollIntoView({ block: "nearest", behavior: "smooth" });
  });

  $("form").addEventListener("submit", e => {
    e.preventDefault();
    const body = $("note").value.trim();
    location.href = `mailto:${ME.email}?subject=${encodeURIComponent("About the puppet show")}&body=${encodeURIComponent(body)}`;
    $("sent").textContent = `Thank you. If no email app opened, send it to ${ME.email}.`;
  });
})();
