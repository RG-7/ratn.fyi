/* Order from the board: the kettle pours, the slip tells the story, the tab keeps count. */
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
  const counter = $("counter"), slip = $("slip");

  const me = { short: "About me", title: ME.name, tools: "Start here",
    story: "I'm an Associate Software Developer at Walker Digital Table Systems. I grew up in Samastipur, Bihar, studied in Longowal and Patiala, and I like building things people actually use." };
  // what each one is called on the board: me first, then ME.projects in order
  const DRINKS = ["Cutting chai", "Masala chai", "Adrak chai", "Kadak chai", "Bun maska", "Elaichi chai"];
  const menu = [me, ...ME.projects].map((item, i) => ({ ...item, drink: DRINKS[i] }));
  const had = new Set();
  let pourTimer;

  menu.forEach((item, i) => {
    const button = make("button", "item");
    button.type = "button";
    button.setAttribute("aria-pressed", "false");
    const name = make("span", "name");
    name.append(make("b", "", item.drink), make("small", "", item.short));
    const price = item.figure ? item.figure : i === 0 ? "free" : "brewing";
    button.append(name, make("i"), make("span", "price", price));
    button.addEventListener("click", () => order(item, button));
    const li = make("li");
    li.append(button);
    $("menu").append(li);
  });

  function order(item, button) {
    document.querySelectorAll(".item").forEach(b => b.setAttribute("aria-pressed", b === button));
    const parts = [make("p", "tag", "order slip · " + item.drink), make("h2", "", item.title), make("p", "tools", item.tools)];
    if (item.figure) {
      const figure = make("p", "figure", " " + item.unit);
      figure.prepend(make("b", "", item.figure));
      parts.push(figure);
    }
    parts.push(make("p", "", item.story));
    slip.replaceChildren(...parts);

    // empty the glass, then pour again
    clearTimeout(pourTimer);
    counter.classList.remove("pouring", "served");
    void counter.offsetWidth;
    if (still) counter.classList.add("served");
    else {
      counter.classList.add("pouring");
      pourTimer = setTimeout(() => {
        counter.classList.remove("pouring");
        counter.classList.add("served");
      }, 1500);
    }
    addToTab(item);
    if (matchMedia("(max-width: 860px)").matches)
      counter.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
  }

  function addToTab(item) {
    if (had.has(item.drink)) return;
    if (!had.size) $("tab").replaceChildren();
    had.add(item.drink);
    const li = make("li");
    li.append(make("span", "", `${item.drink}, ${item.short}`), make("span", "", "₹0"));
    $("tab").append(li);
    $("total").textContent = had.size === menu.length
      ? "You've had the whole menu. The next one's on me."
      : `${had.size} of ${menu.length} tried`;
  }

  ME.journey.forEach(stop => {
    const item = make("li");
    item.append(make("span", "when", stop.when), make("h3", "", stop.place), make("p", "", stop.what));
    $("stops").append(item);
  });

  $("form").addEventListener("submit", e => {
    e.preventDefault();
    const body = $("note").value.trim();
    location.href = `mailto:${ME.email}?subject=${encodeURIComponent("Settling my chai tab")}&body=${encodeURIComponent(body)}`;
    $("sent").textContent = `Thank you. If no email app opened, send it to ${ME.email}.`;
  });
})();
