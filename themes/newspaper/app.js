/* Today's date in the masthead, and a crossword made from the stories. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  };

  $("date").textContent = new Date().toLocaleDateString("en-IN",
    { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).toUpperCase();

  // [answer, row, column, across?, clue]
  const WORDS = [
    ["PATIALA", 0, 0, true, "City of the B.Tech"],
    ["TIMETABLE", 0, 2, false, "What was untangled for 8,000+"],
    ["SAMASTIPUR", 2, 5, false, "Where it all started"],
    ["JAVA", 3, 4, true, "Language of the day job"],
    ["KAFKA", 5, 1, true, "Also used at Walker, with Spring Boot"],
    ["ARMY", 6, 7, false, "250+ of its soldiers tried the app"],
    ["FLUTTER", 7, 1, true, "The freelance toolkit"],
    ["INVORY", 11, 1, true, "Inventory platform, still being built"]
  ];

  const cells = new Map();
  const words = WORDS.map(([answer, row, col, across, clue]) => ({
    answer, across, clue,
    keys: [...answer].map((_, i) => `${row + (across ? 0 : i)},${col + (across ? i : 0)}`)
  }));
  words.forEach(word => word.keys.forEach((key, i) => {
    if (!cells.has(key)) {
      const [r, c] = key.split(",").map(Number);
      const box = make("span", "cell");
      box.style.gridArea = `${r + 1} / ${c + 1}`;
      const input = make("input");
      input.autocomplete = "off";
      input.setAttribute("autocapitalize", "characters");
      input.setAttribute("aria-label", `Row ${r + 1}, column ${c + 1}`);
      box.append(input);
      cells.set(key, { r, c, box, input, letter: word.answer[i], words: [] });
      $("grid").append(box);
    }
    cells.get(key).words.push(word);
  }));

  // Number the starting squares in reading order.
  let number = 0;
  [...cells.values()].sort((a, b) => a.r - b.r || a.c - b.c).forEach(cell => {
    const starting = words.filter(w => cells.get(w.keys[0]) === cell);
    if (!starting.length) return;
    number++;
    cell.box.append(make("small", "", String(number)));
    starting.forEach(w => (w.number = number));
  });

  let current = words[0];
  const select = word => {
    current = word;
    cells.forEach((cell, key) => cell.box.classList.toggle("active", word.keys.includes(key)));
  };
  const focus = key => { const cell = cells.get(key); if (cell) cell.input.focus(); };
  const step = (key, by) => focus(current.keys[current.keys.indexOf(key) + by]);

  [...words].sort((a, b) => a.number - b.number).forEach(word => {
    const item = make("li");
    item.value = word.number;
    const button = make("button", "", `${word.clue} (${word.answer.length})`);
    button.type = "button";
    button.addEventListener("click", () => {
      select(word);
      focus(word.keys.find(k => !cells.get(k).input.value) || word.keys[0]);
    });
    item.append(button);
    word.button = button;
    $(word.across ? "across" : "down").append(item);
  });

  function check() {
    const solved = words.filter(w => w.keys.every(k => cells.get(k).input.value === cells.get(k).letter));
    words.forEach(w => w.button.classList.toggle("solved", solved.includes(w)));
    cells.forEach(cell => cell.box.classList.toggle("right", cell.words.some(w => solved.includes(w))));
    $("status").textContent = solved.length === words.length
      ? "STOP PRESS: you solved it. Tell me, it's in the classifieds."
      : `${solved.length} of ${words.length} solved`;
  }

  cells.forEach((cell, key) => {
    cell.input.addEventListener("focus", () => {
      if (!cell.words.includes(current)) select(cell.words[0]); else select(current);
      cell.input.select();
    });
    // A second tap on a crossing square turns the other way.
    cell.input.addEventListener("pointerdown", () => {
      if (document.activeElement === cell.input && cell.words.length > 1)
        select(cell.words.find(w => w !== current));
    });
    // One keystroke gives one letter; some keyboards send a whole word at once.
    cell.input.addEventListener("input", e => {
      const letters = (e.data || cell.input.value).toUpperCase().replace(/[^A-Z]/g, "");
      const from = current.keys.indexOf(key);
      const targets = current.keys.slice(from, from + letters.length);
      cell.input.value = "";
      targets.forEach((k, i) => (cells.get(k).input.value = letters[i]));
      check();
      if (targets.length) focus(current.keys[Math.min(from + targets.length, current.keys.length - 1)]);
    });
    cell.input.addEventListener("keydown", e => {
      const move = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
      if (move) { e.preventDefault(); focus(`${cell.r + move[0]},${cell.c + move[1]}`); }
      else if (e.key === "Backspace" && !cell.input.value) { e.preventDefault(); step(key, -1); }
    });
  });

  $("reveal").addEventListener("click", () => {
    cells.forEach(cell => (cell.input.value = cell.letter));
    check();
    $("status").textContent = "All answers shown.";
  });
})();
