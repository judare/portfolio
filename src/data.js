// Everything about Juan that both pages (classic and phone) show.

export const TZ = "America/Bogota";
export const EMAIL = "juan@blokay.com";

/**
 * Companies and projects, newest first.
 * Only on the phone: `cover` (background; `ink: "dark"` when it is a light one), `shot` (its real product, in
 * public/shots), `stats` (big figures) and `points` (the story without the figures; `items` when missing).
 */
export const projects = [
  {
    id: "talkia",
    name: "Talkia",
    url: "https://talkia.co",
    favicon: "/icons/talkia.svg",
    role: "Founder",
    years: "Now",
    tint: "#1c1c1e",
    cover: "linear-gradient(170deg, #35353a, #0b0b0d 70%)",
    shot: true,
    description: "AI employees that make calls, answer WhatsApp and keep the CRM up to date.",
    items: [
      "Started as a chat widget, became a team of AI employees",
      "Phone calls, WhatsApp, meetings and email",
      "Companies paying for it, run by a tiny team",
    ],
    kind: "work",
  },
  {
    id: "bemovil",
    name: "Bemovil",
    url: "https://bemovil.net",
    favicon: "/icons/bemovil.webp",
    role: "CPTO",
    years: "2024 – now",
    tint: "#3d1a78",
    cover: "linear-gradient(165deg, #7a3fe0, #35116f 75%)",
    shot: true,
    stats: [["20K+", "active merchants"], ["$30M", "a month"]],
    points: ["Joined in 2024 as Chief Growth Officer", "Now running product and technology"],
    description: "Digital services for small retailers across Colombia.",
    items: ["Joined in 2024 as Chief Growth Officer", "Now running product and technology", "20K+ active merchants, $30M a month"],
    kind: "work",
  },
  {
    id: "blokay",
    name: "Blokay",
    url: "https://blokay.com",
    favicon: "/icons/blokay.png",
    role: "Founder",
    years: "2024 – now",
    tint: "#161616",
    cover: "linear-gradient(165deg, #ffffff, #cfd3da)",
    ink: "dark",
    shot: true,
    description: "Internal tools built from SQL blocks. No deploys, no frontend.",
    items: ["Rust sandbox, Node backend", "Every customer is a fintech", "Bemovil runs all database access through it"],
    kind: "work",
  },
  {
    id: "pronty",
    name: "Pronty",
    favicon: "/logos/pronty.png",
    role: "CEO, co-founder",
    years: "2022 – 2024",
    tint: "#4c3fd6",
    cover: "linear-gradient(160deg, #6a60f5, #2b2670 80%)",
    stats: [["$100K", "raised from Platanus"], ["$2M", "GMV"], ["1,000", "merchants"]],
    points: ["Payments for restaurants and bars came first", "Then, helping small retailers sell more", "Sold to Bemovil in 2024"],
    description: "Started as payments for restaurants and bars, ended up helping small retailers sell more.",
    items: ["Raised $100K from Platanus", "$2M GMV, 1,000 merchants", "Sold to Bemovil in 2024"],
    kind: "work",
  },
  {
    id: "refacil",
    name: "Refácil",
    url: "https://refacil.co",
    favicon: "/icons/refacil.png",
    role: "CTO, co-founder",
    years: "2019 – 2022",
    tint: "#0a0a0a",
    cover: "linear-gradient(165deg, #12c4ea, #04506b 80%)",
    shot: true,
    stats: [["10M+", "transactions a month"]],
    points: ["Built the payments stack from zero", "Hired and ran the dev team"],
    description: "Payments for micro-retailers in Colombia.",
    items: ["Built the payments stack from zero", "10M+ transactions a month", "Hired and ran the dev team"],
    kind: "work",
  },
  {
    id: "blackbozz",
    name: "BlackBozz",
    favicon: "/logos/bozz.png",
    role: "CTO, co-founder",
    years: "2018 – 2019",
    tint: "#111111",
    cover: "linear-gradient(160deg, #4aa8dc, #123247 60%, #0a0d10)",
    description: "A small software shop doing B2B projects.",
    items: ["Ran engineering", "Built our own dev tools", "JavaScript all the way"],
    kind: "work",
  },
  {
    id: "parexton",
    name: "Parexton",
    url: "https://parexton.com",
    favicon: "/icons/parexton.png",
    role: "Developer, then architect",
    years: "2017 – 2018",
    tint: "#1f4fa3",
    cover: "linear-gradient(160deg, #4f93e6, #143a80 80%)",
    description: "Software factory for clients in Latin America.",
    items: ["Fullstack (PHP, JS)", "Promoted to architect", "Led my first client project"],
    kind: "work",
  },
  {
    id: "ases",
    name: "ASES",
    favicon: "/icons/ases.svg",
    role: "Co-founder, at 17",
    years: "2015 – 2016",
    tint: "#1f8a5b",
    cover: "linear-gradient(160deg, #6fd3a8, #11704d 80%)",
    description: "My first software business: a platform for schools.",
    items: ["Attendance, SMS to parents, ID cards, enrollment", "Used by real schools, like IED Juan XXIII", "Built it while still in school"],
    kind: "work",
  },
  {
    id: "fragua",
    name: "Fragua",
    url: "https://github.com/judare/fragua",
    linkLabel: "github.com/judare/fragua",
    favicon: "/logos/fragua.png",
    role: "My own dev workspace for macOS",
    years: "2026",
    tint: "#e5383b",
    cover: "linear-gradient(165deg, #ff5a4f, #8d1218 80%)",
    shot: true,
    stats: [["<1 s", "to open"], ["50 MB", "of RAM, idle"]],
    points: ["Rust + GPUI, no Electron", "Built around Claude Code, with its own MCP server", "WhatsApp, SSH, dev servers and focus mode inside"],
    description: "Terminal, editor, Git, Claude Code, servers and focus tools in one native window.",
    items: [
      "Rust + GPUI, no Electron: opens in under a second",
      "About 50 MB of RAM idle",
      "Built around Claude Code, with its own MCP server",
      "WhatsApp, SSH, dev servers and focus mode inside",
    ],
    kind: "project",
  },
  {
    id: "condor",
    name: "Proyecto Cóndor",
    short: "Cóndor",
    url: "https://github.com/proyecto-condor",
    linkLabel: "github.com/proyecto-condor",
    favicon: "/logos/condor.svg",
    role: "Open source, against fraud",
    years: "2026",
    tint: "#c21f26",
    cover: "linear-gradient(165deg, #fbf3ec, #eccfc2)",
    ink: "dark",
    shot: true,
    description: "Free, invisible protection against phishing and malware, for people nobody else protects.",
    items: [
      "Starting in Colombia and Ecuador",
      "Finds fake domains of real brands the day they show up",
      "Blocks them on the device and reports them so they go down for everyone",
      "Not a company. Code and data are open (MIT)",
    ],
    kind: "project",
  },
];
export const byId = Object.fromEntries(projects.map((p) => [p.id, p]));

export const beliefs = [
  "Businesses don't die from technical details.",
  "With AI, one person at 10x beats ten people.",
  "AI is only as good as the context and rails you give it.",
  "Life isn't complicated. We make it complicated.",
];

export const about = [
  "I build software for small businesses in Latin America. Payments for corner stores, tools for the people who run them, and now AI employees that pick up the phone.",
  "I started writing code as a kid making video games and started my first software business at 17.",
  "Today I run product and technology at Bemovil and I'm building Talkia.",
];

/** code → [English name, name in the world-atlas map data] */
export const countries = {
  co: ["Colombia"], ec: ["Ecuador"], pe: ["Peru"], mx: ["Mexico"], pa: ["Panama"], us: ["United States", "United States of America"],
  es: ["Spain"], pt: ["Portugal"], fr: ["France"], mc: ["Monaco"], it: ["Italy"], va: ["Vatican City", "Vatican"], be: ["Belgium"],
  lu: ["Luxembourg"], nl: ["Netherlands"], de: ["Germany"], at: ["Austria"], pl: ["Poland"], cz: ["Czechia"], sk: ["Slovakia"],
  hu: ["Hungary"], ro: ["Romania"], bg: ["Bulgaria"], gb: ["United Kingdom"], ch: ["Switzerland"], hr: ["Croatia"],
  si: ["Slovenia"], rs: ["Serbia"], ba: ["Bosnia and Herzegovina", "Bosnia and Herz."], xk: ["Kosovo"],
  mk: ["North Macedonia", "Macedonia"], al: ["Albania"], gr: ["Greece"], mt: ["Malta"], tr: ["Turkey"], eg: ["Egypt"],
  ae: ["United Arab Emirates"], th: ["Thailand"], cn: ["China"], kr: ["South Korea"], jp: ["Japan"],
  ph: ["Philippines"], vn: ["Vietnam"],
};
export const countryName = (cc) => countries[cc][0];
export const atlasName = (cc) => countries[cc][1] || countries[cc][0];

/**
 * [place, country, lat, lng, kind?, note?]. A place named like its country means I know I was there, not which city.
 * kind: home | lived | fav
 */
export const places = [
  ["Pereira", "co", 4.8143, -75.6946, "home", "Home"],
  ["Manizales", "co", 5.0703, -75.5138, null, "University"],
  ["Bogotá", "co", 4.711, -74.0721], ["Medellín", "co", 6.2442, -75.5812], ["Guatapé", "co", 6.2333, -75.1597],
  ["Cartagena", "co", 10.391, -75.4794], ["Santa Marta", "co", 11.2408, -74.199], ["Quimbaya", "co", 4.6233, -75.7631],
  ["Buga", "co", 3.9009, -76.2978],
  ["Ecuador", "ec", -0.1807, -78.4678], ["Peru", "pe", -12.0464, -77.0428],
  ["Mexico City", "mx", 19.4326, -99.1332], ["Panama City", "pa", 8.9824, -79.5199],
  ["Los Angeles", "us", 34.0522, -118.2437], ["Orlando", "us", 28.5383, -81.3792],
  ["Madrid", "es", 40.4168, -3.7038], ["Portugal", "pt", 38.7223, -9.1393], ["Paris", "fr", 48.8566, 2.3522], ["Monaco", "mc", 43.7384, 7.4246],
  ["Rome", "it", 41.9028, 12.4964], ["Florence", "it", 43.7696, 11.2558], ["Vatican City", "va", 41.9029, 12.4534],
  ["Bruges", "be", 51.2093, 3.2247], ["Luxembourg", "lu", 49.6116, 6.1319], ["Amsterdam", "nl", 52.3676, 4.9041],
  ["Berlin", "de", 52.52, 13.405], ["Vienna", "at", 48.2082, 16.3738], ["Warsaw", "pl", 52.2297, 21.0122], ["Prague", "cz", 50.0755, 14.4378],
  ["Bratislava", "sk", 48.1486, 17.1077], ["Hungary", "hu", 47.4979, 19.0402], ["Romania", "ro", 44.4268, 26.1025],
  ["Bulgaria", "bg", 42.6977, 23.3219], ["Scotland", "gb", 55.9533, -3.1883], ["Switzerland", "ch", 46.948, 7.4474],
  ["Zagreb", "hr", 45.815, 15.9819], ["Ljubljana", "si", 46.0569, 14.5058], ["Serbia", "rs", 44.7866, 20.4489],
  ["Bosnia", "ba", 43.8563, 18.4131], ["Kosovo", "xk", 42.6629, 21.1655], ["North Macedonia", "mk", 41.9981, 21.4254],
  ["Albania", "al", 41.3275, 19.8187], ["Greece", "gr", 37.9838, 23.7275],
  ["Malta", "mt", 35.8989, 14.5146, "lived", "Lived here, learning English"],
  ["Istanbul", "tr", 41.0082, 28.9784], ["Alexandria", "eg", 31.2001, 29.9187],
  ["Dubai", "ae", 25.2048, 55.2708], ["Sharjah", "ae", 25.3463, 55.4209],
  ["Bangkok", "th", 13.7563, 100.5018],
  ["Beijing", "cn", 39.9042, 116.4074], ["Shanghai", "cn", 31.2304, 121.4737], ["Xi'an", "cn", 34.3416, 108.9398],
  ["Chengdu", "cn", 30.5728, 104.0668], ["Chongqing", "cn", 29.563, 106.5516], ["Zhangjiajie", "cn", 29.1171, 110.4792],
  ["South Korea", "kr", 37.5665, 126.978],
  ["Fukuoka", "jp", 33.5904, 130.4017], ["Osaka", "jp", 34.6937, 135.5023], ["Tokyo", "jp", 35.6762, 139.6503],
  ["Manila", "ph", 14.5995, 120.9842],
  ["Ho Chi Minh City", "vn", 10.8231, 106.6297, "fav", "My favorite country"], ["Da Nang", "vn", 16.0544, 108.2022, "fav"],
  ["Hoi An", "vn", 15.8801, 108.338, "fav"], ["Hanoi", "vn", 21.0285, 105.8542, "fav"], ["Ninh Binh", "vn", 20.2506, 105.9745, "fav"],
].map(([name, cc, lat, lng, kind = null, note = null], i) => ({ i, name, cc, lat, lng, kind, note }));

/** Countries in the order I list them (the flag marquee order). */
export const countryCodes = Object.keys(countries);

// Series Juan liked (Netflix app on the phone)
export const shows = [
  {
    title: "The Billion Dollar Code",
    poster: "/shows/bdc.jpg",
    year: 2021,
    meta: "Limited series · Germany",
    blurb: "Two Berlin friends built Terravision in the '90s. Years later they take Google to court over Google Earth.",
    why: "Engineers who build something huge before anyone gets it. Hits close to home.",
    q: "The Billion Dollar Code",
  },
  {
    title: "The Playlist",
    poster: "/shows/playlist.jpg",
    year: 2022,
    meta: "Limited series · Sweden",
    blurb: "How Daniel Ek and a small team in Stockholm took on piracy and the music industry with Spotify.",
    why: "A product story told from six sides: founder, lawyer, coder, artist, label, partner.",
    q: "The Playlist",
  },
  {
    title: "One Piece",
    poster: "/shows/onepiece.jpg",
    year: 2023,
    meta: "Series · Adventure",
    blurb: "Monkey D. Luffy sets out to sea with a ragtag crew to find the legendary treasure, One Piece.",
    why: "A crew that believes in an impossible goal and goes anyway.",
    q: "One Piece",
  },
  {
    title: "Lucy",
    poster: "/shows/lucy.jpg",
    year: 2014,
    meta: "Film · Sci-fi",
    blurb: "A woman gains access to more and more of her brain's capacity, and with it, powers beyond human.",
    why: "What happens when a mind gets 10x more capable. Feels like AI today.",
    q: "Lucy",
  },
  {
    title: "In Time",
    poster: "/shows/intime.jpg",
    year: 2011,
    meta: "Film · Sci-fi",
    blurb: "In a future where time is money, people stop aging at 25 and pay for everything with the minutes they have left.",
    why: "Time as the only currency. Makes you rethink how you spend yours.",
    q: "In Time",
  },
];

// Music Juan liked (YouTube Music app on the phone)
export const songs = [
  { id: "ilFRysXKwRE", title: "Saca, Prende y Sorprende", artist: "Cultura Profética" },
  { id: "2iftWszmwLs", title: "Ilegal", artist: "Cultura Profética" },
  { id: "bO28lB1uwp4", title: "Have You Ever Seen The Rain", artist: "Creedence Clearwater Revival" },
  { id: "a_426RiwST8", title: "Lonely Boy", artist: "The Black Keys" },
  { id: "nA2Cm4uaj64", title: "No Te Necesito", artist: "Santiago Cruz" },
  { id: "Gxar3fueK2U", title: "Humo", artist: "Rupatrupa" },
  { id: "QfhEKpFiepM", title: "Todo se transforma", artist: "Jorge Drexler" },
  { id: "qMH0m0dyii0", title: "La luna de Rasquí", artist: "Jorge Drexler" },
  { id: "a1Femq4NPxs", title: "BAILE INoLVIDABLE", artist: "Bad Bunny" },
  { id: "v9T_MGfzq7I", title: "DtMF", artist: "Bad Bunny" },
];
