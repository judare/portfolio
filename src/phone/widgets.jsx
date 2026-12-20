import { useEffect, useRef, useState } from "react";
import Glass from "./Glass.jsx";
import { parts } from "./time.js";
import { beliefs, countryCodes } from "../data.js";

function W({ size = "s", glass = true, className = "", onClick, children, label }) {
  const props = { className: `widget ${size} ${className}`, onClick, role: onClick ? "button" : undefined, "aria-label": label };
  return glass ? (
    <Glass radius={26} bezel={18} {...props}>
      {children}
    </Glass>
  ) : (
    <div {...props}>{children}</div>
  );
}

export const ProfileWidget = ({ onOpen }) => (
  <W size="m" className="w-profile" onClick={() => onOpen("settings")} label="About Juan">
    <img src="/juan-144.jpg" alt="" />
    <div>
      <h3>Juan David Restrepo</h3>
      <p>
        CPTO at Bemovil
        <br />
        Founder of Talkia
      </p>
      <span className="pill">
        <i />
        Building Talkia
      </span>
    </div>
  </W>
);

/** Analog clock on Colombia's time, the second hand sweeps */
export function ClockWidget({ onOpen }) {
  const h = useRef(null), m = useRef(null), s = useRef(null);
  useEffect(() => {
    let raf;
    const loop = () => {
      const t = parts();
      const mm = t.m + t.s / 60;
      h.current?.setAttribute("transform", `rotate(${((t.h % 12) + mm / 60) * 30} 50 50)`);
      m.current?.setAttribute("transform", `rotate(${mm * 6} 50 50)`);
      s.current?.setAttribute("transform", `rotate(${t.s * 6} 50 50)`);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <W size="s" glass={false} className="w-clock" onClick={() => onOpen("calendar")} label="Clock in Pereira">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        {Array.from({ length: 60 }, (_, i) => (
          <line key={i} x1="50" y1={i % 5 ? 5.5 : 4.5} x2="50" y2={i % 5 ? 8.5 : 11} stroke={i % 5 ? "#c7c7cc" : "#1c1c1e"} strokeWidth={i % 5 ? 0.7 : 1.6} strokeLinecap="round" transform={`rotate(${i * 6} 50 50)`} />
        ))}
        {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((n, i) => {
          const a = (i * 30 - 90) * (Math.PI / 180);
          return (
            <text key={n} x={50 + Math.cos(a) * 33} y={50 + Math.sin(a) * 33 + 3.2} textAnchor="middle" fontSize="9" fontWeight="600" fill="#1c1c1e" fontFamily="-apple-system,sans-serif">
              {n}
            </text>
          );
        })}
        <text x="50" y="66" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#8e8e93" letterSpacing="0.6" fontFamily="-apple-system,sans-serif">
          PEREIRA
        </text>
        <line ref={h} x1="50" y1="50" x2="50" y2="29" stroke="#1c1c1e" strokeWidth="3.4" strokeLinecap="round" />
        <line ref={m} x1="50" y1="50" x2="50" y2="15" stroke="#1c1c1e" strokeWidth="2.2" strokeLinecap="round" />
        <line ref={s} x1="50" y1="58" x2="50" y2="11" stroke="#ff9f0a" strokeWidth="1" strokeLinecap="round" />
        <circle cx="50" cy="50" r="2.6" fill="#ff9f0a" stroke="#1c1c1e" strokeWidth="1" />
      </svg>
    </W>
  );
}

export const CountriesWidget = ({ onOpen, flat }) => {
  const all = [...countryCodes, ...countryCodes];
  return (
    <W size="s" glass={!flat} className={`w-countries ${flat ? "flatglass" : ""}`} onClick={() => onOpen("maps")} label="Places I've been">
      <div className="w-label">Places</div>
      <div className="n">
        43<small>countries</small>
      </div>
      <div className="fav">Favorite: Vietnam</div>
      <div className="flags">
        <div className="track">
          {all.map((c, i) => (
            <img key={i} src={`/flags/${c}.png`} alt="" loading="lazy" />
          ))}
        </div>
      </div>
    </W>
  );
};

export const StatsWidget = ({ flat }) => (
  <W size="m" glass={!flat} className={`w-stats ${flat ? "flatglass" : ""}`} label="Numbers">
    <div className="l">
      <div className="w-label">Through my systems</div>
      <div className="big">$200M+</div>
      <div className="sub">a year</div>
      <svg viewBox="0 0 160 48" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="sparkfill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#30d158" stopOpacity=".5" />
            <stop offset="1" stopColor="#30d158" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="spark-area" d="M2 44 L20 40 L36 42 L52 33 L68 35 L84 26 L100 28 L116 17 L132 19 L148 8 L158 4 L158 48 L2 48Z" />
        <path className="spark-line" pathLength="1" d="M2 44 L20 40 L36 42 L52 33 L68 35 L84 26 L100 28 L116 17 L132 19 L148 8 L158 4" />
      </svg>
    </div>
    <div className="r">
      <div>
        <b>20K+</b>
        <span>merchants at Bemovil</span>
      </div>
      <div>
        <b>10M+</b>
        <span>txns a month at Refácil</span>
      </div>
      <div>
        <b>2</b>
        <span>exits as co-founder</span>
      </div>
    </div>
  </W>
);

const wIcons = {
  sun: (
    <>
      <circle cx="14" cy="14" r="6" fill="#ffd60a" />
      <g stroke="#ffd60a" strokeWidth="2" strokeLinecap="round">
        {Array.from({ length: 8 }, (_, i) => (
          <line key={i} x1="14" y1="2" x2="14" y2="4.5" transform={`rotate(${i * 45} 14 14)`} />
        ))}
      </g>
    </>
  ),
  moon: <path d="M18 4a10 10 0 1 0 6 16A8 8 0 0 1 18 4Z" fill="#fff" />,
  cloud: <path d="M8 22h13a5 5 0 0 0 0-10 7 7 0 0 0-13 2 4 4 0 0 0 0 8Z" fill="#fff" />,
  partly: (
    <>
      <circle cx="10" cy="10" r="5" fill="#ffd60a" />
      <path d="M10 24h12a4.5 4.5 0 0 0 0-9 6.5 6.5 0 0 0-12 2 3.5 3.5 0 0 0 0 7Z" fill="#fff" />
    </>
  ),
  rain: (
    <>
      <path d="M8 17h13a5 5 0 0 0 0-10 7 7 0 0 0-13 2 4 4 0 0 0 0 8Z" fill="#fff" />
      <g stroke="#8fd0ff" strokeWidth="2" strokeLinecap="round">
        <line x1="10" y1="20" x2="9" y2="25" />
        <line x1="15" y1="20" x2="14" y2="25" />
        <line x1="20" y1="20" x2="19" y2="25" />
      </g>
    </>
  ),
  storm: (
    <>
      <path d="M8 16h13a5 5 0 0 0 0-10 7 7 0 0 0-13 2 4 4 0 0 0 0 8Z" fill="#fff" />
      <path d="m15 17-4 6h4l-2 4 6-7h-4l2-3Z" fill="#ffd60a" />
    </>
  ),
};
function weatherKind(code, day) {
  if (code === 0) return [day ? "sun" : "moon", "Clear"];
  if (code <= 2) return [day ? "partly" : "cloud", "Partly cloudy"];
  if (code === 3) return ["cloud", "Cloudy"];
  if (code === 45 || code === 48) return ["cloud", "Fog"];
  if (code >= 95) return ["storm", "Thunderstorm"];
  if (code >= 51) return ["rain", code >= 80 ? "Showers" : "Rain"];
  return ["cloud", "Cloudy"];
}

/** Live weather in Pereira (Open-Meteo, no key) */
export function WeatherWidget() {
  const [w, setW] = useState(null);
  useEffect(() => {
    fetch("https://api.open-meteo.com/v1/forecast?latitude=4.8143&longitude=-75.6946&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min&timezone=America%2FBogota&forecast_days=1")
      .then((r) => r.json())
      .then((d) =>
        setW({
          temp: Math.round(d.current.temperature_2m),
          day: !!d.current.is_day,
          kind: weatherKind(d.current.weather_code, d.current.is_day),
          hi: Math.round(d.daily.temperature_2m_max[0]),
          lo: Math.round(d.daily.temperature_2m_min[0]),
        })
      )
      .catch(() => setW(false));
  }, []);
  return (
    <W size="s" glass={false} className={`w-weather ${w && !w.day ? "night" : ""}`} label="Weather in Pereira">
      <div className="city">
        Pereira
        <svg width="10" height="10" viewBox="0 0 10 10">
          <path d="M9 1 1 4.5l3.5 1L5.5 9Z" fill="#fff" />
        </svg>
      </div>
      <div className="temp">{w ? `${w.temp}°` : "--°"}</div>
      {w && (
        <svg className="wicon" viewBox="0 0 28 28">
          {wIcons[w.kind[0]]}
        </svg>
      )}
      <div className="cond">
        <b>{w ? w.kind[1] : w === false ? "Colombia" : "Loading…"}</b>
        <span>{w ? `H:${w.hi}° L:${w.lo}°` : ""}</span>
      </div>
    </W>
  );
}

/** One belief at a time, rotating */
export function NotesWidget({ onOpen, size = "s" }) {
  const [i, setI] = useState(0);
  const [out, setOut] = useState(false);
  useEffect(() => {
    const t = setInterval(() => {
      setOut(true);
      setTimeout(() => {
        setI((x) => (x + 1) % beliefs.length);
        setOut(false);
      }, 450);
    }, 6000);
    return () => clearInterval(t);
  }, []);
  return (
    <W size={size} glass={false} className="w-notes" onClick={() => onOpen("notes")} label="Notes">
      <div className="head">
        <svg width="14" height="14" viewBox="0 0 14 14">
          <path d="M2 1h10v12H2z" fill="none" stroke="#000" strokeWidth="1.4" />
          <path d="M4 5h6M4 8h6" stroke="#000" strokeWidth="1.2" />
        </svg>
        Notes
      </div>
      <div className={`q ${out ? "out" : ""}`}>{beliefs[i]}</div>
      <div className="foot">Things I believe</div>
    </W>
  );
}

/** Big photo on the left of the open home, like Photos' memories */
export const PhotoWidget = ({ src, alt, title, sub, position = "50% 50%", onClick }) => (
  <button className="w-photo" onClick={onClick} aria-label={alt}>
    <img src={src} alt={alt} draggable="false" style={{ objectPosition: position }} />
    <span className="ph-shade" />
    <span className="ph-text">
      <b>{title}</b>
      <small>{sub}</small>
    </span>
    <span className="ph-play" aria-hidden="true">
      <svg viewBox="0 0 12 12">
        <path d="M3 1.8v8.4L10 6Z" />
      </svg>
    </span>
  </button>
);

/** Find My style: me on a little map */
export const FindMeWidget = ({ onOpen }) => (
  <button className="widget s w-findme" onClick={() => onOpen("maps")} aria-label="Places I've been">
    <svg className="fm-map" viewBox="0 0 150 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="150" height="150" fill="#eef1e8" />
      <path d="M96 0h54v58c-22-4-40-20-54-58Z" fill="#c8e6b4" />
      <path d="M0 108c20-6 34 2 44 18l-12 24H0Z" fill="#b8dcf5" />
      <path d="M-5 92 155 40" stroke="#fff" strokeWidth="9" />
      <path d="M-5 92 155 40" stroke="#ffd86b" strokeWidth="3.5" />
      <path d="M58 -5 28 155M118 -5 96 155" stroke="#fff" strokeWidth="6" />
      <path d="M-5 30 155 78M-5 130 155 112" stroke="#fff" strokeWidth="4" />
      <text x="112" y="104" fontSize="7" fill="#8c8c8c" fontFamily="-apple-system,sans-serif" transform="rotate(-72 112 104)">PEREIRA</text>
    </svg>
    <span className="fm-pin">
      <img src="/juan-144.jpg" alt="" />
    </span>
    <span className="fm-text">
      <small>Now</small>
      <b>43 countries</b>
      <span>Pereira, Colombia</span>
    </span>
  </button>
);
