/* Six tin toys. Turn the key until the spring is tight, and the toy goes. */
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
  const INK = "#3a2313";
  const toy = body => `<svg viewBox="0 0 300 300" aria-hidden="true"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;

  /* ---------- the toys ---------- */
  const TOYS = [
    // a jack-in-the-box with the shopkeeper inside
    toy(`<g class="pop"><path class="neck" d="M150 190l-24-16 48-16-48-16 48-16-24-12" fill="none"/><clipPath id="face"><circle cx="150" cy="88" r="52"/></clipPath><image href="../../me.jpg" x="86" y="30" width="128" height="119" clip-path="url(#face)" preserveAspectRatio="xMidYMid slice"/><circle cx="150" cy="88" r="52" fill="none" stroke="#e8503a" stroke-width="9"/></g>
      <rect x="80" y="180" width="140" height="100" fill="#2f7fc1"/><path d="M150 195l12 25h26l-21 17 8 28-25-16-25 16 8-28-21-17h26z" fill="#ffd23f"/><g class="lid"><rect x="74" y="164" width="152" height="18" fill="#e8503a"/></g>`),
    // a cuckoo clock
    toy(`<path d="M70 110L150 40l80 70z" fill="#b5522b"/><rect x="85" y="110" width="130" height="120" fill="#d99a52"/><circle cx="150" cy="170" r="42" fill="#fff6dd"/><path class="hand" d="M150 170V136"/><path d="M150 170h22"/><circle cx="150" cy="170" r="4" fill="${INK}"/><rect x="132" y="82" width="36" height="30" fill="#5a3a1a"/><g class="bird"><circle cx="150" cy="96" r="13" fill="#ffd23f"/><path d="M162 92l14 4-14 6z" fill="#e8503a"/><circle cx="152" cy="92" r="2.5" fill="${INK}"/></g><g class="swing"><path d="M150 230v30" /><circle cx="150" cy="268" r="14" fill="#e8b23a"/></g>`),
    // a tin robot
    toy(`<g class="march"><g class="leg a"><rect x="110" y="215" width="28" height="55" fill="#8aa0ab"/><rect x="100" y="262" width="44" height="16" fill="#e8503a"/></g><g class="leg b"><rect x="162" y="215" width="28" height="55" fill="#8aa0ab"/><rect x="156" y="262" width="44" height="16" fill="#e8503a"/></g><rect x="92" y="120" width="116" height="100" rx="10" fill="#7fc8c0"/><circle cx="122" cy="155" r="12" fill="#ffd23f" class="lamp"/><circle cx="160" cy="155" r="12" fill="#e8503a"/><path d="M112 188h76M112 202h76"/><g class="arm a"><path d="M92 135l-30 42" stroke-width="14"/></g><g class="arm b"><path d="M208 135l30 42" stroke-width="14"/></g><rect x="108" y="50" width="84" height="62" rx="10" fill="#c9d6dc"/><circle cx="130" cy="76" r="10" fill="#fff6dd" class="lamp"/><circle cx="170" cy="76" r="10" fill="#fff6dd" class="lamp"/><path d="M128 98h44M150 50V28"/><circle cx="150" cy="24" r="8" fill="#e8503a"/></g>`),
    // a drumming sentry
    toy(`<g class="march"><path d="M128 215v55M172 215v55" stroke-width="20"/><rect x="108" y="120" width="84" height="100" rx="12" fill="#3f7a3a"/><path d="M114 126l72 70M186 126l-72 70" stroke="#fff6dd"/><circle cx="150" cy="96" r="30" fill="#e8a878"/><circle cx="139" cy="94" r="3" fill="${INK}"/><circle cx="161" cy="94" r="3" fill="${INK}"/><path d="M138 108q12 8 24 0" fill="none"/><path d="M118 76q0-48 32-48t32 48z" fill="#2c4a9e"/><circle cx="150" cy="30" r="9" fill="#ffd23f"/><ellipse cx="150" cy="200" rx="46" ry="14" fill="#fff6dd"/><path d="M104 200v34q46 22 92 0v-34q-46 22-92 0z" fill="#e8503a"/><g class="stick a"><path d="M110 150l28 40" stroke-width="7"/></g><g class="stick b"><path d="M190 150l-28 40" stroke-width="7"/></g></g>`),
    // a delivery van full of parcels
    toy(`<g class="drive"><rect x="55" y="120" width="130" height="100" fill="#f2b90c"/><path d="M185 150h40l30 40v30h-70z" fill="#e8503a"/><path d="M195 160h24l18 24h-42z" fill="#bfe8ff"/><rect x="68" y="88" width="40" height="32" fill="#c98a45"/><rect x="114" y="74" width="46" height="46" fill="#b5763a"/><path d="M88 88v32M137 74v46"/><g class="wheel" style="transform-origin:95px 228px"><circle cx="95" cy="228" r="26" fill="#3a3a46"/><path d="M95 206v44M73 228h44" stroke="#c9d6dc"/></g><g class="wheel" style="transform-origin:215px 228px"><circle cx="215" cy="228" r="26" fill="#3a3a46"/><path d="M215 206v44M193 228h44" stroke="#c9d6dc"/></g></g>`),
    // a spinning top
    toy(`<ellipse cx="150" cy="272" rx="70" ry="10" fill="#3a2313" fill-opacity=".2" stroke="none"/><g class="spin"><path d="M150 40v45" stroke-width="12"/><path d="M60 150Q60 85 150 85t90 65q-30 60-90 118Q90 210 60 150z" fill="#e8503a"/><path d="M62 140q88 34 176 0M72 176q78 30 156 0" fill="none" stroke="#ffd23f" stroke-width="12"/><path d="M92 212q58 22 116 0" fill="none" stroke="#2f7fc1" stroke-width="10"/><path d="M150 268v8"/></g>`)
  ];

  const me = { short: "Jack-in-the-box", title: ME.name, tools: "The shopkeeper",
    story: "Associate Software Developer at Walker Digital Table Systems. I grew up in Samastipur, Bihar, and studied in Longowal and Patiala. I like building things that people actually use." };
  const NAMES = ["Jack-in-the-box", "Cuckoo clock", "Tin robot", "Drummer", "Delivery van", "Spinning top"];
  const items = [me, ...ME.projects].map((item, i) => ({ ...item, i, name: NAMES[i], played: false }));

  /* ---------- shelves ---------- */
  for (let row = 0; row < 2; row++) {
    const shelf = make("div", "shelf");
    for (const item of items.slice(row * 3, row * 3 + 3)) {
      const button = make("button");
      button.type = "button";
      button.setAttribute("aria-label", `${item.name}: ${item.short}`);
      const art = make("span", "art");
      art.innerHTML = TOYS[item.i].replace(/id="face"/, 'id="face-shelf"').replace("url(#face)", "url(#face-shelf)");
      button.append(art, make("span", "label", item.i ? item.short : "The shopkeeper"));
      button.addEventListener("click", () => take(item.i, true));
      item.button = button;
      shelf.append(button);
    }
    $("shelves").append(shelf);
  }

  /* ---------- the counter and the key ---------- */
  let current = 0, wound = 0, turn = 0, drag = null, running = 0;
  const key = $("key"), table = $("toy");

  function take(i, fromShelf) {
    clearTimeout(running);
    current = i;
    wound = 0;
    items.forEach((it, j) => it.button.setAttribute("aria-pressed", j === i));
    table.innerHTML = TOYS[i];
    table.classList.remove("go");
    $("spring").style.width = "0%";
    $("hint").textContent = `${items[i].name}. Turn the key: drag it round, or press it a few times.`;
    const next = make("p", "waiting", "Wind it up to read its tag.");
    $("tag").replaceChildren(next);
    if (fromShelf && matchMedia("(max-width: 860px)").matches)
      $("toy").scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
  }

  function wind(amount, degrees) {
    if (wound >= 1) return;
    wound = Math.min(1, wound + amount);
    turn += degrees;
    key.style.rotate = turn + "deg";
    $("spring").style.width = wound * 100 + "%";
    if (wound >= 1) release();
  }

  function release() {
    const item = items[current];
    table.classList.add("go");
    item.played = true;
    item.button.classList.add("played");
    $("hint").textContent = `There it goes! Press the key to wind it again.`;
    tell(item);
    // the spring runs down
    running = setTimeout(() => {
      wound = 0;
      $("spring").style.width = "0%";
      if (current !== 0) table.classList.remove("go");
    }, 5000);
  }

  function tell(item) {
    const parts = [make("p", "tools", item.tools), make("h2", "", item.title)];
    if (item.figure) {
      const figure = make("p", "figure", " " + item.unit);
      figure.prepend(make("b", "", item.figure));
      parts.push(figure);
    }
    parts.push(make("p", "", item.story));
    const next = make("button", "next", "Take the next toy");
    next.type = "button";
    next.addEventListener("click", () => take((item.i + 1) % items.length, true));
    parts.push(next);
    $("tag").replaceChildren(...parts);
  }

  const angleAt = e => {
    const r = key.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
  };
  key.addEventListener("pointerdown", e => {
    drag = { angle: angleAt(e), moved: 0 };
    key.setPointerCapture(e.pointerId);
  });
  key.addEventListener("pointermove", e => {
    if (!drag) return;
    const a = angleAt(e), d = ((a - drag.angle + 540) % 360) - 180;
    drag.angle = a;
    drag.moved += Math.abs(d);
    wind(Math.abs(d) / 540, d);
  });
  key.addEventListener("pointercancel", () => (drag = null));
  // a press (mouse, finger or keyboard) that didn't turn the key gives one click of the spring
  key.addEventListener("click", () => {
    if (!drag || drag.moved < 20) wind(0.34, 120);
    drag = null;
  });

  take(0);

  ME.journey.forEach(stop => {
    const item = make("li");
    item.append(make("span", "letter", stop.place[0]), make("h3", "", stop.place), make("p", "when", stop.when), make("p", "", stop.what));
    $("blocks").append(item);
  });

  $("form").addEventListener("submit", e => {
    e.preventDefault();
    const body = $("note").value.trim();
    location.href = `mailto:${ME.email}?subject=${encodeURIComponent("An order for the toy shop")}&body=${encodeURIComponent(body)}`;
    $("sent").textContent = `Order taken. If no email app opened, send it to ${ME.email}.`;
  });
})();
