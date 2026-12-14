/* Six baskets, one thread. Each flower picked adds four blooms and tells one part of the story. */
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
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---------- the flowers, each drawn around 0,0 at radius 18 ---------- */
  const ring = (n, fn) => Array.from({ length: n }, (_, i) => fn(i * 360 / n)).join("");
  const marigold = (outer, inner, heart) =>
    ring(14, a => `<circle cx="0" cy="-12" r="6" fill="${outer}" transform="rotate(${a})"/>`) +
    ring(9, a => `<circle cx="0" cy="-7" r="5" fill="${inner}" transform="rotate(${a + 12})"/>`) +
    `<circle r="6" fill="${heart}"/>`;
  const BLOOMS = [
    { name: "Orange marigold", svg: marigold("#f07a00", "#ff9d1c", "#d96400") },
    { name: "Yellow marigold", svg: marigold("#f2b600", "#ffd21f", "#e09a00") },
    { name: "Rose", svg: `<circle r="17" fill="#b50f2e"/>` + ring(5, a => `<path d="M-13-4Q0-20 13-4Q0-10-13-4Z" fill="#e0314c" transform="rotate(${a})"/>`) + `<path d="M-7 1Q-5-8 4-6Q10 0 2 6Q-5 7-4 0Q0-4 3 0" fill="none" stroke="#ff8494" stroke-width="2"/>` },
    { name: "Jasmine", svg: ring(6, a => `<ellipse cx="0" cy="-9" rx="5.5" ry="10" fill="#fffdf2" stroke="#b9c7a0" transform="rotate(${a})"/>`) + `<circle r="4" fill="#f2c230"/>` },
    { name: "Lotus", svg: ring(8, a => `<path d="M0 0Q-10-10 0-19Q10-10 0 0Z" fill="#ef6fa0" transform="rotate(${a})"/>`) + ring(6, a => `<path d="M0 0Q-7-7 0-13Q7-7 0 0Z" fill="#ffaccb" transform="rotate(${a + 25})"/>`) + `<circle r="4.5" fill="#f2c230"/>` },
    { name: "Aparajita", svg: ring(5, a => `<path d="M0 0C-15-6-13-19 0-18C13-19 15-6 0 0Z" fill="#3a46b4" transform="rotate(${a})"/>`) + ring(5, a => `<path d="M0-3V-11" stroke="#c9cffc" stroke-width="2" transform="rotate(${a})"/>`) + `<circle r="3.5" fill="#ffe680"/>` }
  ];

  const me = { short: "Me", title: ME.name, tools: "The flower seller",
    story: "Associate Software Developer at Walker Digital Table Systems. I grew up in Samastipur, Bihar, and studied in Longowal and Patiala. I like building things that people actually use." };
  const items = [me, ...ME.projects].map((item, i) => ({ ...item, i, bloom: BLOOMS[i], picked: false }));

  /* ---------- baskets ---------- */
  items.forEach(item => {
    const button = make("button", "basket");
    button.type = "button";
    button.setAttribute("aria-label", `${item.bloom.name}: ${item.short}`);
    // heap the blooms from the back of the basket to the front
    const heap = Array.from({ length: 22 }, (_, i) => {
      const row = i < 6 ? 0 : i < 13 ? 1 : 2;
      const x = 42 + rand() * 116, y = 42 + row * 16 + rand() * 12 + Math.abs(x - 100) * 0.18;
      return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${Math.floor(rand() * 360)}) scale(1.08)">${item.bloom.svg}</g>`;
    }).join("");
    button.innerHTML = `<svg viewBox="0 0 200 160" aria-hidden="true"><ellipse cx="100" cy="80" rx="88" ry="30" fill="#6d4418"/>${heap}<path d="M12 82Q100 122 188 82L166 148Q100 164 34 148Z" fill="#c8924c" stroke="#6d4418" stroke-width="4"/><g stroke="#8d5f28" stroke-width="3" fill="none"><path d="M20 104Q100 138 180 104M27 126Q100 156 173 126"/><path d="M48 99l8 54M80 106l3 52M120 106l-3 52M152 99l-8 54"/></g></svg>`;
    button.append(make("span", "name", item.short), make("span", "kind", item.bloom.name));
    button.addEventListener("click", () => pick(item.i, true));
    item.button = button;
    $("baskets").append(button);
  });

  /* ---------- the thread ---------- */
  const EACH = 4, TOTAL = items.length * EACH;
  const garland = $("garland");
  let strung = 0, hung = false;
  const NS = "http://www.w3.org/2000/svg";

  function emptyThread() {
    garland.setAttribute("aria-label", "Your garland");
    garland.innerHTML = `<path id="cord" d="M44 16C24 355 376 355 356 16" fill="none" stroke="#f4ead2" stroke-width="3"/><g id="blooms"></g>`;
  }
  // where the k-th flower comes to rest: the first one slides furthest
  const rest = (cord, k) => cord.getTotalLength() * (1 - (k + 1) / (TOTAL + 1));

  function string(item) {
    const cord = $("cord");
    for (let n = 0; n < EACH; n++) {
      const bloom = document.createElementNS(NS, "g");
      bloom.innerHTML = item.bloom.svg;
      $("blooms").append(bloom);
      const end = rest(cord, strung++);
      const place = d => {
        const p = cord.getPointAtLength(d);
        bloom.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${d % 90}) scale(.95)`);
      };
      if (still) { place(end); continue; }
      place(0);
      const began = performance.now() + n * 110;
      requestAnimationFrame(function slide(now) {
        if (!bloom.isConnected) return;
        const t = Math.max(0, Math.min(1, (now - began) / 700));
        place(end * (1 - (1 - t) ** 3));
        if (t < 1) requestAnimationFrame(slide);
      });
    }
  }

  function status() {
    const left = items.filter(i => !i.picked).length;
    $("count").textContent = hung ? "Your garland is over the door. Come in."
      : left === 6 ? "An empty thread. Pick your first flower."
      : left ? `${6 - left} of 6 flowers on the thread.`
      : "Your garland is ready.";
    $("hang").hidden = left > 0 || hung;
    $("again").hidden = left === 6;
  }

  function tell(item) {
    const parts = [make("p", "tools", `${item.bloom.name} · ${item.tools}`), make("h2", "", item.title)];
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
    $("slip").replaceChildren(...parts);
  }

  function pick(i, fromClick) {
    const item = items[i];
    items.forEach(it => it.button.setAttribute("aria-pressed", it === item));
    if (!item.picked && !hung) {
      item.picked = true;
      item.button.classList.add("picked");
      string(item);
    }
    tell(item);
    status();
    if (fromClick && matchMedia("(max-width: 860px)").matches)
      document.querySelector(".work").scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
  }

  // the finished string, looped across a doorway as a toran
  $("hang").addEventListener("click", () => {
    hung = true;
    const order = [...$("blooms").children].map(g => g.innerHTML);
    let leaves = "", flowers = "";
    for (let i = 0; i < 17; i++)
      leaves += `<path d="M0 0Q-11 22 0 50Q11 22 0 0ZM0 4V42" transform="translate(${40 + i * 20} 52)" fill="#2f7d32" stroke="#1d5421" stroke-width="1.5"/>`;
    order.forEach((bloom, k) => {
      const loop = Math.floor(k / 8), t = (k % 8 + 0.5) / 8;
      const x = 36 + loop * 109.3 + t * 109.3, y = 46 + Math.sin(t * Math.PI) * 44;
      flowers += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(.82)">${bloom}</g>`;
    });
    garland.innerHTML = `<rect x="36" y="40" width="328" height="260" fill="#7a3b1d"/><rect x="56" y="62" width="288" height="238" fill="#2a130c"/>
      <path d="M62 68h134v232H62zM204 68h134v232H204z" fill="#1f8f8a" stroke="#0e5a57" stroke-width="4"/>
      <g fill="none" stroke="#0e5a57" stroke-width="4"><path d="M80 90h98v80H80zM80 188h98v92H80zM222 90h98v80h-98zM222 188h98v92h-98z"/></g>
      <circle cx="186" cy="196" r="6" fill="#f2c230"/><circle cx="214" cy="196" r="6" fill="#f2c230"/>
      <rect x="20" y="28" width="360" height="16" fill="#b5652f"/>${leaves}${flowers}`;
    garland.setAttribute("aria-label", "Your garland hanging over a doorway");
    status();
  });

  $("again").addEventListener("click", () => {
    strung = 0;
    hung = false;
    items.forEach(item => {
      item.picked = false;
      item.button.classList.remove("picked");
      item.button.setAttribute("aria-pressed", "false");
    });
    emptyThread();
    welcome();
    status();
  });

  function welcome() {
    $("slip").replaceChildren(make("p", "wait", "Each basket has a story. Pick one and it goes on your thread."));
  }

  emptyThread();
  welcome();
  status();

  ME.journey.forEach(stop => {
    const item = make("li");
    item.append(make("p", "hindi", stop.hindi), make("h3", "", stop.place), make("p", "when", stop.when), make("p", "", stop.what));
    $("fields").append(item);
  });

  $("form").addEventListener("submit", e => {
    e.preventDefault();
    const body = $("note").value.trim();
    location.href = `mailto:${ME.email}?subject=${encodeURIComponent("A note with flowers")}&body=${encodeURIComponent(body)}`;
    $("sent").textContent = `On its way. If no email app opened, send it to ${ME.email}.`;
  });
})();
