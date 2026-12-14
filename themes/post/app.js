/* Six letters in a sorting rack. Take one and it opens on the table. */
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
  const table = $("table");

  const me = { short: "About me", title: "Hello, I'm Ratn", tools: "Read this one first", photo: true,
    story: "I'm an Associate Software Developer at Walker Digital Table Systems. I grew up in Samastipur, Bihar, and studied in Longowal and Patiala. I like building things that people actually use." };
  const letters = [me, ...ME.projects];
  const read = new Set();

  letters.forEach((item, i) => {
    const hole = make("button", "hole");
    hole.type = "button";
    const envelope = make("span", "envelope");
    envelope.append(make("span", "to", "To: you"), make("span", "stamp", String(i + 1)));
    hole.append(envelope, make("span", "label", item.short));
    hole.setAttribute("aria-label", `Open the letter: ${item.short}`);
    hole.addEventListener("click", () => open(i, true));
    item.hole = hole;
    $("rack").append(hole);
  });

  function count() {
    const left = letters.length - read.size;
    $("unread").textContent = left === 0 ? "You've read all your post." : `${left} unread letter${left === 1 ? "" : "s"} for you.`;
  }

  function open(i, fromClick) {
    const item = letters[i];
    read.add(i);
    count();
    letters.forEach((other, j) => {
      other.hole.setAttribute("aria-pressed", j === i);
      other.hole.classList.toggle("read", read.has(j));
    });

    const paper = make("article", "paper");
    if (item.photo) {
      const img = make("img");
      img.src = "../../me.jpg";
      img.alt = ME.name;
      paper.append(img);
    }
    paper.append(make("p", "ref", item.tools), make("h2", "", item.title));
    if (item.figure) {
      const figure = make("p", "figure", " " + item.unit);
      figure.prepend(make("b", "", item.figure));
      paper.append(figure);
    }
    paper.append(make("p", "", item.story), make("p", "sign-off", "Yours, Ratn"));
    if (i < letters.length - 1) {
      const next = make("button", "next", "Open the next one");
      next.type = "button";
      next.addEventListener("click", () => open(i + 1, true));
      paper.append(next);
    }
    const flap = make("div", "opened");
    flap.setAttribute("aria-hidden", "true");
    table.replaceChildren(flap, paper);
    if (fromClick && matchMedia("(max-width: 860px)").matches)
      table.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
  }

  function waiting() {
    table.replaceChildren(make("p", "empty", "Take a letter from the rack and it opens here."));
    count();
  }
  waiting();

  // the journey, sent as a telegram
  ME.journey.forEach(stop => {
    const item = make("li");
    item.append(make("b", "", `${stop.place} STOP`), make("span", "", `${stop.when} STOP`), make("p", "", `${stop.what.replace(/\.$/, "")} STOP`));
    $("wire").append(item);
  });

  $("form").addEventListener("submit", e => {
    e.preventDefault();
    const body = $("note").value.trim();
    const desk = $("form");
    desk.classList.remove("posting");
    void desk.offsetWidth;
    desk.classList.add("posting");
    setTimeout(() => {
      location.href = `mailto:${ME.email}?subject=${encodeURIComponent("A letter from your post office")}&body=${encodeURIComponent(body)}`;
      $("sent").textContent = `Posted. If no email app opened, send it to ${ME.email}.`;
      desk.classList.remove("posting");
    }, still ? 0 : 800);
  });
})();
