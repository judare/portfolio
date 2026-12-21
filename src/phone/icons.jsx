import { useNow, fmt } from "./time.js";

/** A gear outline as one path: `teeth` trapezoid teeth between radius r1 (root) and r2 (tip). */
function gear(cx, cy, r1, r2, teeth, tipShare = 0.45) {
  const step = (Math.PI * 2) / teeth;
  const pts = [];
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const half = (step * tipShare) / 2;
    const rise = step * 0.12;
    pts.push([a - half - rise, r1], [a - half, r2], [a + half, r2], [a + half + rise, r1]);
  }
  return "M" + pts.map(([a, r]) => `${(cx + Math.cos(a) * r).toFixed(2)} ${(cy + Math.sin(a) * r).toFixed(2)}`).join(" L") + "Z";
}

const F = "-apple-system,BlinkMacSystemFont,'SF Pro Display',sans-serif";

export const SettingsIcon = () => (
  <svg viewBox="0 0 100 100">
    <defs>
      <linearGradient id="st-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e4e4e9" />
        <stop offset="1" stopColor="#9a9aa1" />
      </linearGradient>
      <linearGradient id="st-gear" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5d5d63" />
        <stop offset="1" stopColor="#3c3c41" />
      </linearGradient>
      <radialGradient id="st-disc" cx="0.5" cy="0.35" r="0.7">
        <stop offset="0" stopColor="#f2f2f5" />
        <stop offset="1" stopColor="#a8a8ae" />
      </radialGradient>
    </defs>
    <rect width="100" height="100" fill="url(#st-bg)" />
    <path d={gear(50, 50, 33, 39, 36, 0.5)} fill="url(#st-gear)" />
    <circle cx="50" cy="50" r="31" fill="url(#st-disc)" />
    <circle cx="50" cy="50" r="31" fill="none" stroke="#6b6b70" strokeWidth="1" />
    <path d={gear(50, 50, 19, 24, 14, 0.42)} fill="url(#st-gear)" />
    {Array.from({ length: 8 }, (_, i) => (
      <rect key={i} x="48.4" y="27.5" width="3.2" height="8" rx="1.2" fill="#55555a" transform={`rotate(${i * 45} 50 50)`} />
    ))}
    <circle cx="50" cy="50" r="12" fill="url(#st-disc)" />
    <circle cx="50" cy="50" r="5.5" fill="#4a4a4f" />
  </svg>
);

export const MapsIcon = () => (
  <svg viewBox="0 0 100 100">
    <rect width="100" height="100" fill="#f4efe4" />
    <path d="M0 0h44c-6 12-22 18-44 20Z" fill="#a6d8f7" />
    <path d="M62 100c4-18 18-30 38-34v34Z" fill="#bde4a8" />
    <path d="M8 58c10-6 22-4 28 4l-8 14c-8-4-16-6-24-2Z" fill="#bde4a8" />
    <path d="M-5 70 105 34" stroke="#fff" strokeWidth="11" />
    <path d="M-5 70 105 34" stroke="#ffcf4a" strokeWidth="5" />
    <path d="M58 -5 30 105" stroke="#fff" strokeWidth="8" />
    <path d="M-5 30 105 62" stroke="#fff" strokeWidth="5" />
    <path d="M24 92c10-22 30-28 38-46" fill="none" stroke="#1a7cff" strokeWidth="6" strokeLinecap="round" />
    <circle cx="66" cy="38" r="15" fill="#fff" />
    <circle cx="66" cy="38" r="12" fill="#1a7cff" />
    <path d="M66 29 72.5 45 66 41.5 59.5 45Z" fill="#fff" />
  </svg>
);

export const MailIcon = () => (
  <svg viewBox="0 0 100 100">
    <defs>
      <linearGradient id="ml-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1fb0ff" />
        <stop offset="1" stopColor="#1062f5" />
      </linearGradient>
      <linearGradient id="ml-env" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" />
        <stop offset="1" stopColor="#e3eeff" />
      </linearGradient>
    </defs>
    <rect width="100" height="100" fill="url(#ml-bg)" />
    <rect x="17" y="28" width="66" height="45" rx="6" fill="url(#ml-env)" />
    <path d="M18.5 31 50 54l31.5-23" fill="none" stroke="#2b7ef5" strokeWidth="2.6" strokeLinejoin="round" />
    <path d="M19 71 42 50M81 71 58 50" stroke="#b9d3fb" strokeWidth="1.6" />
  </svg>
);

export const NotesIcon = () => (
  <svg viewBox="0 0 100 100">
    <defs>
      <linearGradient id="nt-top" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffe25c" />
        <stop offset="1" stopColor="#ffc800" />
      </linearGradient>
    </defs>
    <rect width="100" height="100" fill="#fff" />
    <rect width="100" height="27" fill="url(#nt-top)" />
    {Array.from({ length: 11 }, (_, i) => (
      <circle key={i} cx={9 + i * 8.2} cy="27" r="1.6" fill="#fff" />
    ))}
    {[44, 58, 72, 86].map((y) => (
      <path key={y} d={`M12 ${y}h76`} stroke="#d5d5da" strokeWidth="1.8" />
    ))}
  </svg>
);

export const SafariIcon = () => (
  <svg viewBox="0 0 100 100">
    <defs>
      <linearGradient id="sf-c" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1ed3ff" />
        <stop offset="1" stopColor="#1a63f0" />
      </linearGradient>
    </defs>
    <rect width="100" height="100" fill="#fff" />
    <circle cx="50" cy="50" r="40" fill="url(#sf-c)" />
    {Array.from({ length: 72 }, (_, i) => (
      <path key={i} d={`M50 ${i % 6 ? 13 : 11.5}V${i % 6 ? 16 : 18}`} stroke="#fff" strokeWidth={i % 6 ? 0.7 : 1.3} opacity="0.9" transform={`rotate(${i * 5} 50 50)`} />
    ))}
    <g transform="rotate(45 50 50)">
      <path d="M50 22 56 50H44Z" fill="#ff3b30" />
      <path d="M50 78 44 50h12Z" fill="#f2f2f7" />
    </g>
    <circle cx="50" cy="50" r="3" fill="#fff" />
  </svg>
);

export const GithubIcon = () => (
  <svg viewBox="0 0 100 100">
    <rect width="100" height="100" fill="#151515" />
    <g transform="translate(22 22) scale(2.33)">
      <path fill="#fff" d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </g>
  </svg>
);

/** Calendar, drawn like Apple's icon (App Store artwork) but with today's date, as iOS does */
export function CalendarIcon() {
  useNow(60_000);
  return (
    <svg viewBox="0 0 100 100">
      <defs>
        <linearGradient id="cal-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#efeff1" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#cal-bg)" />
      <text x="50" y="29" textAnchor="middle" fontSize="17" fontWeight="500" fill="#ff3b30" fontFamily={F}>
        {fmt({ weekday: "short" })}
      </text>
      <text x="50" y="84" textAnchor="middle" fontSize="60" fontWeight="200" fill="#1c1c1e" fontFamily={F} letterSpacing="-2">
        {fmt({ day: "numeric" })}
      </text>
    </svg>
  );
}

/** ASES (Asistencia): three slanted cards and a check that is also a graduate, redrawn from the original logo */
const AsesIcon = () => (
  <svg viewBox="0 0 100 100">
    <defs>
      <linearGradient id="as-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e4e7eb" />
        <stop offset="1" stopColor="#cbcfd5" />
      </linearGradient>
    </defs>
    <rect width="100" height="100" fill="url(#as-bg)" />
    <g transform="translate(16.6 4.2) scale(0.108)">
      <path d="M106.7 384.6 L293.3 280.6 Q330 260.2 330 302.2 L330 540.2 Q330 582.2 293.3 602.6 L106.7 706.6 Q70 727 70 685 L70 447 Q70 405 106.7 384.6Z" fill="#84d3cc" />
      <path d="M269.7 194.6 L501.3 65.6 Q538 45.1 538 87.1 L538 303.1 Q538 345.1 501.3 365.6 L269.7 494.6 Q233 515 233 473 L233 257 Q233 215 269.7 194.6Z" fill="#86d293" />
      <path d="M214.7 479.6 L445.3 351.1 Q482 330.7 482 372.7 L482 590.7 Q482 632.7 445.3 653.1 L214.7 781.6 Q178 802 178 760 L178 542 Q178 500 214.7 479.6Z" fill="#5aa1db" />
      <path d="M88 378 C180 380 280 420 343 505 L548 240 C470 330 390 470 350 740 C320 600 230 440 88 378Z" fill="#fff" />
      <circle cx="318" cy="380" r="58" fill="#fff" />
      <path d="M190 358 L258 300 L420 300 L352 358Z" fill="#fff" />
      <path d="M226 356 L268 398" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
    </g>
  </svg>
);

const BlokayIcon = () => (
  <svg viewBox="0 0 100 100">
    <defs>
      <linearGradient id="bk-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor="#ececf0" />
      </linearGradient>
    </defs>
    <rect width="100" height="100" fill="url(#bk-bg)" />
    <g transform="translate(50 50) scale(2.35) translate(-16.6 -14.9)">
      <path
        fillRule="evenodd"
        d="M4.81798 20.1104L4.96764 20.4476C5.1638 20.8567 5.46104 21.209 5.83126 21.4713L13.9807 27.2302C14.3497 27.4919 14.781 27.6519 15.2314 27.694L15.6038 27.7284C16.0539 27.7699 16.508 27.6913 16.9182 27.5012L25.9849 23.3174C26.394 23.1281 26.7474 22.8354 27.0073 22.4677L27.2171 22.1637C27.4794 21.7946 27.6397 21.3629 27.682 20.9121L28.5991 10.9703C28.6407 10.5202 28.562 10.0661 28.3709 9.65577L28.2213 9.31859C28.0257 8.91291 27.7337 8.56161 27.3716 8.29622L19.2082 2.53599C18.8412 2.26914 18.4091 2.10877 17.9576 2.07114L17.5991 2.03808C17.148 1.99646 16.6939 2.07508 16.2836 2.2662L7.21705 6.44904C6.80341 6.63282 6.44984 6.92759 6.19467 7.29872L5.97182 7.60253C5.71236 7.97272 5.5523 8.40333 5.50698 8.85312L4.58986 18.7949C4.54925 19.2458 4.62792 19.6995 4.81798 20.1104ZM15.8404 25.1633L15.468 25.1289L8.35089 20.0999L16.4577 16.3708L23.7456 21.519L15.8404 25.1633ZM16.1989 5.14359L8.29485 8.78693L8.07308 9.08984L7.27308 17.762L15.381 14.021L16.1989 5.14359Z"
        fill="#161616"
      />
      <path d="M15.8425 25.2067L15.47 25.1723L8.353 20.1423L16.4597 16.4142L23.7476 21.5624L15.8425 25.2067ZM8.28976 8.79851L16.1939 5.15516L15.3749 14.0325L7.267 17.7735L8.067 9.10132L8.28976 8.79851Z" fill="#fff" />
    </g>
  </svg>
);

const CondorIcon = () => (
  <svg viewBox="0 0 100 100">
    <defs>
      <linearGradient id="cd-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2a2a2e" />
        <stop offset="1" stopColor="#0c0c0e" />
      </linearGradient>
    </defs>
    <rect width="100" height="100" fill="url(#cd-bg)" />
    <g transform="translate(50 52) scale(0.088) translate(-477 -474)">
      <path d="M468 882Q417 882 376 847Q336 813 312 753Q288 693 288 619Q288 545 312 486Q336 427 377 392Q418 357 468 357Q519 357 559 392Q600 427 624 486Q648 545 648 619Q648 693 624 753Q601 813 560 847Q519 882 468 882ZM468 857Q572 857 572 619Q572 382 468 382Q364 382 364 619Q364 857 468 857Z" fill="#fff" />
      <path d="M485 114C476 116 473 128 476 142C451 142 411 134 352 126L309 122L342 148L309 158L346 172L325 194L361 190C408 207 457 228 490 240L509 266L520 235C547 214 588 179 627 148L662 141L635 126L666 102L631 102L655 67L615 85C562 111 526 131 503 138C501 123 494 113 485 114Z" fill="#ff453a" />
    </g>
  </svg>
);

/** Image icons: full bleed on the brand color; `scale` crops margins baked into the source file */
const img = (src, bg, scale = 1, size = "100%") => () => (
  <span className="img-icon" style={{ background: bg }}>
    <img src={src} alt="" draggable="false" style={{ width: size, height: size, transform: `scale(${scale})` }} />
  </span>
);

export const appIcons = {
  talkia: img("/icons/talkia.svg", "#000", 1.14),
  bemovil: img("/logos/bemovil.webp", "linear-gradient(#fff,#f1edf8)", 1, "74%"),
  blokay: BlokayIcon,
  pronty: img("/logos/pronty.png", "#2e2a6e", 1.12),
  refacil: img("/logos/refacil.webp", "#000", 1.02),
  blackbozz: img("/logos/bozz.png", "#000", 0.84),
  parexton: img("/icons/parexton.png", "linear-gradient(#fff,#eef2f9)", 1, "66%"),
  ases: AsesIcon,
  fragua: img("/logos/fragua.png", "#0d0d0f", 1.24),
  condor: CondorIcon,
  settings: SettingsIcon,
  // Apple's own icons, from their App Store listings
  maps: img("/icons/apple/maps.png", "#fff"),
  mail: img("/icons/apple/mail.png", "#1a8cff"),
  notes: img("/icons/apple/notes.png", "#fff"),
  safari: img("/icons/apple/safari.png", "#fff"),
  github: img("/icons/apple/github.png", "#fff"),
  netflix: img("/icons/apple/netflix.png", "#000"),
  ytmusic: img("/icons/apple/ytmusic.png", "#000"),
  claude: img("/icons/apple/claude.png", "#d97757"),
  chatgpt: img("/icons/apple/chatgpt.png", "#fff"),
  calendar: CalendarIcon,
};
