import { useEffect, useRef, useState } from "react";
import { projects, countryCodes, countryName, EMAIL } from "../data.js";

const work = projects.filter((p) => p.kind === "work");
const side = projects.filter((p) => p.kind === "project");
const links = [
  { name: "Juan's phone", sub: "The same story, as an iPhone", url: "/", icon: "/apple-touch-icon.png", same: true },
  { name: "GitHub", sub: "judare", url: "https://github.com/judare", icon: "/icons/github.ico" },
  { name: "Email", sub: EMAIL, url: `mailto:${EMAIL}`, letter: "@" },
];
const hostOf = (url) => (url && url.startsWith("http") ? new URL(url).hostname.replace(/^www\./, "") : null);

function Tile({ item, large }) {
  const [broken, setBroken] = useState(false);
  const px = large ? 32 : 20;
  const letter = item.letter || item.name[0];
  return (
    <span className={`tile ${large ? "lg" : ""}`}>
      {item.favicon || item.icon ? (
        broken ? letter : <img alt="" src={item.favicon || item.icon} width={px} height={px} decoding="async" onError={() => setBroken(true)} />
      ) : (
        letter
      )}
    </span>
  );
}

const Chevron = () => (
  <svg className="chev" viewBox="0 0 8 13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1.5 1.5L6.5 6.5L1.5 11.5" />
  </svg>
);

/** First 3 rows, then "Show N more" that reveals the rest in place */
function ProjectList({ list, onOpen }) {
  const [open, setOpen] = useState(list.length <= 4);
  const firstHidden = useRef(null);
  useEffect(() => {
    if (open && list.length > 4) firstHidden.current?.focus({ preventScroll: true });
  }, [open, list.length]);
  return (
    <div className="group">
      {list.map((p, i) => {
        if (!open && i >= 3) return null;
        return (
          <button key={p.id} ref={i === 3 ? firstHidden : null} className={`row ${i >= 3 && list.length > 4 ? "more" : ""}`} type="button" onClick={(e) => onOpen(p, e.currentTarget)}>
            <Tile item={p} />
            <span className="body">
              <span className="text">
                <span className="title">{p.name}</span>
                <span className="sub">{p.role}</span>
              </span>
              <span className="meta">{p.years}</span>
              <Chevron />
            </span>
          </button>
        );
      })}
      {!open && (
        <button className="row show-more" type="button" onClick={() => setOpen(true)}>
          <span className="body">
            <span className="text">Show {list.length - 3} more</span>
          </span>
        </button>
      )}
    </div>
  );
}

function Spark() {
  return (
    <svg className="spark" viewBox="0 0 64 24" aria-hidden="true">
      <path className="area" d="M2 21 L10 19 L17 20 L24 15 L31 16 L38 11 L45 12 L52 6 L58 7 L62 3 L62 23 L2 23 Z" />
      <path className="line" pathLength="1" d="M2 21 L10 19 L17 20 L24 15 L31 16 L38 11 L45 12 L52 6 L58 7 L62 3" />
      <circle className="tip" cx="62" cy="3" r="2" />
    </svg>
  );
}

function FlagMarquee() {
  // twice in a row: the track moves half its width, so the loop never shows a seam
  const all = [...countryCodes, ...countryCodes];
  return (
    <span className="marquee" aria-hidden="true">
      <span className="track">
        {all.map((c, i) => (
          <img key={i} src={`/flags/${c}.png`} width="20" height="15" alt="" title={countryName(c)} decoding="async" />
        ))}
      </span>
    </span>
  );
}

/** Colombian flag: vertical slices that ripple like cloth on hover */
const ColombiaFlag = () => (
  <span className="flag-co" role="img" aria-label="Colombian flag">
    {Array.from({ length: 8 }, (_, i) => (
      <i key={i} style={{ animationDelay: `${(i - 7) * 0.09}s` }} />
    ))}
  </span>
);

function Sheet({ item, onClose }) {
  const sheet = useRef(null);
  const drag = useRef(null);
  const open = !!item;
  const [shown, setShown] = useState(item);
  if (item && item !== shown) setShown(item);

  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    sheet.current?.focus({ preventScroll: true });
    const onKey = (e) => e.key === "Escape" && onClose();
    addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const down = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { y0: e.clientY, y: e.clientY, t: e.timeStamp, v: 0 };
    sheet.current.style.transition = "none";
  };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const dt = e.timeStamp - d.t;
    if (dt > 0) d.v = (e.clientY - d.y) / dt;
    d.y = e.clientY;
    d.t = e.timeStamp;
    const dy = e.clientY - d.y0;
    sheet.current.style.transform = `translateY(${dy > 0 ? dy : dy / 6}px)`;
  };
  const up = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    sheet.current.style.transition = "";
    sheet.current.style.transform = "";
    if (d.y - d.y0 > 120 || d.v > 0.5) onClose();
  };

  const p = shown;
  const host = p && hostOf(p.url);
  return (
    <div className={`sheet-root ${open ? "open" : ""}`} inert={!open}>
      <div className="backdrop" onClick={onClose} />
      <div className="sheet" ref={sheet} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="sheet-title">
        <div className="grab" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <div />
        </div>
        <button className="close" type="button" aria-label="Close" onClick={onClose}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M1 1l10 10M11 1L1 11" />
          </svg>
        </button>
        <div className="sheet-body">
          {p && (
            <>
              <Tile item={p} large />
              <h3 id="sheet-title">{p.name}</h3>
              <p className="years">
                {p.role} · {p.years}
              </p>
              <p className="desc">{p.description}</p>
              <div className="group">
                <ul className="facts">
                  {p.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
              {host && (
                <a className="visit" href={p.url} target="_blank" rel="noopener">
                  {p.linkLabel || host} ↗
                </a>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [item, setItem] = useState(null);
  const opener = useRef(null);
  const open = (p, el) => {
    opener.current = el;
    setItem(p);
  };
  const close = useRef(() => {
    setItem(null);
    opener.current?.focus({ preventScroll: true });
  }).current;

  return (
    <>
      <main>
        <header>
          <img src="/juan-144.jpg" width="48" height="48" alt="Juan David Restrepo" fetchPriority="high" />
          <div>
            <h1>Juan David Restrepo</h1>
            <p>CPTO at Bemovil · Founder of Talkia</p>
          </div>
        </header>

        <p className="intro">
          <b>I build software for small businesses in Latin America.</b> Payments for corner stores, tools for the people who run them, and now AI employees that pick up the phone. I started writing code as
          a kid making video games and started my first software business at 17.
        </p>

        <h2>Work</h2>
        <ProjectList list={work} onOpen={open} />

        <h2>Projects</h2>
        <ProjectList list={side} onOpen={open} />

        <h2>Background</h2>
        <div className="group">
          <ul className="facts">
            <li>
              <b>2 exits</b> as co-founder
            </li>
            <li className="travel">
              <span>
                <b>$200M+</b> a year moving through systems I built
              </span>
              <Spark />
            </li>
            <li>Systems engineering, distributed systems</li>
            <li>Small teams, fast shipping, a lot of automation</li>
            <li className="travel">
              <span>
                Lived in Malta to learn English, <b>39 countries</b> so far. Vietnam is my favorite.
              </span>
              <FlagMarquee />
            </li>
            <li className="home">
              Based in Colombia <ColombiaFlag /> with my family
            </li>
          </ul>
        </div>

        <h2>Things I believe</h2>
        <div className="group">
          <ul className="facts">
            <li>Businesses don't die from technical details.</li>
            <li>With AI, one person at 10x beats ten people.</li>
            <li>AI is only as good as the context and rails you give it.</li>
            <li>Life isn't complicated. We make it complicated.</li>
          </ul>
        </div>

        <h2>Elsewhere</h2>
        <div className="group">
          {links.map((l) => (
            <a key={l.name} className="row" href={l.url} {...(l.url.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}>
              <Tile item={l} />
              <span className="body">
                <span className="text">
                  <span className="title">{l.name}</span>
                  <span className="sub">{l.sub}</span>
                </span>
                <Chevron />
              </span>
            </a>
          ))}
        </div>

        <footer>
          <img src="/signature.png" width="213" height="64" alt="" className="sig" loading="lazy" decoding="async" />
          <p className="contact">
            Want to work together? <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </p>
        </footer>
      </main>
      <Sheet item={item} onClose={close} />
    </>
  );
}
