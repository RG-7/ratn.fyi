/* A stamp album: each stamp is a place or a project. */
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

  // Small flat pictures, one per stamp. Drawn on a 100 × 100 field.
  const ART = {
    samastipur: '<circle cx="74" cy="24" r="12" fill="#f4b41f"/><path d="M0 70H100V100H0Z" fill="#3d6b35"/><path d="M14 70V46L32 32L50 46V70Z" fill="#fbf1d8"/><path d="M10 48L32 30L54 48" fill="none" stroke="#8a2d1c" stroke-width="5"/><path d="M27 70V54H38V70Z" fill="#8a2d1c"/><path d="M0 86H100M0 94H100" stroke="#241a12" stroke-width="2"/><path d="M8 82V98M24 82V98M40 82V98M56 82V98M72 82V98M88 82V98" stroke="#241a12" stroke-width="3"/>',
    longowal: '<path d="M50 34C36 22 20 22 10 28V74C22 68 38 70 50 80C62 70 78 68 90 74V28C80 22 64 22 50 34Z" fill="#fbf1d8" stroke="#241a12" stroke-width="3"/><path d="M50 34V80M18 40q12-4 24 2M18 52q12-4 24 2M58 42q12-6 24-2M58 54q12-6 24-2" fill="none" stroke="#241a12" stroke-width="2.5"/>',
    patiala: '<path d="M30 92V42H70V92Z" fill="#fbf1d8"/><path d="M26 42L50 12L74 42Z" fill="#8a2d1c"/><circle cx="50" cy="56" r="11" fill="#fff" stroke="#241a12" stroke-width="3"/><path d="M50 56V49M50 56H56" stroke="#241a12" stroke-width="2.5"/><path d="M43 92V78a7 8 0 0 1 14 0V92Z" fill="#241a12"/><path d="M8 92H92" stroke="#241a12" stroke-width="4"/>',
    walker: '<path d="M8 34H92V76H8Z" rx="8" fill="#1f6b4a" stroke="#fbf1d8" stroke-width="5"/><circle cx="30" cy="55" r="10" fill="#d2432a" stroke="#fbf1d8" stroke-width="3"/><circle cx="52" cy="55" r="10" fill="#f4b41f" stroke="#fbf1d8" stroke-width="3"/><path d="M66 46h12v18H66Z" fill="#fbf1d8" transform="rotate(10 72 55)"/><path d="M18 76V92M82 76V92" stroke="#241a12" stroke-width="5"/>',
    timetable: '<path d="M12 18H88V82H12Z" fill="#fbf1d8"/><path d="M12 34H88M12 50H88M12 66H88M31 18V82M50 18V82M69 18V82" stroke="#241a12" stroke-width="2"/><path d="M32 35h17v14H32zM51 51h36v14H51z" fill="#d2432a"/><path d="M13 67h36v14H13zM70 35h17v14H70z" fill="#f4b41f"/>',
    agent: '<circle cx="42" cy="42" r="26" fill="#fbf1d8" stroke="#241a12" stroke-width="6"/><path d="M62 62L86 86" stroke="#241a12" stroke-width="10" stroke-linecap="round"/><path d="M30 43l9 9l17-19" fill="none" stroke="#2f8a4c" stroke-width="7"/>',
    army: '<path d="M50 10L84 22V48C84 70 70 84 50 92C30 84 16 70 16 48V22Z" fill="#fbf1d8" stroke="#241a12" stroke-width="4"/><path d="M36 30H64V68H36Z" fill="#2a63a8"/><path d="M42 42l16 16M58 42L42 58" stroke="#fbf1d8" stroke-width="5"/>',
    invory: '<path d="M14 56H46V88H14ZM52 56H86V88H52ZM33 22H67V54H33Z" fill="#d9a35f" stroke="#241a12" stroke-width="3"/><path d="M26 56v10h8V56M64 56v10h8V56M46 22v10h8V22" fill="#fbf1d8" stroke="#241a12" stroke-width="2"/>',
    devagent: '<path d="M10 20H90V80H10Z" fill="#241a12"/><path d="M22 40l13 10l-13 10" fill="none" stroke="#7ee08a" stroke-width="5"/><path d="M42 62H62" stroke="#fbf1d8" stroke-width="5"/>'
  };

  const [home, longowal, patiala, walker] = ME.journey;
  const [timetable, tester, army, invory, devagent] = ME.projects;
  const place = (art, p, value, colour) => ({ art, value, colour, name: p.place, tag: p.when, title: p.place, text: p.what });
  const built = (art, p, value, colour) => ({ art, value, colour, name: p.short, tag: p.tools, title: p.title, text: p.story, figure: p.figure, unit: p.unit });

  const SETS = {
    places: [
      { portrait: true, value: "1", colour: "#8a2d1c", name: "Ratn", tag: "Portrait issue", title: ME.name, text: "Associate Software Developer at Walker Digital Table Systems, from Samastipur, Bihar." },
      place("samastipur", home, "HOME", "#8fc0d8"),
      place("longowal", longowal, "2020", "#c9a3c4"),
      place("patiala", patiala, "2023", "#e9b44c"),
      place("walker", walker, "NOW", "#b5473a")
    ],
    built: [
      built("timetable", timetable, "8000+", "#2a63a8"),
      built("agent", tester, "14000+", "#2f8a4c"),
      built("army", army, "250+", "#6b7040"),
      built("invory", invory, "NEW", "#c96a2b"),
      built("devagent", devagent, "DEV", "#54477a")
    ]
  };
  const total = SETS.places.length + SETS.built.length;

  function stamp(item) {
    const el = make("span", "stamp");
    const face = make("span", "face");
    face.style.background = item.colour;
    if (item.portrait) {
      const img = make("img");
      img.src = "../../me.jpg";
      img.alt = "";
      face.append(img);
    } else {
      face.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${ART[item.art]}</svg>`;
    }
    face.append(make("b", "value", item.value), make("span", "post", "RATN POST"));
    el.append(face, make("span", "name", item.name));
    return el;
  }

  const today = new Date().toLocaleDateString("en-GB",
    { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).toUpperCase();
  function postmark() {
    const mark = make("span", "postmark");
    mark.setAttribute("aria-hidden", "true");
    mark.innerHTML = '<svg viewBox="0 0 160 100"><g fill="none" stroke="currentColor" stroke-width="3"><circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="38" stroke-width="1.5"/><path d="M98 32q10-8 20 0t20 0t20 0M98 50q10-8 20 0t20 0t20 0M98 68q10-8 20 0t20 0t20 0"/></g><g fill="currentColor" text-anchor="middle" font-family="Courier Prime, monospace" font-weight="700"><text x="50" y="35" font-size="10">SAMASTIPUR</text><text class="date" x="50" y="55" font-size="11"></text><text x="50" y="74" font-size="10">BIHAR</text></g></svg>';
    mark.querySelector(".date").textContent = today;
    return mark;
  }

  const collected = new Set();
  const loupe = $("loupe"), detail = $("detail");

  function open(item, button) {
    if (!collected.has(item)) {
      collected.add(item);
      button.querySelector(".stamp").append(postmark());
      button.setAttribute("aria-label", `${item.title}, postmarked`);
      $("count").textContent = collected.size === total
        ? "All ten collected. Now send me a postcard."
        : `${collected.size} of ${total} collected`;
    }
    const big = stamp(item);
    big.setAttribute("aria-hidden", "true");
    const text = make("div", "words");
    const title = make("h3", "", item.title);
    title.id = "loupe-title";
    text.append(make("p", "tag", item.tag), title);
    if (item.figure) {
      const figure = make("p", "figure", " " + item.unit);
      figure.prepend(make("b", "", item.figure));
      text.append(figure);
    }
    text.append(make("p", "", item.text));
    detail.replaceChildren(big, text);
    // Let the postmark land before the closer look opens.
    setTimeout(() => { if (!loupe.open) loupe.showModal(); }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 420);
  }

  for (const [list, items] of Object.entries(SETS)) {
    for (const item of items) {
      const li = make("li");
      const button = make("button");
      button.type = "button";
      button.setAttribute("aria-label", item.title);
      button.append(stamp(item));
      button.addEventListener("click", () => open(item, button));
      li.append(button);
      $(list).append(li);
    }
  }
  loupe.addEventListener("click", e => { if (e.target === loupe) loupe.close(); });

  $("form").addEventListener("submit", e => {
    e.preventDefault();
    const from = $("from").value.trim();
    const body = $("text").value.trim() + (from ? "\n\n— " + from : "");
    location.href = `mailto:${ME.email}?subject=${encodeURIComponent("A postcard from your website")}&body=${encodeURIComponent(body)}`;
    $("note").textContent = `If no email app opened, copy your message and send it to ${ME.email}.`;
    const slot = document.querySelector(".slot");
    if (!slot.querySelector(".postmark")) slot.append(postmark());
  });
})();
