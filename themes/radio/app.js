/* A valve radio. The nearer the needle is to a station, the clearer its broadcast. */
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
  const tune = $("tune"), story = $("story"), eye = $("eye"), noise = $("noise");
  const LOW = +tune.min, HIGH = +tune.max;

  const me = { short: "About me", title: ME.name, tools: "Station announcement", photo: true,
    story: "This is Ratn Govindam, Associate Software Developer at Walker Digital Table Systems. I grew up in Samastipur, Bihar, studied in Longowal and Patiala, and like building things that people actually use." };
  // made-up frequencies, spread along the dial
  const stations = [me, ...ME.projects].map((item, i) => ({ ...item, at: 600 + i * 150 }));

  stations.forEach(station => {
    const mark = make("span", "", station.short);
    mark.style.left = (station.at - LOW) / (HIGH - LOW) * 100 + "%";
    mark.append(make("small", "", station.at));
    $("marks").append(mark);

    const key = make("button", "", station.short);
    key.type = "button";
    key.addEventListener("click", () => { glide(station.at); reveal(); });
    station.key = key;
    $("keys").append(key);
  });

  /* ---------- tuning ---------- */
  let current = null, gliding = 0;

  function update() {
    const f = +tune.value;
    const station = stations.reduce((a, b) => Math.abs(b.at - f) < Math.abs(a.at - f) ? b : a);
    const signal = Math.max(0, Math.min(1, (60 - Math.abs(station.at - f)) / 55));
    const heard = signal > 0.25 ? station : null;
    if (heard !== current) {
      current = heard;
      write(heard);
      stations.forEach(s => s.key.setAttribute("aria-pressed", s === heard));
    }
    story.style.filter = heard && signal < 1 ? `blur(${(1 - signal) * 5}px)` : "";
    noise.style.opacity = 1 - signal;
    eye.style.setProperty("--shadow", 8 + (1 - signal) * 110 + "deg");
    $("freq").textContent = `${f} kHz`;
    tune.setAttribute("aria-valuetext", heard ? `${f} kilohertz, ${heard.short}` : `${f} kilohertz, static`);
    $("seek").style.setProperty("--turn", (f - LOW) / (HIGH - LOW) * 270 - 135 + "deg");
    hiss(signal);
    return signal;
  }

  function write(station) {
    if (!station) {
      story.replaceChildren(make("p", "static", "kshhh… zzz… keep turning the dial."));
      return;
    }
    const parts = [make("p", "tools", station.tools), make("h2", "", station.title)];
    if (station.photo) {
      const img = make("img");
      img.src = "../../me.jpg";
      img.alt = ME.name;
      parts.unshift(img);
    }
    if (station.figure) {
      const figure = make("p", "figure", " " + station.unit);
      figure.prepend(make("b", "", station.figure));
      parts.push(figure);
    }
    parts.push(make("p", "", station.story));
    story.replaceChildren(...parts);
    chime(stations.indexOf(station));
  }

  // on a phone the broadcast sits under the radio, so bring it into view
  function reveal() {
    if (matchMedia("(max-width: 860px)").matches)
      document.querySelector(".programme").scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
  }

  // turn the dial smoothly, crackling on the way
  function glide(to) {
    cancelAnimationFrame(gliding);
    if (still) { tune.value = to; update(); return; }
    const from = +tune.value, began = performance.now();
    gliding = requestAnimationFrame(function step(now) {
      const t = Math.min(1, (now - began) / 700);
      tune.value = from + (to - from) * (1 - (1 - t) ** 3);
      if (t === 1) tune.value = to;
      update();
      if (t < 1) gliding = requestAnimationFrame(step);
    });
  }

  tune.addEventListener("input", () => { cancelAnimationFrame(gliding); update(); });
  $("seek").addEventListener("click", () => {
    const next = stations.find(s => s.at > +tune.value) || stations[0];
    glide(next.at);
    reveal();
  });

  /* ---------- the snow on the programme card ---------- */
  const paint = noise.getContext("2d"), grain = paint.createImageData(noise.width, noise.height);
  let last = 0;
  function snow(now) {
    if (noise.style.opacity > 0 && now - last > 80) {
      last = now;
      for (let i = 0; i < grain.data.length; i += 4) {
        grain.data[i] = grain.data[i + 1] = grain.data[i + 2] = Math.random() * 255;
        grain.data[i + 3] = 70;
      }
      paint.putImageData(grain, 0, 0);
    }
    if (!still) requestAnimationFrame(snow);
  }
  requestAnimationFrame(snow);

  /* ---------- sound, off until asked for ---------- */
  let audio, hissGain, on = false;

  function start() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return false;
    audio = new Context();
    const buffer = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (Math.random() < 0.002 ? 1 : 0.35);
    const source = audio.createBufferSource(), band = audio.createBiquadFilter();
    source.buffer = buffer;
    source.loop = true;
    band.type = "bandpass";
    band.frequency.value = 1800;
    band.Q.value = 0.6;
    hissGain = audio.createGain();
    hissGain.gain.value = 0;
    source.connect(band).connect(hissGain).connect(audio.destination);
    source.start();
    return true;
  }
  function hiss(signal) {
    if (hissGain) hissGain.gain.setTargetAtTime(on ? (1 - signal) * 0.09 : 0, audio.currentTime, 0.05);
  }
  // each station has its own three-note call sign
  function chime(n) {
    if (!on) return;
    [0, 4, 7].forEach((step, i) => {
      const tone = audio.createOscillator(), volume = audio.createGain();
      const at = audio.currentTime + i * 0.14;
      tone.type = "triangle";
      tone.frequency.value = 392 * 2 ** ((step + n * 2) / 12);
      volume.gain.setValueAtTime(0, at);
      volume.gain.linearRampToValueAtTime(0.07, at + 0.02);
      volume.gain.exponentialRampToValueAtTime(0.001, at + 0.5);
      tone.connect(volume).connect(audio.destination);
      tone.start(at);
      tone.stop(at + 0.55);
    });
  }
  $("sound").addEventListener("click", () => {
    if (!audio && !start()) return;
    audio.resume();
    on = !on;
    $("sound").setAttribute("aria-pressed", on);
    $("sound").querySelector("span").textContent = on ? "Sound on" : "Sound off";
    update();
    if (on && current) chime(stations.indexOf(current));
  });

  ME.journey.forEach(stop => {
    const item = make("li");
    const what = make("div");
    what.append(make("h3", "", stop.place), make("p", "", stop.what));
    item.append(make("span", "when", stop.when), what);
    $("schedule").append(item);
  });

  $("form").addEventListener("submit", e => {
    e.preventDefault();
    const body = $("note").value.trim();
    location.href = `mailto:${ME.email}?subject=${encodeURIComponent("Farmaish")}&body=${encodeURIComponent(body)}`;
    $("sent").textContent = `Received. If no email app opened, send it to ${ME.email}.`;
  });

  update();
})();
