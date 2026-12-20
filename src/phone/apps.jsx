import { useState } from "react";
import { appIcons } from "./icons.jsx";
import { fmt } from "./time.js";
import { byId, beliefs, about, EMAIL, projects } from "../data.js";

const Chev = () => (
  <svg className="chev" viewBox="0 0 8 13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1.5 1.5L6.5 6.5L1.5 11.5" />
  </svg>
);
const Back = ({ label, onClick }) => (
  <button className="back" onClick={onClick}>
    <svg width="12" height="20" viewBox="0 0 12 20" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 2 2 10l8 8" />
    </svg>
    {label}
  </button>
);
const Check = () => (
  <span className="check">
    <svg viewBox="0 0 12 12">
      <path d="M2.5 6.2 5 8.6l4.5-5" />
    </svg>
  </span>
);
export const Icon = ({ id, className = "" }) => {
  const I = appIcons[id];
  return <span className={`squircle ${className}`}>{I && <I />}</span>;
};
const host = (url) => url && new URL(url).hostname.replace(/^www\./, "");

/** "$2M GMV, 1,000 merchants" → big "$2M" + "GMV, 1,000 merchants" */
function splitFigure(text) {
  const m = text.match(/^(\$?\d[\d.,]*\s?[KMB]?\+?)\s+(.*)$/);
  return m ? { fig: m[1], rest: m[2] } : null;
}

/** Open display: two panes, like an iPad app detail. Left: the project's cover. Right: what happened there. */
function ProjectWide({ id, onOpen }) {
  const p = byId[id];
  const others = projects.filter((x) => x.id !== id);
  return (
    <div className="pw" style={{ "--tint": p.tint }}>
      <section className="pw-cover">
        <div className="pw-glow" />
        <Icon id={id} className="pw-ico" />
        <h2>{p.name}</h2>
        <div className="pw-sub">
          {p.role} · {p.years}
        </div>
        <p className="pw-lead">{p.description}</p>
        <div className="pw-actions">
          {p.url ? (
            <a className="btn-pill" href={p.url} target="_blank" rel="noopener">
              Open {p.linkLabel ? "on GitHub" : host(p.url)} ↗
            </a>
          ) : (
            <span className="btn-pill ghost">Part of my story</span>
          )}
        </div>
      </section>
      <section className="pw-side">
        <div className="pw-title">Highlights</div>
        <div className="pw-cards">
          {p.items.map((it, i) => {
            const f = splitFigure(it);
            return (
              <div className={`pw-card ${f ? "fig" : ""}`} key={it} style={{ "--i": i }}>
                {f ? (
                  <>
                    <b>{f.fig}</b>
                    <span>{f.rest}</span>
                  </>
                ) : (
                  <>
                    <Check />
                    <span>{it}</span>
                  </>
                )}
              </div>
            );
          })}
        </div>
        <div className="pw-title">Info</div>
        <div className="group">
          <div className="cell">
            <span className="c-body">
              <span className="c-text">Role</span>
              <span className="c-val">{p.role}</span>
            </span>
          </div>
          <div className="cell">
            <span className="c-body">
              <span className="c-text">Years</span>
              <span className="c-val">{p.years}</span>
            </span>
          </div>
          {p.url && (
            <a className="cell" href={p.url} target="_blank" rel="noopener">
              <span className="c-body">
                <span className="c-text">Website</span>
                <span className="c-val">{p.linkLabel || host(p.url)}</span>
                <Chev />
              </span>
            </a>
          )}
        </div>
        <div className="pw-title">More of my work</div>
        <div className="pw-more">
          {others.map((o) => (
            <button key={o.id} className="pw-other" onClick={() => onOpen(o.id)}>
              <Icon id={o.id} className="mini" />
              <span>{o.short || o.name}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export function ProjectApp({ id, wide, onOpen }) {
  if (wide) return <ProjectWide id={id} onOpen={onOpen} />;
  const p = byId[id];
  return (
    <div className="p-app" style={{ "--tint": p.tint }}>
      <div className="p-hero">
        <Icon id={id} className="p-ico" />
        <h2>{p.name}</h2>
        <div className="p-sub">
          {p.role} · {p.years}
        </div>
        <div className="p-actions">
          {p.url ? (
            <a className="btn-pill" href={p.url} target="_blank" rel="noopener">
              Open {p.linkLabel ? "on GitHub" : host(p.url)} ↗
            </a>
          ) : (
            <span className="btn-pill ghost">Part of my story</span>
          )}
        </div>
      </div>
      <p className="p-lead">{p.description}</p>
      <div className="group-title">Highlights</div>
      <div className="group p-list">
        {p.items.map((it, i) => (
          <div className="cell" key={it} style={{ "--i": i }}>
            <Check />
            <span className="c-body">
              <span className="c-text">{it}</span>
            </span>
          </div>
        ))}
      </div>
      <div className="group-title">Info</div>
      <div className="group">
        <div className="cell">
          <span className="c-body">
            <span className="c-text">Role</span>
            <span className="c-val">{p.role}</span>
          </span>
        </div>
        <div className="cell">
          <span className="c-body">
            <span className="c-text">Years</span>
            <span className="c-val">{p.years}</span>
          </span>
        </div>
        {p.url && (
          <a className="cell" href={p.url} target="_blank" rel="noopener">
            <span className="c-body">
              <span className="c-text">Website</span>
              <span className="c-val">{p.linkLabel || host(p.url)}</span>
              <Chev />
            </span>
          </a>
        )}
      </div>
    </div>
  );
}

/** Open display: list on the left half, the note on the right half, like Notes on iPad */
function NotesWide({ start }) {
  const [note, setNote] = useState(start ?? "about");
  const n = note === "about" ? { title: "About me", body: about, tag: "Pinned" } : { title: beliefs[note], body: [], tag: "Things I believe" };
  const rows = [{ id: "about", title: "About me", tag: "Pinned", sub: about[0] }, ...beliefs.map((b, i) => ({ id: i, title: b, tag: "Belief", sub: "Things I believe" }))];
  return (
    <div className="nw">
      <aside className="nw-list">
        <div className="nw-head">
          <span className="nw-count">{rows.length} notes</span>
          <h1>Notes</h1>
        </div>
        <div className="nw-rows">
          {rows.map((r) => (
            <button key={r.id} className={`nw-row ${r.id === note ? "on" : ""}`} onClick={() => setNote(r.id)}>
              <b>{r.title}</b>
              <span>
                <em>{r.tag}</em>
                {r.sub}
              </span>
            </button>
          ))}
        </div>
      </aside>
      <article className="nw-note" key={String(note)}>
        <div className="nw-date">{n.tag}</div>
        <h2>{n.title}</h2>
        {n.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </article>
    </div>
  );
}

export function NotesApp({ start, wide }) {
  if (wide) return <NotesWide start={start} />;
  return <NotesNarrow start={start} />;
}

function NotesNarrow({ start }) {
  const [note, setNote] = useState(start ?? null);
  const [dir, setDir] = useState("push");
  if (note !== null) {
    const n = note === "about" ? { title: "About me", body: about } : { title: "Things I believe", body: [beliefs[note]] };
    return (
      <div className="notes">
        <div className="pane" key={`n${note}`}>
          <div className="nav">
            <div className="top">
              <Back
                label="Notes"
                onClick={() => {
                  setDir("back");
                  setNote(null);
                }}
              />
            </div>
          </div>
          <div className="note-detail">
            <h2>{n.title}</h2>
            {n.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="notes">
      <div className={`pane ${dir}`} key="list">
        <div className="nav">
          <div className="top">
            <span>‹ Folders</span>
            <span>{beliefs.length + 1} notes</span>
          </div>
          <h1>Notes</h1>
        </div>
        <button className="note-row" onClick={() => setNote("about")}>
          <b>About me</b>
          <span>
            <em>Pinned</em>
            {about[0].slice(0, 44)}…
          </span>
        </button>
        {beliefs.map((b, i) => (
          <button className="note-row" key={b} onClick={() => setNote(i)}>
            <b>{b}</b>
            <span>
              <em>Belief</em>Things I believe
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function MailApp({ onClose }) {
  const [subject, setSubject] = useState("Let's work together");
  const [body, setBody] = useState("Hi Juan,\n\n");
  const send = () => (location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  return (
    <div className="mail">
      <div className="nav">
        <div className="top">
          <button onClick={onClose}>Cancel</button>
          <b>New Message</b>
          <button className="send" onClick={send} aria-label="Send">
            <svg viewBox="0 0 16 16">
              <path d="M8 1 2.5 6.5l1.4 1.4L7 4.8V15h2V4.8l3.1 3.1 1.4-1.4Z" />
            </svg>
          </button>
        </div>
      </div>
      <div className="mail-field">
        <span>To:</span>
        <span className="to-chip">Juan David Restrepo</span>
      </div>
      <label className="mail-field">
        <span>Subject:</span>
        <input value={subject} onChange={(e) => setSubject(e.target.value)} />
      </label>
      <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write something…" />
    </div>
  );
}

const timeline = [
  ["Now", ["talkia"]],
  ["2026", ["fragua", "condor"]],
  ["2024", ["bemovil", "blokay"]],
  ["2022", ["pronty"]],
  ["2019", ["refacil"]],
  ["2018", ["blackbozz"]],
  ["2017", ["parexton"]],
  ["2015", ["ases"]],
];
export function CalendarApp({ onOpen }) {
  return (
    <div className="cal">
      <div className="nav">
        <div className="top">
          <span>{fmt({ year: "numeric" })}</span>
        </div>
        <h1>Timeline</h1>
      </div>
      <div className="tl">
        {timeline.map(([y, ids]) => (
          <div key={y}>
            <div className="tl-year">{y}</div>
            {ids.map((id, i) => {
              const p = byId[id];
              return (
                <button className="tl-event" key={id} style={{ "--tint": p.tint, "--i": i }} onClick={() => onOpen(id)}>
                  <Icon id={id} className="mini" />
                  <span>
                    <b>{p.name}</b>
                    <span>
                      {p.role} · {p.years}
                    </span>
                  </span>
                  <Chev />
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

const Sq = ({ bg, children }) => (
  <span className="sq" style={{ background: bg }}>
    <svg viewBox="0 0 24 24">{children}</svg>
  </span>
);
export function SettingsApp({ onOpen }) {
  return (
    <div className="settings">
      <div className="nav clear">
        <h1>Settings</h1>
        <div className="search-pill">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#8e8e93" strokeWidth="2">
            <circle cx="7" cy="7" r="5" />
            <path d="m11 11 3.5 3.5" strokeLinecap="round" />
          </svg>
          Search
        </div>
      </div>
      <div className="group">
        <button className="cell profile-card" onClick={() => onOpen("notes", "about")}>
          <img src="/juan-144.jpg" alt="" />
          <span className="c-body">
            <span className="c-text">
              <b>Juan David Restrepo</b>
              <small>CPTO at Bemovil · Founder of Talkia</small>
            </span>
            <Chev />
          </span>
        </button>
      </div>
      <div className="group">
        <div className="cell">
          <Sq bg="#34c759">
            <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
          </Sq>
          <span className="c-body">
            <span className="c-text">Based in</span>
            <span className="c-val">Colombia</span>
            <img className="flag-sm" src="/flags/co.png" alt="" />
          </span>
        </div>
        <div className="cell">
          <Sq bg="#007aff">
            <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 2c.8 1.1 1.5 2.5 1.9 4h-3.8c.4-1.5 1.1-2.9 1.9-4Zm-7.7 10a8 8 0 0 1 0-4h3.4a16 16 0 0 0 0 4H4.3Zm2.8 4.2A8 8 0 0 1 5.1 16h3a15 15 0 0 0 1.3 4 8 8 0 0 1-2.3-1.8ZM8.1 8h-3a8 8 0 0 1 4.3-4 15 15 0 0 0-1.3 4ZM12 20c-.8-1.1-1.5-2.5-1.9-4h3.8c-.4 1.5-1.1 2.9-1.9 4Zm2.3-6H9.7a14 14 0 0 1 0-4h4.6a14 14 0 0 1 0 4Zm.3 6a15 15 0 0 0 1.3-4h3a8 8 0 0 1-4.3 4Zm1.7-6a16 16 0 0 0 0-4h3.4a8 8 0 0 1 0 4h-3.4Zm-.4-6a15 15 0 0 0-1.3-4 8 8 0 0 1 4.3 4h-3Z" />
          </Sq>
          <span className="c-body">
            <span className="c-text">Languages</span>
            <span className="c-val">Spanish, English</span>
          </span>
        </div>
        <button className="cell" onClick={() => onOpen("maps")}>
          <Sq bg="#ff3b30">
            <path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-.7v12.4l6 3V8.3l-6-3Z" />
          </Sq>
          <span className="c-body">
            <span className="c-text">Countries</span>
            <span className="c-val">39</span>
            <Chev />
          </span>
        </button>
        <div className="cell">
          <Sq bg="#ff9500">
            <path d="M12 2 9 9H2l5.5 4.5L5.5 21 12 16.5 18.5 21l-2-7.5L22 9h-7Z" />
          </Sq>
          <span className="c-body">
            <span className="c-text">Exits</span>
            <span className="c-val">2</span>
          </span>
        </div>
      </div>
      <div className="group">
        <div className="cell">
          <Sq bg="#5856d6">
            <path d="M8 6 2 12l6 6 1.4-1.4L4.8 12l4.6-4.6Zm8 0-1.4 1.4 4.6 4.6-4.6 4.6L16 18l6-6Z" />
          </Sq>
          <span className="c-body">
            <span className="c-text">
              Stack<small>JavaScript first, Rust when it matters</small>
            </span>
          </span>
        </div>
        <div className="cell">
          <Sq bg="#af52de">
            <path d="M7 6h10a5 5 0 0 1 5 5v2a5 5 0 0 1-5 5c-1.5 0-2.3-1-3-2h-4c-.7 1-1.5 2-3 2a5 5 0 0 1-5-5v-2a5 5 0 0 1 5-5Zm0 3v2H5v2h2v2h2v-2h2v-2H9V9Zm9.5 1a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z" />
          </Sq>
          <span className="c-body">
            <span className="c-text">
              Started coding<small>As a kid, making video games</small>
            </span>
          </span>
        </div>
        <div className="cell">
          <Sq bg="#30b0c7">
            <path d="M12 3 2 8l10 5 10-5-10-5Zm-6 8v5c0 2 3 4 6 4s6-2 6-4v-5l-6 3-6-3Z" />
          </Sq>
          <span className="c-body">
            <span className="c-text">
              Studied<small>Systems engineering</small>
            </span>
          </span>
        </div>
      </div>
      <div className="group">
        <a className="cell" href="https://github.com/judare" target="_blank" rel="noopener">
          <Sq bg="#1c1c1e">
            <path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 2.9.8.1-.7.4-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7 3.6 3.6 0 0 1 .1-2.6s.8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.6a3.9 3.9 0 0 1 1 2.7c0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2Z" />
          </Sq>
          <span className="c-body">
            <span className="c-text">GitHub</span>
            <span className="c-val">judare</span>
            <Chev />
          </span>
        </a>
        <button className="cell" onClick={() => onOpen("mail")}>
          <Sq bg="#007aff">
            <path d="M3 6h18v12H3z" opacity=".35" />
            <path d="m3 6 9 7 9-7v2l-9 7-9-7z" />
          </Sq>
          <span className="c-body">
            <span className="c-text">Email</span>
            <span className="c-val">{EMAIL}</span>
            <Chev />
          </span>
        </button>
        <a className="cell" href="/classic/">
          <Sq bg="#8e8e93">
            <path d="M4 4h16v16H4z" opacity=".35" />
            <path d="M7 8h10v2H7zm0 4h7v2H7z" />
          </Sq>
          <span className="c-body">
            <span className="c-text">Classic website</span>
            <Chev />
          </span>
        </a>
      </div>
    </div>
  );
}
