/* A printing terminal: every answer is printed onto the paper. */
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
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const log = $("log"), input = $("cmd");

  const slugs = ["timetable", "agent", "army", "invory", "devagent"];
  const p = (text, className) => make("p", className, text);
  const link = (text, href) => {
    const a = make("a", "", text);
    a.href = href;
    if (!href.startsWith("mailto:")) { a.target = "_blank"; a.rel = "noreferrer"; }
    return a;
  };
  const line = (...parts) => { const el = make("p"); el.append(...parts); return el; };
  // A word that runs a command when tapped.
  const run = (command, text) => {
    const b = make("button", "run", text || command);
    b.type = "button";
    b.addEventListener("click", () => enter(command));
    return b;
  };

  /* ---------- the portrait, struck out dot by dot ---------- */
  const photo = new Image();
  photo.src = "../../me.jpg";
  function portrait() {
    const canvas = make("canvas", "portrait");
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "Dot-matrix portrait of Ratn Govindam, smiling, in a suit");
    const cols = 76, rows = 80, cell = 8;
    canvas.width = cols * cell;
    canvas.height = rows * cell;
    const draw = () => {
      const small = make("canvas");
      small.width = cols;
      small.height = rows;
      const s = small.getContext("2d", { willReadFrequently: true });
      // Crop around the face, keeping the canvas shape.
      const h = photo.naturalHeight * 0.92, w = h * cols / rows;
      s.drawImage(photo, (photo.naturalWidth - w) / 2, photo.naturalHeight * 0.04, w, h, 0, 0, cols, rows);
      const px = s.getImageData(0, 0, cols, rows).data;
      const g = canvas.getContext("2d");
      g.fillStyle = "#22263a";
      let y = 0;
      const strike = () => {
        for (let step = 0; step < (still.matches ? rows : 2) && y < rows; step++, y++) {
          for (let x = 0; x < cols; x++) {
            const i = (y * cols + x) * 4;
            const light = (0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2]) / 255;
            const dark = Math.min(1, Math.max(0, (0.88 - light) * 1.35));
            if (dark < 0.06) continue;
            g.beginPath();
            g.arc(x * cell + cell / 2, y * cell + cell / 2, Math.sqrt(dark) * cell * 0.56, 0, 7);
            g.fill();
          }
        }
        if (y < rows) requestAnimationFrame(strike);
      };
      strike();
    };
    if (photo.complete) draw(); else photo.addEventListener("load", draw, { once: true });
    return canvas;
  }

  /* ---------- commands ---------- */
  function project(i) {
    const item = ME.projects[i];
    const out = [p(item.title, "big"), p(item.tools, "faint")];
    if (item.figure) out.push(line(make("b", "figure", item.figure), " " + item.unit));
    out.push(p(item.story), line("more: ", run("projects"), " · ", run("contact")));
    return out;
  }

  const commands = {
    help: () => [
      p("THINGS I CAN PRINT", "big"),
      ...[["about", "who I am"], ["projects", "what I've built"], ["journey", "how I got here"],
          ["contact", "how to reach me"], ["photo", "my face, in dots"], ["clear", "fresh paper"]]
        .map(([c, what]) => line(run(c), " — " + what)),
      p("There is also one command I didn't list. It starts with sudo.", "faint")
    ],
    about: () => [
      p("Hello. I'm Ratn."),
      p("I built a timetable system for 8,000+ students and faculty. Now I'm an Associate Software Developer at Walker Digital Table Systems, writing Java, Spring Boot and Kafka."),
      line("Try ", run("projects"), " or ", run("journey"), ".")
    ],
    photo: () => [portrait(), p("fig. 1 — me", "faint")],
    projects: () => [
      p("PROJECTS", "big"),
      ...ME.projects.map((item, i) => line((i + 1) + ". ", run(slugs[i], item.title), make("span", "note", item.figure ? "[" + item.figure + " " + item.unit + "]" : ""))),
      p("Tap a name, or type its number.", "faint")
    ],
    journey: () => [
      p("ROUTE SO FAR", "big"),
      ...ME.journey.flatMap(stop => [line(make("b", "", stop.place), "  (" + stop.when + ")"), p(stop.what, "indent")]),
      p("next: not decided yet.", "faint")
    ],
    contact: () => [
      p("REACH ME", "big"),
      line("email     ", link(ME.email, "mailto:" + ME.email)),
      line("github    ", link("github.com/RG-7", ME.github)),
      line("linkedin  ", link("linkedin.com/in/ratn", ME.linkedin))
    ],
    "sudo hire ratn": () => [
      p("[sudo] password for recruiter: ********"),
      p("PERMISSION GRANTED.", "big red"),
      line("One step left: ", link("send the offer to " + ME.email, "mailto:" + ME.email + "?subject=An%20offer"))
    ]
  };
  slugs.forEach((slug, i) => { commands[slug] = commands[String(i + 1)] = () => project(i); });

  /* ---------- printing ---------- */
  let queue = Promise.resolve();
  function print(nodes) {
    const block = make("div", "block");
    log.append(block);
    nodes.forEach((node, i) => {
      if (!still.matches) node.style.animationDelay = i * 90 + "ms";
      block.append(node);
    });
    return block;
  }

  function enter(raw, quiet) {
    const command = raw.trim().toLowerCase().replace(/\s+/g, " ");
    if (!command) return;
    if (command === "clear") { log.replaceChildren(); scrollTo(0, 0); return; }
    const known = Object.hasOwn(commands, command);
    const out = known ? commands[command]() : [
      p(command.startsWith("sudo") ? "Nice try. Only one sudo works here: sudo hire ratn" : "I don't know “" + raw.trim() + "”."),
      line("Type ", run("help"), " to see what I can print.")
    ];
    const block = print([p("ratn.fyi> " + raw.trim(), "echo"), ...out]);
    if (!quiet) block.scrollIntoView({ behavior: still.matches ? "auto" : "smooth", block: "start" });
  }

  const history = [];
  let at = 0;
  $("form").addEventListener("submit", e => {
    e.preventDefault();
    if (input.value.trim()) history.push(input.value);
    at = history.length;
    enter(input.value);
    input.value = "";
  });
  input.addEventListener("keydown", e => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      at = Math.max(0, Math.min(history.length, at + (e.key === "ArrowUp" ? -1 : 1)));
      input.value = history[at] || "";
    } else if (e.key === "Tab" && input.value && !e.shiftKey) {
      const match = Object.keys(commands).find(c => c.startsWith(input.value.toLowerCase()));
      if (match && match !== input.value) { e.preventDefault(); input.value = match; }
    }
  });

  ["about", "projects", "journey", "contact", "help", "clear"].forEach(c => $("keys").append(run(c)));

  enter("photo", true);
  enter("about", true);
})();
