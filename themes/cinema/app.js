/* A painted hoarding. Each project is a reel you can play. */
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

  /* ---------- the portrait, repainted in poster colours ---------- */
  const photo = new Image();
  photo.addEventListener("load", () => {
    const canvas = $("paint"), g = canvas.getContext("2d", { willReadFrequently: true });
    const h = photo.naturalHeight * 0.96, w = h * canvas.width / canvas.height;
    g.filter = "blur(1.2px) contrast(1.15)";
    g.drawImage(photo, (photo.naturalWidth - w) / 2, photo.naturalHeight * 0.02, w, h, 0, 0, canvas.width, canvas.height);
    const image = g.getImageData(0, 0, canvas.width, canvas.height), px = image.data;
    // darkest to lightest, the way a hoarding painter would mix them
    const paints = [[38, 16, 40], [112, 30, 58], [196, 66, 44], [235, 138, 66], [250, 196, 128], [255, 236, 196]];
    for (let i = 0; i < px.length; i += 4) {
      const light = (0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2]) / 255;
      const [r, gr, b] = paints[Math.min(paints.length - 1, Math.floor(light * paints.length))];
      px[i] = r; px[i + 1] = gr; px[i + 2] = b;
    }
    g.putImageData(image, 0, 0);
  });
  photo.src = "../../me.jpg";

  /* ---------- lobby cards and the screen ---------- */
  // [colours, film-style name] in the order of ME.projects
  const SCENES = [
    ["#c4321f", "#f4b41f", "The Clash That Never Was"],
    ["#12706a", "#f2e3b3", "The Tireless Tester"],
    ["#3d4a22", "#e8c15a", "Banned!"],
    ["#7a1f5c", "#ffb08a", "Every Shop Its Own Way"],
    ["#1f3d7a", "#8fe0d0", "The Assistant"]
  ];
  const screen = $("screen"), scene = $("scene"), count = $("count");
  let timer;

  function play(project, i) {
    const [dark, light, name] = SCENES[i];
    screen.style.setProperty("--dark", dark);
    screen.style.setProperty("--light", light);
    const title = make("h3", "", project.title);
    title.id = "scene-title";
    const parts = [make("p", "film", name), title];
    if (project.figure) {
      const figure = make("p", "figure", " " + project.unit);
      figure.prepend(make("b", "", project.figure));
      parts.push(figure);
    }
    parts.push(make("p", "story", project.story), make("p", "tools", project.tools));
    scene.replaceChildren(...parts);
    screen.showModal();

    clearInterval(timer);
    let left = still ? 0 : 3;
    const tick = () => {
      screen.classList.toggle("counting", left > 0);
      count.textContent = left;
      if (left-- === 0) clearInterval(timer);
    };
    tick();
    if (!still) timer = setInterval(tick, 450);
  }
  screen.addEventListener("close", () => clearInterval(timer));
  screen.addEventListener("click", e => { if (e.target === screen) screen.close(); });

  ME.projects.forEach((project, i) => {
    const [dark, light, name] = SCENES[i];
    const card = make("button", "card");
    card.type = "button";
    card.style.setProperty("--dark", dark);
    card.style.setProperty("--light", light);
    card.setAttribute("aria-label", `Play the reel: ${project.title}`);
    card.append(make("span", "reel", `REEL ${i + 1}`), make("span", "film", name), make("span", "real", project.short));
    card.addEventListener("click", () => play(project, i));
    const item = make("li");
    item.append(card);
    $("cards").append(item);
  });

  ME.journey.forEach(stop => {
    const item = make("li");
    item.append(make("span", "when", stop.when), make("h3", "", stop.place), make("p", "", stop.what));
    $("strip").append(item);
  });
})();
