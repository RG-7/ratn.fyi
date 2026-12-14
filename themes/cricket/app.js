/* One over, six balls: five projects and one for the visitor. */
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

  // How each ball is played: runs, shot direction (degrees, 0 = right) and the shout.
  const SHOTS = [
    [6, -100, "SIX!"], [4, 20, "FOUR!"], [6, 150, "SIX!"],
    [4, -35, "FOUR!"], [4, 200, "FOUR!"], [1, 70, "Quick single"]
  ];
  const last = { title: "The last ball is yours", tools: "Work, collaboration or hello", story: "Send me an idea and we'll run it together.", figure: "", unit: "" };
  const balls = [...ME.projects, last];
  const played = new Set();
  let busy = false;

  const bowl = $("bowl"), ball = $("ball"), bat = $("bat"), shots = $("shots"), call = $("call");
  const START = { x: 200, y: 254 }, HIT = { x: 204, y: 152 };

  const marks = balls.map((b, i) => {
    const item = make("li");
    const mark = make("button", "", "•");
    mark.type = "button";
    mark.setAttribute("aria-label", `Ball ${i + 1}: ${b.title}`);
    mark.addEventListener("click", () => play(i));
    item.append(mark);
    $("over").append(item);
    return mark;
  });

  function end(angle, runs) {
    const reach = runs === 1 ? 90 : 183, a = angle * Math.PI / 180;
    return { x: HIT.x + reach * Math.cos(a) * (runs === 1 ? 1 : 0.96), y: Math.max(14, Math.min(386, 200 + reach * Math.sin(a))) };
  }

  function move(from, to, ms, swell) {
    const at = (p, r) => ({ cx: p.x + "px", cy: p.y + "px", r: r + "px" });
    const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
    ball.style.cx = to.x + "px";
    ball.style.cy = to.y + "px";
    if (still.matches) return Promise.resolve();
    return ball.animate([at(from, 7), at(middle, 7 + swell), at(to, 7)], { duration: ms, easing: "linear" }).finished;
  }

  function report(i) {
    const b = balls[i], [runs, , shout] = SHOTS[i];
    const parts = [make("p", "shout", shout), make("h2", "", b.title), make("p", "tools", b.tools)];
    if (b.figure) {
      const figure = make("p", "figure");
      figure.append(make("b", "", b.figure), make("span", "", b.unit));
      parts.push(figure);
    }
    parts.push(make("p", "", b.story));
    if (b === last) {
      const link = make("a", "send", "Email me");
      link.href = "mailto:" + ME.email;
      parts.push(link);
    }
    call.replaceChildren(...parts);
    marks.forEach((m, n) => m.setAttribute("aria-current", n === i));
    marks[i].textContent = runs;
    marks[i].classList.add("done");
  }

  function score() {
    $("balls").textContent = played.size;
    $("runs").textContent = [...played].reduce((sum, i) => sum + SHOTS[i][0], 0);
    bowl.textContent = played.size === balls.length ? "New over" : "Bowl";
  }

  async function play(i) {
    if (busy) return;
    busy = true;
    // On a phone, bring the ground and the screen into view together.
    if (matchMedia("(max-width: 760px)").matches)
      document.querySelector(".match").scrollIntoView({ behavior: still.matches ? "auto" : "smooth" });
    const [runs, angle] = SHOTS[i];
    const to = end(angle, runs);
    await move(START, HIT, 420, 2);
    if (!still.matches) bat.animate(
      [{ transform: "rotate(0deg)" }, { transform: "rotate(70deg)", offset: 0.4 }, { transform: "rotate(0deg)" }],
      { duration: 380 });
    await move(HIT, to, runs === 1 ? 350 : 620, runs === 6 ? 9 : 2);
    if (!played.has(i)) {
      const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
      line.setAttribute("d", `M${HIT.x} ${HIT.y}L${to.x} ${to.y}`);
      line.setAttribute("class", "run" + runs);
      shots.append(line);
      played.add(i);
    }
    report(i);
    score();
    ball.style.cx = START.x + "px";
    ball.style.cy = START.y + "px";
    busy = false;
  }

  bowl.addEventListener("click", () => {
    if (busy) return;
    if (played.size === balls.length) {
      played.clear();
      shots.replaceChildren();
      marks.forEach((m, n) => { m.textContent = "•"; m.classList.remove("done"); });
    }
    play(balls.findIndex((_, i) => !played.has(i)));
  });

  /* ---------- scorebook: the journey ---------- */
  ME.journey.forEach((stop, i) => {
    const item = make("li");
    item.append(
      make("span", "when", stop.when),
      make("h3", "", stop.place),
      make("p", "", stop.what),
      make("span", "state", i === ME.journey.length - 1 ? "not out *" : "✓")
    );
    $("innings").append(item);
  });
})();
