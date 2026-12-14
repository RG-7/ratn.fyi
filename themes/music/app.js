/* A harmonium. Six white keys tell the story; the seventh asks you to write. */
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

  const me = { short: "Me", title: ME.name, tools: "The one at the harmonium",
    story: "Associate Software Developer at Walker Digital Table Systems. I grew up in Samastipur, Bihar, and studied in Longowal and Patiala. I like building things that people actually use." };
  const items = [me, ...ME.projects];
  const NOTES = [["सा", "Sa", 261.63], ["रे", "Re", 293.66], ["ग", "Ga", 329.63], ["म", "Ma", 349.23], ["प", "Pa", 392], ["ध", "Dha", 440], ["नि", "Ni", 493.88]];
  // black keys, and the white key each one sits after
  const BLACKS = [[0, 277.18], [1, 311.13], [3, 369.99], [4, 415.3], [5, 466.16]];

  /* ---------- the reeds ---------- */
  let audio = null, muted = false;
  const sounding = new Map();
  function start(id, freq) {
    if (muted || sounding.has(id)) return;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    audio = audio || new Context();
    audio.resume();
    const now = audio.currentTime;
    const out = audio.createGain(), filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1900;
    out.gain.setValueAtTime(0, now);
    out.gain.linearRampToValueAtTime(0.11, now + 0.06);
    filter.connect(out).connect(audio.destination);
    // two reeds a hair apart, and one an octave down
    const reeds = [[freq, "sawtooth"], [freq * 1.005, "sawtooth"], [freq / 2, "square"]].map(([f, type]) => {
      const osc = audio.createOscillator();
      osc.type = type;
      osc.frequency.value = f;
      osc.connect(filter);
      osc.start();
      return osc;
    });
    sounding.set(id, { out, reeds });
  }
  function stop(id) {
    const note = sounding.get(id);
    if (!note) return;
    sounding.delete(id);
    const now = audio.currentTime;
    note.out.gain.cancelScheduledValues(now);
    note.out.gain.setValueAtTime(note.out.gain.value, now);
    note.out.gain.linearRampToValueAtTime(0, now + 0.3);
    note.reeds.forEach(osc => osc.stop(now + 0.32));
  }

  /* ---------- the keys ---------- */
  const harmonium = $("harmonium");
  const held = new Set();
  function down(key) {
    held.add(key.id);
    key.el.classList.add("down");
    harmonium.classList.add("pumping");
    start(key.id, key.freq);
  }
  function up(key) {
    held.delete(key.id);
    key.el.classList.remove("down");
    if (!held.size) harmonium.classList.remove("pumping");
    stop(key.id);
  }
  function wire(key, chosen) {
    const el = key.el;
    el.type = "button";
    el.addEventListener("pointerdown", () => { down(key); chosen(); });
    for (const type of ["pointerup", "pointerleave", "pointercancel"]) el.addEventListener(type, () => up(key));
    // Enter or Space on a focused key
    el.addEventListener("click", e => {
      if (e.detail) return;
      down(key);
      chosen();
      setTimeout(() => up(key), 500);
    });
  }

  const keys = NOTES.map(([hindi, name, freq], i) => {
    const key = { id: "w" + i, freq, el: make("button", "white") };
    key.el.append(make("b", "", hindi), make("span", "", i < 6 ? items[i].short : "Write"));
    key.el.setAttribute("aria-label", `${name}: ${i < 6 ? items[i].short : "write to me"}`);
    key.choose = () => (i < 6 ? sing(i) : invite());
    wire(key, key.choose);
    $("keys").append(key.el);
    return key;
  });
  BLACKS.forEach(([after, freq], i) => {
    const key = { id: "b" + i, freq, el: make("button", "black") };
    key.el.setAttribute("aria-label", "Black key");
    key.el.style.left = `${(after + 1) / NOTES.length * 100}%`;
    wire(key, () => {});
    $("keys").append(key.el);
  });

  /* ---------- the song sheet ---------- */
  function sheet(swara, name, parts) {
    const head = make("p", "swara", swara);
    head.append(make("small", "", name));
    $("sheet").replaceChildren(head, ...parts);
  }
  function sing(i) {
    const item = items[i];
    keys.forEach((k, j) => k.el.setAttribute("aria-pressed", j === i));
    const parts = [make("p", "tools", item.tools), make("h2", "", item.title)];
    if (i === 0) {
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
    sheet(NOTES[i][0], NOTES[i][1], parts);
  }
  function invite() {
    keys.forEach((k, j) => k.el.setAttribute("aria-pressed", j === 6));
    const link = make("a", "write", "Write your request");
    link.href = "#request";
    sheet(NOTES[6][0], NOTES[6][1], [make("p", "tools", "The last note is yours"), make("h2", "", "Say hello"), make("p", "", "You have heard the whole scale. Tell me what you're building."), link]);
  }
  sing(0);

  addEventListener("keydown", e => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.target.closest("textarea")) return;
    const key = keys[e.key - 1];
    if (key) { down(key); key.choose(); }
  });
  addEventListener("keyup", e => { if (keys[e.key - 1]) up(keys[e.key - 1]); });
  addEventListener("blur", () => keys.forEach(up));

  /* ---------- extras ---------- */
  let timers = [];
  $("tune").addEventListener("click", () => {
    timers.forEach(clearTimeout);
    keys.forEach(up);
    // a short walk up and down the scale
    const phrase = [0, 1, 2, 4, 2, 1, 0, 2, 4, 5, 4, 2, 1, 0];
    timers = phrase.flatMap((n, step) => [
      setTimeout(() => down(keys[n]), step * 330),
      setTimeout(() => up(keys[n]), step * 330 + 280)
    ]);
  });
  $("mute").addEventListener("click", () => {
    muted = !muted;
    if (muted) [...sounding.keys()].forEach(stop);
    $("mute").textContent = muted ? "Sound: off" : "Sound: on";
    $("mute").setAttribute("aria-pressed", muted);
  });

  ME.journey.forEach(stop => {
    const item = make("li");
    item.append(make("p", "when", stop.when), make("h3", "", stop.place), make("p", "", stop.what));
    $("years").append(item);
  });

  $("form").addEventListener("submit", e => {
    e.preventDefault();
    const body = $("note").value.trim();
    location.href = `mailto:${ME.email}?subject=${encodeURIComponent("A request from the music room")}&body=${encodeURIComponent(body)}`;
    $("sent").textContent = `Sent to the music stand. If no email app opened, send it to ${ME.email}.`;
  });
})();
