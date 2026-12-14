/* The back of a painted lorry. Six panels; the tailgate drops to show what each one carries. */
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
  const truck = $("truck"), gate = $("gate"), inside = $("inside");

  /* ---------- the painted motifs ---------- */
  const around = (n, shape) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${i * 360 / n} 50 50)">${shape}</g>`).join("");
  const MOTIF = {
    lotus: () => around(10, `<path d="M50 50Q36 28 50 8Q64 28 50 50Z" fill="#f72585" stroke="#fff" stroke-width="2"/>`) + `<circle cx="50" cy="50" r="12" fill="#ffbe0b" stroke="#fff" stroke-width="2"/>`,
    sun: () => around(16, `<path d="M46 26L50 4L54 26Z" fill="#ff7b00"/>`) + `<circle cx="50" cy="50" r="26" fill="#ffbe0b" stroke="#fff" stroke-width="3"/><circle cx="50" cy="50" r="12" fill="#d62828"/>`,
    feather: () => `<path d="M50 96V60" stroke="#fff" stroke-width="3"/><ellipse cx="50" cy="44" rx="34" ry="42" fill="#0f8a4b" stroke="#fff" stroke-width="2"/><ellipse cx="50" cy="42" rx="23" ry="29" fill="#ffbe0b"/><ellipse cx="50" cy="44" rx="16" ry="20" fill="#0b6fb8"/><ellipse cx="50" cy="48" rx="9" ry="11" fill="#14213d"/>`,
    fish: () => [["", "#ffbe0b"], ["rotate(180 50 50)", "#4cc9f0"]].map(([turn, colour]) => `<g transform="${turn}"><path d="M14 32Q42 6 72 30L90 16V48L72 36Q42 58 14 32Z" fill="${colour}" stroke="#fff" stroke-width="2"/><circle cx="30" cy="30" r="3.5" fill="#14213d"/></g>`).join(""),
    hills: () => `<circle cx="50" cy="34" r="18" fill="#ffbe0b"/><path d="M4 80L34 36L52 62L68 44L96 80Z" fill="#0f8a4b" stroke="#fff" stroke-width="2"/><path d="M4 86q12-7 23 0t23 0t23 0t23 0" fill="none" stroke="#4cc9f0" stroke-width="5"/>`,
    star: () => around(8, `<path d="M50 50L40 26L50 4L60 26Z" fill="#4cc9f0" stroke="#fff" stroke-width="2"/>`) + around(8, `<circle cx="66" cy="11" r="4" fill="#ffbe0b"/>`) + `<circle cx="50" cy="50" r="10" fill="#d62828" stroke="#fff" stroke-width="2"/>`
  };

  const me = { short: "That's me", title: ME.name, tools: "The driver", photo: true,
    story: "Associate Software Developer at Walker Digital Table Systems. I grew up in Samastipur, Bihar, and studied in Longowal and Patiala. I like building things that people actually use." };
  const ART = ["photo", "lotus", "feather", "star", "fish", "hills"];
  let opened = null;

  [me, ...ME.projects].forEach((item, i) => {
    const panel = make("button", "panel");
    panel.type = "button";
    panel.setAttribute("aria-label", item.title);
    if (item.photo) {
      const img = make("img");
      img.src = "../../me.jpg";
      img.alt = "";
      panel.append(img);
    } else {
      panel.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 100 100" aria-hidden="true">${MOTIF[ART[i]]()}</svg>`);
    }
    panel.append(make("span", "", item.short));
    panel.addEventListener("click", () => drop(item, panel));
    gate.append(panel);
  });

  function drop(item, panel) {
    opened = panel;
    const parts = [make("p", "tools", item.tools), make("h2", "", item.title)];
    if (item.figure) {
      const figure = make("p", "figure", " " + item.unit);
      figure.prepend(make("b", "", item.figure));
      parts.push(figure);
    }
    parts.push(make("p", "", item.story));
    $("load").replaceChildren(...parts);
    truck.classList.add("open");
    gate.inert = true;
    inside.inert = false;
    $("shut").focus({ preventScroll: true });
  }
  function shut() {
    if (!opened) return;
    truck.classList.remove("open");
    gate.inert = false;
    inside.inert = true;
    opened.focus({ preventScroll: true });
    opened = null;
  }
  inside.inert = true;
  $("shut").addEventListener("click", shut);
  addEventListener("keydown", e => { if (e.key === "Escape") shut(); });

  /* ---------- the horn ---------- */
  let audio;
  $("horn").addEventListener("click", () => {
    if (!still) {
      truck.classList.remove("honk");
      void truck.offsetWidth;
      truck.classList.add("honk");
    }
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    audio = audio || new Context();
    audio.resume();
    const start = audio.currentTime;
    // two notes, twice
    [[370, 0], [466, 0.16], [370, 0.36], [466, 0.52]].forEach(([pitch, at]) => {
      const tone = audio.createOscillator(), volume = audio.createGain();
      tone.type = "sawtooth";
      tone.frequency.value = pitch;
      volume.gain.setValueAtTime(0, start + at);
      volume.gain.linearRampToValueAtTime(0.08, start + at + 0.02);
      volume.gain.linearRampToValueAtTime(0, start + at + 0.15);
      tone.connect(volume).connect(audio.destination);
      tone.start(start + at);
      tone.stop(start + at + 0.16);
    });
  });

  /* ---------- milestones ---------- */
  ME.journey.forEach(stop => {
    const item = make("li");
    const stone = make("div", "stone");
    stone.append(make("h3", "", stop.place), make("span", "", stop.hindi));
    item.append(stone, make("p", "when", stop.when), make("p", "", stop.what));
    $("miles").append(item);
  });

  $("form").addEventListener("submit", e => {
    e.preventDefault();
    const body = $("note").value.trim();
    location.href = `mailto:${ME.email}?subject=${encodeURIComponent("Horn OK Please")}&body=${encodeURIComponent(body)}`;
    $("sent").textContent = `Sent on its way. If no email app opened, send it to ${ME.email}.`;
  });
})();
