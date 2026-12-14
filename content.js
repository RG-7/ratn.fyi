/* The facts about me, shared by the themes. Edit here. */
window.ME = {
  name: "Ratn Govindam",
  hindi: "रत्न गोविन्दम",
  email: "rg.ratn@gmail.com",
  github: "https://github.com/RG-7",
  linkedin: "https://www.linkedin.com/in/ratn/",

  projects: [
    { code: "TT", title: "Timetable Management System", short: "Timetable", figure: "8,000+", unit: "students and faculty",
      tools: "Go · Flutter · PostgreSQL",
      story: "Academic scheduling without clashes: courses, faculty, rooms and time slots. It received about ₹20 lakh in institutional funding and handles timetable generation, teaching loads, role-based access, live changes and notifications." },
    { code: "AI", title: "AI Test Automation", short: "Test agent", figure: "14,000+", unit: "test cases",
      tools: "Python · Playwright · PostgreSQL · pgvector",
      story: "AI agents take a test case and product knowledge, run the real application in a browser and judge the result, instead of relying only on hand-written scripts." },
    { code: "SEC", title: "Banned App Check, Indian Army", short: "Army app", figure: "250+", unit: "soldiers tested it",
      tools: "Device security",
      story: "An application that identifies banned apps on a device, built for a setting where practical usability mattered a great deal." },
    { code: "INV", title: "Invory", short: "Invory", figure: "", unit: "",
      tools: "In progress · Go · PostgreSQL · Redis",
      story: "A multi-tenant inventory platform that adapts to each business. A medical supplier tracks expiry dates, an electrical distributor tracks wire sizes, and neither should be forced into the other's form." },
    { code: "DEV", title: "Developer Agent", short: "Dev agent", figure: "", unit: "",
      tools: "In progress · Java · Spring Boot · Local language models",
      story: "A personal experiment: an assistant that understands a project, inspects files, uses the terminal and investigates errors, with controlled execution." }
  ],

  // Oldest first.
  journey: [
    { place: "Samastipur", hindi: "समस्तीपुर", when: "Home", what: "Where I'm from. A town in Bihar." },
    { place: "Longowal", hindi: "लोंगोवाल", when: "2020 – 2023", what: "Diploma in Computer Science, Sant Longowal Institute of Engineering and Technology." },
    { place: "Patiala", hindi: "पटियाला", when: "2023 – 2026", what: "B.Tech in Computer Science, Thapar Institute, CGPA 7.45. Along the way: cyber security intern at Defronix, and freelance Flutter developer at RAPSAPP." },
    { place: "Walker Digital", hindi: "अभी यहाँ", when: "July 2026 – now", what: "Associate Software Developer at Walker Digital Table Systems. Java, Spring Boot, Kafka. In one effort, operations went from 3–5 seconds to under 1 second." }
  ]
};
