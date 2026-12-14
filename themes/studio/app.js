/* A darkroom. Each project is a blank print until it has been through the developer. */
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

  /* ---------- the pictures, drawn by hand in brown ink ---------- */
  const frame = body => `<svg viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" fill="#d9c7a3"/><g fill="none" stroke="#3a2614" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const PICTURE = {
    // a timetable chalked on a board
    board: frame(`<rect x="26" y="34" width="148" height="112" fill="#8d7656"/><g stroke="#efe2c4" stroke-width="2">${repeat(4, i => `<path d="M26 ${56 + i * 22}H174"/>`)}${repeat(4, i => `<path d="M${56 + i * 30} 34V146"/>`)}${[[62, 62], [122, 84], [92, 106], [152, 62], [62, 128]].map(([x, y]) => `<rect x="${x}" y="${y}" width="18" height="10" fill="#efe2c4"/>`).join("")}</g><path d="M50 146L38 186M150 146L162 186"/>`),
    // a glass held over a list of ticks
    glass: frame(`<rect x="34" y="24" width="112" height="152" fill="#efe2c4"/>${repeat(5, i => `<path d="M50 ${50 + i * 26}l7 7l12-14M82 ${52 + i * 26}H128"/>`)}<circle cx="128" cy="112" r="34" fill="#cbb58c" fill-opacity=".75" stroke-width="7"/><path d="M152 138L184 172" stroke-width="12"/>`),
    // a phone behind a shield
    shield: frame(`<rect x="56" y="24" width="88" height="152" rx="14" fill="#efe2c4"/><path d="M84 36H116"/><path d="M100 62L140 76Q138 128 100 148Q62 128 60 76Z" fill="#8d7656"/><path d="M80 104l14 15l28-32" stroke="#efe2c4" stroke-width="7"/>`),
    // shelves of stock
    shelves: frame(`<path d="M30 20V184M170 20V184M30 70H170M30 124H170M30 178H170" stroke-width="5"/>${[[42, 38, 34, 30], [84, 46, 26, 22], [126, 30, 32, 38], [40, 96, 46, 26], [100, 88, 28, 34], [138, 102, 24, 20], [44, 144, 28, 32], [82, 152, 40, 24], [134, 138, 28, 38]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#8d7656"/><path d="M${x + w / 2} ${y}v8"/>`).join("")}`),
    // a desk at night
    desk: frame(`<path d="M18 144H182M34 144V186M166 144V186" stroke-width="5"/><rect x="66" y="66" width="86" height="60" fill="#efe2c4"/><path d="M80 82h30M80 94h46M88 106h34M109 126V144M90 144h38"/><path d="M32 144V90L52 66" /><path d="M42 54l24 18l-16 10z" fill="#3a2614"/><circle cx="166" cy="40" r="14" fill="#efe2c4"/>`),
    home: frame(`<path d="M50 176V100L100 58L150 100V176Z" fill="#8d7656"/><path d="M88 176v-44h24v44M64 118h16v16H64zM120 118h16v16h-16zM18 176H182M24 176q2-60 2-62M26 114q-22-2-20-24q22-2 20 24q0-28 20-30q4 26-20 30"/>`),
    college: frame(`<path d="M30 176V92H170V176M22 92L100 44L178 92Z" fill="#8d7656"/>${repeat(5, i => `<path d="M${48 + i * 26} 104V160" stroke-width="7"/>`)}<path d="M18 176H182M100 44V22l24 8l-24 8"/>`),
    city: frame(`${[[20, 96, 34], [58, 56, 40], [102, 82, 34], [140, 40, 40]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${176 - y}" fill="#8d7656"/>${repeat(4, i => `<path d="M${x + 8} ${y + 16 + i * 20}h6M${x + w - 14} ${y + 16 + i * 20}h6" stroke="#efe2c4"/>`)}`).join("")}<path d="M12 176H188"/>`),
    office: frame(`<rect x="46" y="30" width="108" height="146" fill="#8d7656"/>${repeat(5, i => `<path d="M58 ${48 + i * 24}h22M92 ${48 + i * 24}h16M120 ${48 + i * 24}h22" stroke="#efe2c4" stroke-width="9"/>`)}<path d="M20 176H180M88 176v-24h24v24"/>`)
  };

  const me = { short: "That's me", title: ME.name, tools: "Studio portrait", portrait: true,
    story: "Associate Software Developer at Walker Digital Table Systems. I grew up in Samastipur, Bihar, and studied in Longowal and Patiala. I like building things that people actually use." };
  const ART = [null, "board", "glass", "shield", "shelves", "desk"];
  const picture = i => i === 0 ? '<img src="../../me.jpg" alt="">' : PICTURE[ART[i]];
  const shots = [me, ...ME.projects].map((item, i) => ({ ...item, i, done: false }));

  shots.forEach(shot => {
    const button = make("button", "print");
    button.type = "button";
    button.setAttribute("aria-label", `Develop: ${shot.short}`);
    const paper = make("span", "image");
    button.append(make("span", "peg"), paper, make("span", "pencil", shot.short));
    button.addEventListener("click", () => load(shot));
    shot.el = button;
    $("line").append(button);
  });

  /* ---------- the tray ---------- */
  let current = null, progress = 0, frameId = 0, before = 0;
  const tray = $("tray"), rock = $("rock");

  function load(shot) {
    cancelAnimationFrame(frameId);
    current = shot;
    shots.forEach(s => s.el.setAttribute("aria-pressed", s === shot));
    const print = make("div", "wet");
    print.innerHTML = picture(shot.i);
    tray.replaceChildren(print);
    progress = shot.done || still ? 1 : 0;
    before = 0;
    rock.disabled = progress === 1;
    show();
    if (progress === 1) finish();
    else {
      $("back").replaceChildren(make("p", "wait", "Developing… rock the tray to hurry it along."));
      frameId = requestAnimationFrame(develop);
    }
    if (matchMedia("(max-width: 860px)").matches)
      tray.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
  }

  function show() {
    const print = tray.firstElementChild;
    // a print comes up faint and flat first, then gains its blacks
    print.firstElementChild.style.opacity = Math.min(1, progress * 1.25);
    print.firstElementChild.style.filter = `sepia(.5) contrast(${0.35 + progress * 0.7}) brightness(${1.45 - progress * 0.45})`;
  }

  function develop(now) {
    if (before) progress = Math.min(1, progress + (now - before) / 4200);
    before = now;
    show();
    if (progress < 1) frameId = requestAnimationFrame(develop);
    else finish();
  }

  function agitate(amount) {
    if (!current || progress >= 1) return;
    progress = Math.min(1, progress + amount);
    tray.classList.remove("rocking");
    void tray.offsetWidth;
    tray.classList.add("rocking");
    show();
  }
  rock.addEventListener("click", () => agitate(0.22));
  let lastX = null;
  tray.addEventListener("pointermove", e => {
    if (lastX !== null && Math.abs(e.clientX - lastX) > 14) {
      agitate(0.035);
      lastX = e.clientX;
    } else if (lastX === null) lastX = e.clientX;
  });

  function finish() {
    const shot = current;
    cancelAnimationFrame(frameId);
    rock.disabled = true;
    shot.done = true;
    const hung = shot.el.querySelector(".image");
    hung.innerHTML = picture(shot.i);
    shot.el.classList.add("done");
    const parts = [make("p", "tools", shot.tools), make("h3", "", shot.title)];
    if (shot.figure) {
      const figure = make("p", "figure", " " + shot.unit);
      figure.prepend(make("b", "", shot.figure));
      parts.push(figure);
    }
    parts.push(make("p", "", shot.story));
    const left = shots.filter(s => !s.done);
    if (left.length) {
      const next = make("button", "next", "Develop the next one");
      next.type = "button";
      next.addEventListener("click", () => load(left[0]));
      parts.push(next);
    } else parts.push(make("p", "all", "That's the whole roll."));
    $("back").replaceChildren(...parts);
  }

  $("back").append(make("p", "wait", "What's written on the back of each print shows up here."));

  /* ---------- the album ---------- */
  const PLACES = ["home", "college", "city", "office"];
  ME.journey.forEach((stop, i) => {
    const item = make("li");
    const photo = make("div", "mounted");
    photo.innerHTML = PICTURE[PLACES[i % 4]];
    item.append(photo, make("h3", "", stop.place), make("p", "when", stop.when), make("p", "", stop.what));
    $("album").append(item);
  });

  $("form").addEventListener("submit", e => {
    e.preventDefault();
    const body = $("note").value.trim();
    location.href = `mailto:${ME.email}?subject=${encodeURIComponent("A sitting at Ratn Studio")}&body=${encodeURIComponent(body)}`;
    $("sent").textContent = `Booked. If no email app opened, send it to ${ME.email}.`;
  });
})();
