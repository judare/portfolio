import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Glass from "./Glass.jsx";
import Wallpaper from "./Wallpaper.jsx";
import { appIcons } from "./icons.jsx";
import { clock, fmt, useNow } from "./time.js";
import { ProfileWidget, ClockWidget, CountriesWidget, StatsWidget, WeatherWidget, NotesWidget, PhotoWidget, FindMeWidget } from "./widgets.jsx";
import { ProjectApp, NotesApp, MailApp, CalendarApp, SettingsApp } from "./apps.jsx";
import MapsApp from "./MapsApp.jsx";
import { byId } from "../data.js";

/**
 * iPhone Fold proportions (leaked CAD: 120.6 × 83.8 mm folded, 120.6 × 167.6 mm open; inner 7.8" 2713×1920,
 * cover 5.5" 2088×1422) at ~5.2 px/mm. Book fold: hinge edges straight, only the outer corners round,
 * and no visible crease on the inner display.
 */
const HALF = 436, DH = 628, B = 10;
const INNER_W = 2 * HALF - 2 * B, INNER_H = DH - 2 * B; // 852 × 608 (≈1.41:1)
const COVER_H = DH - 2 * B; // cover 416 × 608 (≈0.68:1)
const UNFOLD_MS = 1050;

const NAMES = { maps: "Maps", mail: "Mail", notes: "Notes", safari: "Safari", settings: "Settings", github: "GitHub", calendar: "Calendar" };
const appName = (id) => byId[id]?.short || byId[id]?.name || NAMES[id];
const APPS = ["talkia", "bemovil", "blokay", "fragua", "condor", "pronty", "refacil", "blackbozz", "parexton", "ases", "calendar", "settings", "github"];
const DOCK = ["mail", "maps", "notes", "safari"];

/** fold: the foldable, open (wide windows) · phone: folded, used on its cover screen (narrow windows) */
function useLayout() {
  const get = () => {
    const w = innerWidth, h = innerHeight;
    if (w >= 760 && h >= 480) return { mode: "fold", s: Math.min(0.95, (h - 150) / DH, (w - 160) / (2 * HALF)) };
    if (w <= 520) return { mode: "phone", bare: true, s: 1 };
    return { mode: "phone", s: Math.min(0.95, (h - 120) / DH, (w - 60) / HALF) };
  };
  const [l, setL] = useState(get);
  useEffect(() => {
    const on = () => setL(get());
    addEventListener("resize", on);
    return () => removeEventListener("resize", on);
  }, []);
  return l;
}

const StatusIcons = () => (
  <span className="sb-icons">
    <svg width="17" height="11" viewBox="0 0 18 12">
      <rect x="0" y="8" width="3" height="4" rx="1" />
      <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
      <rect x="10" y="3" width="3" height="9" rx="1" />
      <rect x="15" y="0" width="3" height="12" rx="1" />
    </svg>
    <svg width="15" height="11" viewBox="0 0 16 12">
      <path d="M8 2.4c2.3 0 4.4.9 6 2.4l1.2-1.3A10.4 10.4 0 0 0 8 .6 10.4 10.4 0 0 0 .8 3.5L2 4.8a8.6 8.6 0 0 1 6-2.4Zm0 3.6c1.3 0 2.5.5 3.4 1.3l1.2-1.3A6.7 6.7 0 0 0 8 4.2c-1.8 0-3.4.7-4.6 1.8l1.2 1.3C5.5 6.5 6.7 6 8 6Zm0 3.5L10 7.6a3 3 0 0 0-4 0L8 9.5Z" />
    </svg>
    <svg width="25" height="12" viewBox="0 0 27 13">
      <rect x="0.5" y="0.5" width="23" height="12" rx="3.5" fill="none" stroke="currentColor" opacity=".4" />
      <rect x="2" y="2" width="17" height="9" rx="2" />
      <path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" opacity=".45" />
    </svg>
  </span>
);
/** iPhone style on the cover (time left, icons right); iPadOS style inside (time + date left) */
function StatusBar({ time = true, dark, wide }) {
  useNow(wide ? 60_000 : 1000);
  return (
    <div className={`status ${dark ? "dark" : ""} ${wide ? "wide" : ""}`}>
      <span className="sb-time">{time ? clock() : ""}</span>
      <StatusIcons />
    </div>
  );
}

/** Open display, top right (like iPadOS on the fold): punch-hole camera, the time under it and a Wi-Fi control */
function CornerStatus({ dark }) {
  useNow(1000);
  return (
    <div className={`corner ${dark ? "dark" : ""}`} aria-hidden="true">
      <span className="corner-cam" />
      <span className="corner-time">{clock()}</span>
      <svg className="corner-wifi" viewBox="0 0 40 40">
        <path d="M9.4 30.6A15 15 0 1 1 30.6 30.6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" opacity=".95" />
        <path d="M20 15.5c2.6 0 5 1 6.8 2.7l-1.5 1.5a7.5 7.5 0 0 0-10.6 0l-1.5-1.5A9.6 9.6 0 0 1 20 15.5Zm0 4.4c1.4 0 2.6.5 3.6 1.4L22.1 23a3 3 0 0 0-4.2 0l-1.5-1.6c1-.9 2.2-1.5 3.6-1.5Zm0 4.3 1.3 1.3L20 26.8l-1.3-1.3 1.3-1.3Z" fill="currentColor" />
        <circle cx="15" cy="35" r="1.3" fill="currentColor" />
        <circle cx="20" cy="36.2" r="1.3" fill="currentColor" />
        <circle cx="25" cy="35" r="1.3" fill="currentColor" opacity=".5" />
      </svg>
    </div>
  );
}

/** The cover's punch-hole camera; live activities grow out of it */
function Camera({ open, onClick }) {
  return (
    <button className={`punch ${open ? "open" : ""}`} onClick={onClick} aria-label="Live activity">
      <span className="lens" />
      <span className="live">
        <span className="squircle live-ico">{appIcons.talkia()}</span>
        <span className="t">
          <b>Talkia</b>
          <span>AI employees, answering calls</span>
        </span>
        <span className="wave">
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
      </span>
    </button>
  );
}

/** Lock screen: drag up (or tap) to unlock */
/** The lock screen time, tall and thin, tucked behind the mountains of the wallpaper */
function DepthClock({ show }) {
  useNow(1000);
  return (
    <div className={`depth-clock ${show ? "" : "gone"}`} aria-hidden="true">
      <span>{clock()}</span>
    </div>
  );
}

function LockScreen({ onUnlock, hidden }) {
  useNow(1000);
  const ref = useRef(null);
  const start = useRef(null);
  const k = () => ref.current.getBoundingClientRect().height / ref.current.offsetHeight || 1;
  const down = (e) => {
    start.current = { y: e.clientY, t: e.timeStamp };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    ref.current.style.transition = "none";
  };
  const move = (e) => {
    if (!start.current) return;
    const dy = Math.min(0, (e.clientY - start.current.y) / k());
    ref.current.style.transform = `translateY(${dy}px)`;
    ref.current.style.opacity = String(1 + dy / 420);
  };
  const up = (e) => {
    if (!start.current) return;
    const dy = (e.clientY - start.current.y) / k();
    const tap = e.timeStamp - start.current.t < 300 && Math.abs(dy) < 8;
    start.current = null;
    ref.current.style.transition = "";
    ref.current.style.opacity = "";
    ref.current.style.transform = "";
    if (dy < -70 || tap) onUnlock();
  };
  return (
    <div ref={ref} className={`lock ${hidden ? "away" : ""}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <div className="lock-top">
        <div className="date">{fmt({ weekday: "long", month: "long", day: "numeric" })}</div>
        <div className="big">{clock()}</div>
        <div className="lock-widgets">
          <Glass radius={30} bezel={12} strength={22} className="lw round">
            <b>39</b>
            <span>countries</span>
          </Glass>
          <Glass radius={30} bezel={12} strength={22} className="lw round">
            <b>2</b>
            <span>exits</span>
          </Glass>
          <Glass radius={20} bezel={12} strength={22} className="lw rect">
            <b>Building Talkia</b>
            <span>CPTO at Bemovil</span>
          </Glass>
        </div>
      </div>
      <Glass radius={24} bezel={16} strength={30} className="notif">
        <img src="/juan-144.jpg" alt="" />
        <div className="t">
          <div className="row1">
            Juan <span>now</span>
          </div>
          <p>Every app in here is something I built. Swipe up, then unfold me.</p>
        </div>
      </Glass>
      <div className="lock-bottom">
        <Glass radius={23} bezel={10} strength={18} className="round-btn">
          <svg viewBox="0 0 24 24">
            <path d="M9 2h6l-1 5h3l-7 15 1-9H7l2-11Z" />
          </svg>
        </Glass>
        <span className="hint">Swipe up to open</span>
        <Glass radius={23} bezel={10} strength={18} className="round-btn">
          <svg viewBox="0 0 24 24">
            <path d="M9 4 7.6 6H5a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3V9a3 3 0 0 0-3-3h-2.6L15 4H9Zm3 4.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z" />
          </svg>
        </Glass>
      </div>
    </div>
  );
}

function AppIcon({ id, i, onOpen, onLongPress, badge, label = true }) {
  const I = appIcons[id];
  const t = useRef(null);
  const fired = useRef(false);
  const down = (e) => {
    fired.current = false;
    t.current = { timer: setTimeout(() => ((fired.current = true), onLongPress?.()), 600), p: { x: e.clientX, y: e.clientY } };
  };
  const cancel = (e) => {
    if (!t.current) return;
    if (e.type === "pointermove" && Math.hypot(e.clientX - t.current.p.x, e.clientY - t.current.p.y) < 8) return;
    clearTimeout(t.current.timer);
    t.current = null;
  };
  return (
    <button
      className="app-icon"
      style={{ "--i": i }}
      aria-label={appName(id)}
      data-app={id}
      onPointerDown={down}
      onPointerMove={cancel}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onClick={(e) => !fired.current && onOpen(id, e.currentTarget.querySelector(".squircle"))}
    >
      {badge ? <span className="badge">{badge}</span> : null}
      <span className="squircle">
        <I />
      </span>
      {label && <span className="label">{appName(id)}</span>}
    </button>
  );
}

function Dock({ onOpen, onLongPress, recent, vertical }) {
  return (
    <Glass radius={vertical ? 26 : 30} bezel={18} strength={40} className={`dock ${vertical ? "vertical" : ""}`}>
      {DOCK.map((id, i) => (
        <AppIcon key={id} id={id} i={20 + i} onOpen={onOpen} onLongPress={onLongPress} badge={id === "mail" ? 1 : 0} label={false} />
      ))}
      {recent && (
        <>
          <span className="dock-sep" />
          <AppIcon id={recent} i={25} onOpen={onOpen} onLongPress={onLongPress} label={false} />
        </>
      )}
    </Glass>
  );
}

/** Opens apps full screen with the iOS zoom out of the icon; closing zooms back into it */
function AppHost({ app, onClose, onOpen, hostRef, wide }) {
  const el = useRef(null);
  const [shown, setShown] = useState(app);
  const [closing, setClosing] = useState(false);
  const last = useRef(null);

  if (app && app !== shown) {
    setShown(app);
    setClosing(false);
  }
  if (!app && shown && !closing) setClosing(true);

  const rectOf = (from) => {
    const host = hostRef.current;
    const fallback = { x: host.offsetWidth / 2 - 30, y: host.offsetHeight / 2 - 30, w: 60, h: 60 };
    if (!from || !from.isConnected) return fallback;
    const r = from.getBoundingClientRect(), h = host.getBoundingClientRect();
    const k = h.width / host.offsetWidth || 1;
    return { x: (r.left - h.left) / k, y: (r.top - h.top) / k, w: r.width / k, h: r.height / k };
  };
  const frames = (r) => {
    const Wd = hostRef.current.offsetWidth, Hd = hostRef.current.offsetHeight;
    const sx = r.w / Wd, sy = r.h / Hd;
    return [
      { transform: `translate(${r.x}px, ${r.y}px) scale(${sx}, ${sy})`, borderRadius: `${(r.w * 0.23) / sx}px / ${(r.h * 0.23) / sy}px`, opacity: 0.6 },
      { transform: "none", borderRadius: "0px", opacity: 1 },
    ];
  };

  useLayoutEffect(() => {
    if (!app || !el.current) return;
    const switching = last.current && last.current !== app && !app.from;
    last.current = app;
    if (switching) {
      el.current.animate([{ opacity: 0, transform: "scale(.97)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "ease-out" });
      return;
    }
    el.current.classList.add("morph");
    el.current.animate(frames(rectOf(app.from)), { duration: 560, easing: "cubic-bezier(0.32, 0.72, 0, 1)" });
    const t = setTimeout(() => el.current?.classList.remove("morph"), 170);
    return () => clearTimeout(t);
  }, [app]);

  useLayoutEffect(() => {
    if (!closing || !el.current || !shown) return;
    el.current.classList.add("morph");
    const f = frames(rectOf(shown.from)).reverse();
    f[1] = { ...f[1], opacity: 0 };
    const a = el.current.animate(f, { duration: 440, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "forwards" });
    a.onfinish = () => {
      setShown(null);
      setClosing(false);
      last.current = null;
    };
  }, [closing]);

  if (!shown) return null;
  const { id, arg } = shown;
  let body;
  if (byId[id]) body = <ProjectApp id={id} wide={wide} onOpen={onOpen} key={id} />;
  else if (id === "notes") body = <NotesApp start={arg} wide={wide} key={`notes-${arg}`} />;
  else if (id === "mail") body = <MailApp onClose={onClose} />;
  else if (id === "calendar") body = <CalendarApp onOpen={onOpen} />;
  else if (id === "settings") body = <SettingsApp onOpen={onOpen} />;
  else if (id === "maps") body = <MapsApp wide={wide} />;
  return (
    <div ref={el} className={`app ${id === "maps" || (wide && (byId[id] || id === "notes")) ? "full" : ""} ${wide ? "wide" : ""}`}>
      <div className="app-scroll">{body}</div>
      {wide && id !== "maps" && id !== "mail" && <AppRail id={id} onClose={onClose} key={id} />}
    </div>
  );
}

/** Open display: an app's controls live in the right column under the clock, as Liquid Glass capsules */
function AppRail({ id, onClose }) {
  const [copied, setCopied] = useState(false);
  const proj = byId[id];
  const url = proj?.url;
  const share = async () => {
    const link = url || location.origin;
    try {
      if (navigator.share) await navigator.share({ title: proj?.name || "Juan David Restrepo", url: link });
      else {
        await navigator.clipboard.writeText(link);
        setCopied(true);
        setTimeout(() => setCopied(false), 1400);
      }
    } catch {}
  };
  return (
    <div className="app-rail">
      <div className="cap">
        <button onClick={onClose} aria-label="Back to Home">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12.5 4.5 7 10l5.5 5.5" />
          </svg>
        </button>
      </div>
      {(proj || id === "notes") && (
        <div className="cap">
          <button onClick={share} aria-label={copied ? "Link copied" : "Share"}>
            {copied ? (
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m5 10.5 3.2 3.2L15 6.8" />
              </svg>
            ) : (
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 12.5V3M6.5 6.2 10 2.8l3.5 3.4M6.5 9H5.2a1.2 1.2 0 0 0-1.2 1.2v6.1a1.2 1.2 0 0 0 1.2 1.2h9.6a1.2 1.2 0 0 0 1.2-1.2v-6.1A1.2 1.2 0 0 0 14.8 9h-1.3" />
              </svg>
            )}
          </button>
          {url && (
            <a href={url} target="_blank" rel="noopener" aria-label={`Open ${proj.name}`}>
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 4H5.2A1.2 1.2 0 0 0 4 5.2v9.6A1.2 1.2 0 0 0 5.2 16h9.6a1.2 1.2 0 0 0 1.2-1.2V12M11 4h5v5M16 4l-7 7" />
              </svg>
            </a>
          )}
        </div>
      )}
    </div>
  );
}

const HomeBar = ({ onClick, dark }) => (
  <button className={`homebar-zone ${dark ? "dark" : ""}`} onClick={onClick} aria-label="Home">
    <span className="homebar" />
  </button>
);

/** Shared state and actions for both layouts */
function usePhone(fold) {
  const [phase, setPhase] = useState("closed"); // closed → unfolding → open → folding → closed
  const [app, setApp] = useState(null);
  const [recent, setRecent] = useState(null);
  const [live, setLive] = useState(false);
  const [jiggle, setJiggle] = useState(false);
  const [toast, setToast] = useState(null);
  const toastT = useRef(null);

  const say = useCallback((text, ms = 2800) => {
    setToast(text);
    clearTimeout(toastT.current);
    toastT.current = setTimeout(() => setToast(null), ms);
  }, []);
  const unlock = () => {
    if (phase !== "closed") return;
    setPhase(fold ? "unfolding" : "open");
    setTimeout(() => {
      setPhase("open");
      if (!fold) {
        setLive(true);
        setTimeout(() => setLive(false), 3400);
      }
    }, fold ? UNFOLD_MS : 600);
  };
  const lock = () => {
    if (phase !== "open") return;
    setApp(null);
    setJiggle(false);
    setLive(false);
    setPhase(fold ? "folding" : "closed");
    if (fold) setTimeout(() => setPhase("closed"), UNFOLD_MS);
  };
  const open = useCallback(
    (id, from, arg) => {
      if (jiggle) return;
      if (id === "github") return void window.open("https://github.com/judare", "_blank", "noopener");
      if (id === "safari") return void (location.href = "/classic/");
      setApp({ id, arg, from: from && from.nodeType ? from : null });
      if (!DOCK.includes(id)) setRecent(id);
    },
    [jiggle, say]
  );
  const openFromApp = useCallback((id, arg) => open(id, null, arg), [open]);
  const close = useCallback(() => setApp(null), []);
  const startJiggle = () => {
    setJiggle(true);
    say("Edit mode, just like iOS. Tap Done");
  };
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (jiggle) setJiggle(false);
      else if (app) setApp(null);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [app, jiggle]);
  return { phase, app, recent, live, setLive, jiggle, setJiggle, toast, unlock, lock, open, openFromApp, close, startJiggle };
}

/** Horizontal pages: trackpad/touch scroll, plus mouse drag with a flick. Off-screen pages stay hidden except while moving. */
function Pager({ className, page, setPage, children }) {
  const [moving, setMoving] = useState(false);
  const ref = useRef(null);
  const t = useRef(null);
  const drag = useRef(null);
  const n = children.length;

  const goTo = (i) => {
    const el = ref.current;
    const to = Math.max(0, Math.min(n - 1, i));
    el.scrollTo({ left: to * el.clientWidth, behavior: "smooth" });
    setPage(to);
  };

  const onPointerDown = (e) => {
    setMoving(true);
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag.current = { x: e.clientX, left: ref.current.scrollLeft, t: performance.now(), moved: false, id: e.pointerId };
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      ref.current.classList.add("dragging");
      ref.current.setPointerCapture(d.id);
    }
    if (d.moved) ref.current.scrollLeft = d.left - dx;
  };
  const onPointerUp = (e) => {
    const d = drag.current;
    drag.current = null;
    if (!d || !d.moved) return;
    const el = ref.current;
    el.classList.remove("dragging");
    const dx = e.clientX - d.x;
    const v = dx / Math.max(1, performance.now() - d.t); // px/ms
    const from = Math.round(d.left / el.clientWidth);
    const next = Math.abs(dx) > el.clientWidth * 0.25 || Math.abs(v) > 0.35 ? from - Math.sign(dx) : from;
    goTo(next);
    // swallow the click that follows a drag so icons don't open
    const stop = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
    window.addEventListener("click", stop, { capture: true, once: true });
    setTimeout(() => window.removeEventListener("click", stop, { capture: true }), 50);
  };

  return (
    <div
      ref={ref}
      className={`${className} ${moving ? "moving" : ""}`}
      onScroll={(e) => {
        if (!drag.current) setPage(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth));
        setMoving(true);
        clearTimeout(t.current);
        t.current = setTimeout(() => setMoving(false), 220);
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDragStart={(e) => e.preventDefault()}
    >
      {children.map((c, i) => (
        <div key={i} className={`pg ${i === page ? "cur" : ""}`}>
          {c}
        </div>
      ))}
    </div>
  );
}

export default function Phone() {
  const layout = useLayout();
  const fold = layout.mode === "fold";
  const p = usePhone(fold);
  const hostRef = useRef(null);
  const [page, setPage] = useState(0);
  const unlocked = p.phase === "open" || p.phase === "unfolding";
  const appOpen = !!p.app;

  const icons = (ids, offset = 0) => ids.map((id, i) => <AppIcon key={id} id={id} i={offset + i} onOpen={p.open} onLongPress={p.startJiggle} />);
  const done = p.jiggle && (
    <Glass as="button" radius={16} bezel={8} strength={14} className="done-btn" onClick={() => p.setJiggle(false)}>
      Done
    </Glass>
  );
  const homeBar = unlocked && (appOpen || p.jiggle) && <HomeBar onClick={() => (p.jiggle ? p.setJiggle(false) : p.close())} dark={appOpen && p.app.id !== "maps"} />;
  const coverScreen = (interactive) => (
    <div className="screen cover">
      <Wallpaper offset={210} width={800} height={COVER_H} clock={<DepthClock show />} />
      <StatusBar time={false} />
      <Camera open={interactive && p.live} onClick={() => p.setLive((x) => !x)} />
      <LockScreen onUnlock={p.unlock} />
    </div>
  );

  // ---------- folded: used as a phone on its cover screen ----------
  if (!fold) {
    const pages = [
      <div className="page" key="p1">
        <ProfileWidget onOpen={p.open} />
        {icons(APPS.slice(0, 12), 1)}
      </div>,
      <div className="page" key="p2">
        <ClockWidget onOpen={p.open} />
        <CountriesWidget onOpen={p.open} />
        <StatsWidget />
        {icons(APPS.slice(12), 4)}
      </div>,
      <div className="page" key="p3">
        <WeatherWidget />
        <NotesWidget onOpen={p.open} />
      </div>,
    ];
    return (
      <div className={`stage ${layout.bare ? "bare" : ""}`}>
        <div className="scene" style={{ width: layout.bare ? "100vw" : HALF * layout.s, height: layout.bare ? "100dvh" : DH * layout.s }}>
          <div className="device folded" style={{ "--sc": layout.s }}>
            <i className="hw vol1" />
            <i className="hw vol2" />
            <button className="hw power" onClick={() => (unlocked ? p.lock() : p.unlock())} aria-label="Lock" />
            <div className={`screen cover ${unlocked ? "" : "locked"} ${p.jiggle ? "jiggle" : ""} ${appOpen ? "in-app" : ""}`} ref={hostRef}>
              <Wallpaper offset={210} width={800} height={COVER_H} clock={<DepthClock show={!unlocked} />} />
              <StatusBar dark={appOpen && p.app.id !== "maps"} time={unlocked} />
              <Camera open={p.live} onClick={() => p.setLive((x) => !x)} />
              <div className="home">
                <Pager className="pages" page={page} setPage={setPage}>
                  {pages}
                </Pager>
                <div className="dots">
                  {pages.map((_, i) => (
                    <i key={i} className={i === page ? "on" : ""} />
                  ))}
                </div>
                <Dock onOpen={p.open} onLongPress={p.startJiggle} />
              </div>
              {done}
              <AppHost app={p.app} onClose={p.close} onOpen={p.openFromApp} hostRef={hostRef} />
              <LockScreen onUnlock={p.unlock} hidden={unlocked} />
              {homeBar}
              {p.toast && <div className="toast">{p.toast}</div>}
            </div>
          </div>
        </div>
        {!layout.bare && <Caption />}
      </div>
    );
  }

  // ---------- the foldable ----------
  const s = layout.s;
  const closed = p.phase === "closed" || p.phase === "folding";
  return (
    <div className="stage">
      <div className="scene" style={{ width: 2 * HALF * s, height: DH * s }}>
        <div className={`fold ${p.phase}`} style={{ "--shift": `${closed ? -(HALF * s) / 2 : 0}px`, "--sc": s, "--ms": `${UNFOLD_MS}ms` }}>
          {/* the two halves, only for the fold animation: the left one folds over the right; its back is the cover */}
          <div className="half left">
            <div className="face front">
              <div className="screen dim">
                <Wallpaper offset={0} width={INNER_W} height={INNER_H} />
                <div className="frost">
                  <Wallpaper offset={0} width={INNER_W / 4} height={INNER_H / 4} />
                </div>
              </div>
            </div>
            <div className="face back">{coverScreen(false)}</div>
          </div>
          <div className="half right">
            <div className="screen dim">
              <Wallpaper offset={INNER_W / 2} width={INNER_W} height={INNER_H} />
              <div className="frost">
                <Wallpaper offset={INNER_W / 8} width={INNER_W / 4} height={INNER_H / 4} />
              </div>
            </div>
          </div>

          {/* open: one flat 852×608 display across both halves, apps open full screen */}
          <div className={`inner-flat ${p.phase === "open" ? "on" : ""}`}>
            <i className="hw vol1" />
            <i className="hw vol2" />
            <button className="hw power" onClick={p.lock} aria-label="Fold" />
            <div className={`screen inner ${p.jiggle ? "jiggle" : ""} ${appOpen ? "in-app" : ""}`} ref={hostRef}>
              <Wallpaper offset={0} width={INNER_W} height={INNER_H} />
              <CornerStatus dark={appOpen} />
              <div className="home ipad">
                <Pager className="hpages" page={page} setPage={setPage}>
                  <div className="hpage">
                    <PhotoWidget src="/family.jpg" alt="Juan with Jessica and Martín at the Colosseum" title="Rome" sub="WITH JESSICA AND MARTÍN · DEC 2024" position="53% 50%" onClick={() => p.open("maps")} />
                    <div className="rpage">
                      <WeatherWidget />
                      <FindMeWidget onOpen={p.open} />
                      {icons(APPS, 2)}
                    </div>
                  </div>
                  <div className="hpage">
                    <PhotoWidget src="/elon.jpg" alt="Elon, Juan's Bernese mountain dog" title="Elon" sub="MY BERNESE · JAN 2025" position="50% 60%" onClick={() => p.open("notes", "about")} />
                    <div className="rpage">
                      <ClockWidget onOpen={p.open} />
                      <CountriesWidget flat onOpen={p.open} />
                      <StatsWidget flat />
                      <NotesWidget size="m" onOpen={p.open} />
                    </div>
                  </div>
                </Pager>
                <div className="dots rdots">
                  {[0, 1].map((i) => (
                    <i key={i} className={i === page ? "on" : ""} />
                  ))}
                </div>
                <Dock vertical onOpen={p.open} onLongPress={p.startJiggle} />
                <Glass as="button" radius={22} bezel={10} strength={18} className="search-btn" aria-label="Search" onClick={() => p.open("maps")}>
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <circle cx="8.5" cy="8.5" r="5.5" />
                    <path d="m13 13 4 4" />
                  </svg>
                </Glass>
              </div>
              {done}
              <AppHost app={p.app} onClose={p.close} onOpen={p.openFromApp} hostRef={hostRef} wide />
              {homeBar}
              {p.toast && <div className="toast">{p.toast}</div>}
            </div>
          </div>

          {/* closed: the cover, flat (not in 3D) so Liquid Glass renders */}
          <div className="cover-flat">
            <i className="hw vol1" />
            <i className="hw vol2" />
            <button className="hw power" onClick={p.unlock} aria-label="Unlock" />
            {coverScreen(true)}
          </div>
        </div>
      </div>
      <Caption fold />
    </div>
  );
}

const Caption = ({ fold }) => (
  <div className="caption">
    <span>{fold ? "iPhone Fold · swipe up on the cover to unfold it · the side button folds it" : "Swipe up to open · the side button locks"}</span>
    <a href="/classic/">Classic version</a>
  </div>
);
