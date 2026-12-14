/* Six books on a shelf. Each one is a spread; choosing another turns a real leaf. */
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
  const wide = matchMedia("(min-width: 761px)");

  /* ---------- the plates, in pen and ink ---------- */
  const plate = body => `<svg viewBox="0 0 200 160" aria-hidden="true"><g fill="none" stroke="#3b2a1a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
  const hatch = (x, y, w, n) => Array.from({ length: n }, (_, i) => `M${x + i * 6} ${y}l-${w} ${w}`).join("");
  const PLATES = [
    // a calendar ruled into a week
    plate(`<rect x="36" y="30" width="128" height="104"/><path d="M36 54H164M68 30V134M100 54V134M132 54V134M36 80H164M36 106H164M60 20v20M140 20v20"/><path d="${hatch(78, 60, 12, 3)}M104 86h24v16h-24zM40 112h24v16H40zM136 60h24v16h-24z"/><path d="M16 146H184"/>`),
    // a glass over a page of ticks
    plate(`<path d="M40 18H128L146 36V142H40zM128 18V36H146"/><path d="M52 50l5 5l9-11M76 52h46M52 76l5 5l9-11M76 78h30M52 102l5 5l9-11M76 104h24"/><circle cx="128" cy="100" r="28" stroke-width="5"/><path d="M148 122l26 26" stroke-width="9"/>`),
    // a shield on a phone
    plate(`<rect x="62" y="10" width="76" height="140" rx="12"/><path d="M88 20h24M100 46l30 11q-2 46-30 62q-28-16-30-62zM86 82l10 11l20-23"/><path d="${hatch(30, 50, 16, 4)}M150 90l-16 16m22-16l-16 16m22-16l-16 16"/>`),
    // shelves of stock
    plate(`<path d="M30 16V148M170 16V148M30 58H170M30 102H170M30 146H170"/><path d="M42 30h28v28H42zM80 40h20v18H80zM112 26h40v32h-40zM40 76h44v26H40zM98 70h24v32H98zM132 82h26v20h-26zM46 118h26v28H46zM84 126h38v20H84zM134 114h24v32h-24z"/><path d="${hatch(122, 30, 20, 4)}${hatch(50, 82, 14, 4)}"/>`),
    // a lamp over a desk
    plate(`<path d="M16 120H184M32 120v30M168 120v30M70 56h84v50H70zM112 106v14M92 120h40M82 70h40M82 82h56M92 92h28"/><path d="M34 120V70L54 40M42 32l26 18l-18 10z"/><path d="M60 62l-6 14M68 58l2 16M52 62l-12 10"/><circle cx="170" cy="28" r="12"/>`)
  ];

  const me = { short: "Ratn", title: ME.name, tools: "An unfinished autobiography",
    story: "Associate Software Developer at Walker Digital Table Systems. I grew up in Samastipur, Bihar, and studied in Longowal and Patiala. I like building things that people actually use." };
  const SPINES = [["#7a1f2b", 190], ["#1f4d3a", 168], ["#24406e", 182], ["#8a5a14", 160], ["#4a2a5e", 176], ["#2b2b30", 156]];
  const books = [me, ...ME.projects].map((item, i) => ({ ...item, i, colour: SPINES[i][0] }));
  let current = 0, turning = false;

  /* ---------- the shelf ---------- */
  const shelf = $("shelf");
  // books that are only furniture
  const filler = (count, seed) => {
    for (let k = 0; k < count; k++) {
      const dummy = make("span", "dummy");
      dummy.setAttribute("aria-hidden", "true");
      dummy.style.height = 110 + ((k + seed) * 37) % 70 + "px";
      dummy.style.background = ["#a5732f", "#5b6b4a", "#7d4a3a", "#3e5566", "#94663f"][(k + seed) % 5];
      shelf.append(dummy);
    }
  };
  filler(4, 1);
  books.forEach(item => {
    const button = make("button", "spine");
    button.type = "button";
    button.style.background = item.colour;
    button.style.height = SPINES[item.i][1] + "px";
    button.setAttribute("aria-label", item.title);
    button.append(make("span", "", item.short));
    button.addEventListener("click", () => open(item.i, true));
    item.button = button;
    shelf.append(button);
  });
  filler(4, 3);

  /* ---------- the pages ---------- */
  function leftPage(item) {
    const page = make("div", "inside");
    page.append(make("p", "chapter", item.i ? `Chapter ${item.i}` : "Frontispiece"));
    const art = make("div", "plate");
    if (item.i) art.innerHTML = PLATES[item.i - 1];
    else {
      const img = make("img");
      img.src = "../../me.jpg";
      img.alt = ME.name;
      art.append(img);
    }
    page.append(art, make("h2", "", item.title), make("p", "folio", String(item.i * 2 + 1)));
    return page;
  }
  function rightPage(item) {
    const page = make("div", "inside");
    page.append(make("p", "tools", item.tools));
    if (item.figure) {
      const figure = make("p", "figure", " " + item.unit);
      figure.prepend(make("b", "", item.figure));
      page.append(figure);
    }
    page.append(make("p", "story", item.story), make("p", "folio", String(item.i * 2 + 2)));
    return page;
  }

  const book = $("book");
  function show(item) {
    $("left").replaceChildren(leftPage(item));
    $("right").replaceChildren(rightPage(item));
  }

  function open(i, fromClick) {
    if (turning || i === current) return reveal(fromClick);
    const from = books[current], to = books[i], onward = i > current;
    current = i;
    mark();
    if (still || !wide.matches) {
      show(to);
      book.classList.remove("fresh");
      void book.offsetWidth;
      book.classList.add("fresh");
      return reveal(fromClick);
    }
    // a leaf lifts from one side and settles on the other
    turning = true;
    const leaf = make("div", "leaf " + (onward ? "onward" : "backward"));
    const front = make("div", "page face"), back = make("div", "page face reverse");
    front.classList.add(onward ? "right" : "left");
    back.classList.add(onward ? "left" : "right");
    front.append(onward ? rightPage(from) : leftPage(from));
    back.append(onward ? leftPage(to) : rightPage(to));
    leaf.append(front, back);
    book.append(leaf);
    $(onward ? "right" : "left").replaceChildren(onward ? rightPage(to) : leftPage(to));
    const done = () => {
      show(to);
      leaf.remove();
      turning = false;
    };
    leaf.addEventListener("animationend", done, { once: true });
    setTimeout(() => turning && leaf.isConnected && done(), 1200);
    reveal(fromClick);
  }

  function reveal(fromClick) {
    if (fromClick && !wide.matches) book.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
  }
  function mark() {
    books.forEach((b, j) => b.button.setAttribute("aria-pressed", j === current));
    $("back").disabled = current === 0;
    $("next").textContent = current === books.length - 1 ? "Back to the start" : "Turn the page →";
  }

  $("next").addEventListener("click", () => open((current + 1) % books.length));
  $("back").addEventListener("click", () => open(current - 1));
  $("left").addEventListener("click", () => wide.matches && current > 0 && open(current - 1));
  $("right").addEventListener("click", () => wide.matches && current < books.length - 1 && open(current + 1));
  addEventListener("keydown", e => {
    if (e.target.closest("textarea")) return;
    if (e.key === "ArrowRight" && current < books.length - 1) open(current + 1);
    if (e.key === "ArrowLeft" && current > 0) open(current - 1);
  });
  show(books[0]);
  mark();

  /* ---------- the cat ---------- */
  const SAYS = ["Mrrp.", "She is not for sale.", "Purrrr…", "Five more minutes."];
  let pokes = 0, nap = 0;
  $("cat").addEventListener("click", () => {
    $("cat").classList.add("awake");
    $("purr").textContent = SAYS[pokes++ % SAYS.length];
    clearTimeout(nap);
    nap = setTimeout(() => {
      $("cat").classList.remove("awake");
      $("purr").textContent = "";
    }, 2500);
  });

  ME.journey.forEach(stop => {
    const item = make("li");
    item.append(make("h3", "", stop.place), make("p", "when", stop.when), make("p", "", stop.what));
    $("marks").append(item);
  });

  $("form").addEventListener("submit", e => {
    e.preventDefault();
    const body = $("note").value.trim();
    location.href = `mailto:${ME.email}?subject=${encodeURIComponent("The guest book")}&body=${encodeURIComponent(body)}`;
    $("sent").textContent = `Signed. If no email app opened, send it to ${ME.email}.`;
  });
})();
