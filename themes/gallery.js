/* The collection page. The list and the calendar both come from ../themes.js. */
(function () {
  "use strict";
  const { themes, monthOf, today } = window.ROTATION;
  const $ = id => document.getElementById(id);
  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  };
  // two sizes of each screenshot: -s is 360px wide, the other 720px
  const shot = (theme, size) => {
    const img = make("img");
    if (size === "fit") {
      img.sizes = "(max-width: 600px) 94vw, (max-width: 900px) 47vw, 380px";
      img.srcset = `shots/${theme.id}-s.webp 360w, shots/${theme.id}.webp 720w`;
    }
    img.alt = "";
    img.width = 720;
    img.height = 450;
    img.decoding = "async";
    if (size === "large") img.fetchPriority = "high";
    else img.loading = "lazy";
    // set last, so the settings above apply to the download
    img.src = `shots/${theme.id}${size === "large" ? "" : "-s"}.webp`;
    return img;
  };
  // dates are plain calendar dates, so format them in UTC
  const say = (y, m, d, options) => new Date(Date.UTC(y, m, d)).toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });

  const now = today();
  const current = monthOf(now.year, now.month)[now.day - 1];

  document.querySelectorAll(".count, #total").forEach(el => (el.textContent = themes.length));

  /* ---------- today ---------- */
  const words = make("span", "words");
  words.append(
    make("span", "when", `Today, ${say(now.year, now.month, now.day, { weekday: "long", day: "numeric", month: "long" })}`),
    make("strong", "", current.name),
    make("span", "does", current.does),
    make("span", "enter", "Step inside →")
  );
  $("today").href = `${current.id}/`;
  $("today").append(shot(current, "large"), words);

  /* ---------- the month ---------- */
  let year = now.year, month = now.month;
  function calendar() {
    const list = monthOf(year, month);
    $("h-month").textContent = say(year, month, 1, { month: "long", year: "numeric" });
    $("rule").textContent = list.length > themes.length
      ? `${list.length} days, ${themes.length} looks: only one comes round twice.`
      : "Every day this month is a different look.";
    const blanks = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
    const cells = Array.from({ length: blanks }, () => make("li", "blank"));
    list.forEach((theme, i) => {
      const day = i + 1;
      const age = Date.UTC(year, month, day) - Date.UTC(now.year, now.month, now.day);
      const cell = make("li", age === 0 ? "now" : age < 0 ? "past" : "");
      const link = make("a");
      link.href = `${theme.id}/`;
      link.title = theme.name;
      link.setAttribute("aria-label", `${say(year, month, day, { day: "numeric", month: "long" })}: ${theme.name}`);
      link.append(shot(theme, "small"), make("b", "", String(day)), make("span", "", theme.name));
      cell.append(link);
      cells.push(cell);
    });
    $("days").replaceChildren(...cells);
    // the calendar starts in January 2026
    $("prev").disabled = year === 2026 && month === 0;
  }
  function turn(by) {
    const d = new Date(Date.UTC(year, month + by, 1));
    year = d.getUTCFullYear();
    month = d.getUTCMonth();
    calendar();
  }
  $("prev").addEventListener("click", () => turn(-1));
  $("next").addEventListener("click", () => turn(1));
  calendar();

  /* ---------- the collection ---------- */
  // the next day after today on which each look opens
  const coming = new Map();
  for (let step = 0; step < 4 && coming.size < themes.length; step++) {
    const d = new Date(Date.UTC(now.year, now.month + step, 1));
    const y = d.getUTCFullYear(), m = d.getUTCMonth();
    monthOf(y, m).forEach((theme, i) => {
      if ((step > 0 || i + 1 > now.day) && !coming.has(theme.id)) coming.set(theme.id, say(y, m, i + 1, { day: "numeric", month: "long" }));
    });
  }

  themes.forEach((theme, i) => {
    const item = make("li", theme === current ? "now" : "");
    const link = make("a");
    link.href = `${theme.id}/`;
    const frame = make("span", "frame");
    frame.append(shot(theme, "fit"));
    const words = make("span", "words");
    words.append(
      make("strong", "", theme.name),
      make("span", "does", theme.does),
      make("span", "when", theme === current ? "On ratn.fyi today" : `Next on ${coming.get(theme.id)}`)
    );
    link.append(frame, make("span", "number", String(i + 1).padStart(2, "0")), words);
    item.append(link);
    $("looks").append(item);
  });
})();
