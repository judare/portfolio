import { useEffect, useMemo, useRef, useState } from "react";
import { places, countryCodes, countryName, atlasName } from "../data.js";

/**
 * Maps, laid out like Apple's apps on the iPhone Duo: the map fills the screen, a frosted panel takes the right half,
 * and round buttons run down the right edge. On the cover screen: a bottom sheet instead.
 * Base map: OpenFreeMap vector tiles restyled with Apple Maps colors. On top, visited countries tinted in color and
 * the rest in gray; the tint fades as you zoom into a city.
 */
// one color for every visited country, gray for the rest
const VISITED = "#5cb85c"; // visited countries keep the terrain greens; this is only for small swatches
const colorOf = () => VISITED;
const GLYPH = {
  home: '<svg viewBox="0 0 24 24"><path d="M12 3 2 12h3v8h5v-5h4v5h5v-8h3Z"/></svg>',
  lived: '<svg viewBox="0 0 24 24"><path d="M12 2 9 9H2l5.5 4.5L5.5 21 12 16.5 18.5 21l-2-7.5L22 9h-7Z"/></svg>',
  fav: '<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11Z"/></svg>',
  null: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/></svg>',
};
const KIND_LABEL = { home: "Home", lived: "Lived here", fav: "Favorite", null: "Visited" };
const DETENTS = { low: 118, mid: 330, high: 590 };
const byCountry = Object.fromEntries(countryCodes.map((cc) => [cc, places.filter((p) => p.cc === cc)]));
const cityPlaces = places.filter((p) => p.name !== countryName(p.cc));
const HOME = places.find((p) => p.kind === "home") || places[0];
const LIVED = places.find((p) => p.kind === "lived");
// opens over Europe, where most of the pins are
const START = { center: [12, 47], zoom: 3.4 };
const WORLD = { center: [-30, 25], zoom: 1.4 };

/** Restyle OpenFreeMap's "liberty" style with Apple Maps colors */
function appleize(style) {
  const drop = new Set(["building-3d", "road_area_pattern", "poi_r20", "poi_r7", "poi_transit", "road_one_way_arrow", "road_one_way_arrow_opposite", "highway-shield-non-us", "highway-shield-us-interstate", "road_shield_us"]);
  style.layers = style.layers.filter((l) => !drop.has(l.id));
  const set = (l, k, v) => ((l.paint ||= {})[k] = v);
  for (const l of style.layers) {
    const id = l.id;
    if (id === "background") set(l, "background-color", "#eef0e4");
    // Natural Earth shaded relief: forests, grassland and deserts in soft greens and sand, like Apple Maps
    else if (id === "natural_earth") {
      l.maxzoom = 9;
      set(l, "raster-opacity", ["interpolate", ["linear"], ["zoom"], 0, 1, 5, 1, 8, 0.35]);
      set(l, "raster-brightness-min", 0.12);
      set(l, "raster-contrast", 0.05);
      set(l, "raster-saturation", 0.45);
      set(l, "raster-resampling", "linear");
    }
    else if (id === "water") set(l, "fill-color", "#96cff0");
    else if (id.startsWith("waterway") && l.type === "line") set(l, "line-color", "#96cff0");
    else if (id === "park") (set(l, "fill-color", "#cfe8bf"), set(l, "fill-opacity", 1));
    else if (id === "park_outline") l.layout = { ...(l.layout || {}), visibility: "none" };
    else if (id === "landcover_wood") (set(l, "fill-color", "#c6e3b3"), set(l, "fill-opacity", 0.8));
    else if (id === "landcover_grass") (set(l, "fill-color", "#d6ecc8"), set(l, "fill-opacity", 0.8));
    else if (id === "landcover_sand") set(l, "fill-color", "#f4ead3");
    else if (id === "landuse_residential") (set(l, "fill-color", "#ece9e3"), set(l, "fill-opacity", 0.7));
    else if (/landuse_(hospital|school|cemetery|pitch|track)/.test(id)) set(l, "fill-color", "#e8e5ee");
    else if (id === "building") (set(l, "fill-color", "#e6e3dc"), set(l, "fill-outline-color", "#dcd8d0"));
    else if (id === "aeroway_fill") set(l, "fill-color", "#e4e2ea");
    else if (l.type === "line" && /motorway/.test(id)) set(l, "line-color", /casing/.test(id) ? "#e2bd55" : "#fbd36b");
    else if (l.type === "line" && /trunk_primary/.test(id)) set(l, "line-color", /casing/.test(id) ? "#e5cf86" : "#fde9a6");
    else if (l.type === "line" && /^(road|bridge|tunnel)_/.test(id) && !/rail/.test(id)) set(l, "line-color", /casing/.test(id) ? "#dcd7ce" : "#ffffff");
    else if (/^boundary/.test(id)) set(l, "line-color", "#b7aec6");
    if (l.type === "symbol" && l.layout?.["text-field"]) l.layout["text-field"] = ["coalesce", ["get", "name:en"], ["get", "name:latin"], ["get", "name"]];
    if (/^label_(city|city_capital|town|village|other|state)$/.test(id)) l.minzoom = Math.max(l.minzoom || 0, /city/.test(id) ? 4.5 : 6);
    if (/^label_country/.test(id)) {
      set(l, "text-color", "#6b6b70");
      l.layout = { ...l.layout, "text-size": ["interpolate", ["linear"], ["zoom"], 2, 10, 5, 13] };
    }
    if (l.type === "symbol" && l.paint && "text-color" in l.paint && !/^label_country/.test(id)) {
      set(l, "text-color", /water/.test(id) ? "#4f8fcf" : /country/.test(id) ? "#3a3a3c" : "#55555a");
      set(l, "text-halo-color", "rgba(255,255,255,0.92)");
      set(l, "text-halo-width", 1.4);
    }
  }
  return style;
}

/** If the tile server can't be reached: water and the countries only */
const fallbackStyle = () => ({ version: 8, sources: {}, layers: [{ id: "background", type: "background", paint: { "background-color": "#96cff0" } }] });

const RoundBtn = ({ label, onClick, children, on }) => (
  <button className={`mp-round ${on ? "on" : ""}`} onClick={onClick} aria-label={label}>
    {children}
  </button>
);
const Chev = () => (
  <svg className="chev" viewBox="0 0 8 13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1.5 1.5L6.5 6.5L1.5 11.5" />
  </svg>
);
const GlobeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
  </svg>
);
const LocateIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.5 3.5 3 10.6l7.4 2.9 2.9 7.4Z" />
  </svg>
);

export default function MapsApp({ wide = false }) {
  const box = useRef(null);
  const api = useRef(null);
  const [ready, setReady] = useState(false);
  const [sel, setSel] = useState(null); // { place } | { cc } | { other: name }
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("countries");
  const [detent, setDetent] = useState("mid");
  const [globe, setGlobe] = useState(true);

  useEffect(() => {
    let cancelled = false;
    let map, ro;
    (async () => {
      const [lib, topo, data, style] = await Promise.all([
        import("maplibre-gl").then((m) => m.default),
        import("topojson-client"),
        fetch("/geo/countries-50m.json").then((r) => r.json()),
        fetch("https://tiles.openfreemap.org/styles/liberty")
          .then((r) => r.json())
          .then(appleize)
          .catch(fallbackStyle),
        import("maplibre-gl/dist/maplibre-gl.css"),
      ]);
      if (cancelled) return;
      const nameToCode = Object.fromEntries(countryCodes.map((cc) => [atlasName(cc), cc]));
      const fc = topo.feature(data, data.objects.countries);
      fc.features.forEach((f, i) => {
        const cc = nameToCode[f.properties.name];
        f.id = i;
        f.properties = { name: f.properties.name, cc: cc || "", v: cc ? 1 : 0, color: cc ? colorOf(cc) : "#8e8e93" };
      });

      style.projection = { type: "globe" };
      style.sky = { "sky-color": "#eef3f8", "horizon-color": "#ffffff", "fog-color": "#ffffff", "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 0.6, 4, 0.3, 6, 0] };
      style.sources.c = { type: "geojson", data: fc };
      // the tint sits over land and parks, under water, roads and labels
      const i = style.layers.findIndex((l) => l.id === "waterway_tunnel" || l.id === "water");
      const visited = ["==", ["get", "v"], 1];
      style.layers.splice(i < 0 ? style.layers.length : i, 0, {
        id: "tint",
        type: "fill",
        source: "c",
        paint: {
          "fill-color": ["case", visited, "#7fc87a", "#cfcfd4"],
          "fill-opacity": ["interpolate", ["linear"], ["zoom"], 1, ["case", visited, 0, 0.93], 5, ["case", visited, 0, 0.86], 8, ["case", visited, 0, 0.22]],
        },
      });
      style.layers.push({ id: "picked", type: "line", source: "c", filter: ["==", ["get", "cc"], "__"], paint: { "line-color": "#2f9e44", "line-width": 2 } });

      map = new lib.Map({ container: box.current, style, ...START, attributionControl: false, dragRotate: false, touchPitch: false, pitchWithRotate: false, maxZoom: 16 });
      map.touchZoomRotate.disableRotation();
      map.setPadding(wide ? { top: 20, bottom: 0, left: 0, right: 426 } : { top: 40, bottom: DETENTS.mid - 40, left: 0, right: 0 });
      ro = new ResizeObserver(() => map.resize());
      ro.observe(box.current);

      const markers = places.map((p) => {
        const el = document.createElement("button");
        el.className = `mpin ${p.kind ? "k-" + p.kind : ""}`;
        el.setAttribute("aria-label", p.name);
        el.innerHTML = `<span class="ball">${GLYPH[p.kind]}</span><span class="lbl">${p.name}</span>`;
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          pick({ place: p });
        });
        return new lib.Marker({ element: el, anchor: "bottom", opacityWhenCovered: "0" }).setLngLat([p.lng, p.lat]).addTo(map);
      });

      let spinning = false, raf;
      const spin = () => {
        if (!spinning) return;
        const c = map.getCenter();
        map.jumpTo({ center: [c.lng + 0.04, c.lat] });
        raf = requestAnimationFrame(spin);
      };
      const stopSpin = () => {
        spinning = false;
        cancelAnimationFrame(raf);
      };
      ["mousedown", "touchstart", "wheel", "dragstart"].forEach((ev) => map.on(ev, stopSpin));
      map.on("click", "tint", (e) => {
        const f = e.features[0].properties;
        pick(f.cc ? { cc: f.cc } : { other: f.name });
      });
      map.on("mousemove", "tint", () => (map.getCanvas().style.cursor = "pointer"));
      map.on("mouseleave", "tint", () => (map.getCanvas().style.cursor = ""));
      const zoomCls = () => {
        box.current?.classList.toggle("far", map.getZoom() < 4.6);
        box.current?.classList.toggle("nopins", map.getZoom() < 4.2);
      };
      zoomCls();
      map.on("zoom", zoomCls);
      map.on("load", () => {
        if (cancelled) return;
        map.resize();
        api.current = { map, lib, markers, stopSpin, spinAgain: () => ((spinning = true), spin()) };
        setReady(true);
      });
    })();
    return () => {
      cancelled = true;
      api.current?.stopSpin();
      ro?.disconnect();
      map?.remove();
      api.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (wide) return;
    api.current?.map.easeTo({ padding: { top: 40, bottom: Math.min(DETENTS[detent], DETENTS.mid) - 40, left: 0, right: 0 }, duration: 400 });
  }, [detent, ready, wide]);

  function pick(s) {
    setSel(s);
    if (!wide) setDetent("mid");
    const a = api.current;
    if (!a) return;
    a.stopSpin();
    const { map, lib, markers } = a;
    markers.forEach((m, i) => m.getElement().classList.toggle("on", !!s.place && places[i] === s.place));
    map.setFilter("picked", ["==", ["get", "cc"], s.cc || s.place?.cc || "__"]);
    if (s.place) map.flyTo({ center: [s.place.lng, s.place.lat], zoom: s.place.name === countryName(s.place.cc) ? 5.5 : 11.5, duration: 2200, essential: true });
    else if (s.cc) {
      const pts = byCountry[s.cc];
      if (pts.length === 1) map.flyTo({ center: [pts[0].lng, pts[0].lat], zoom: 5.5, duration: 1800 });
      else {
        const b = new lib.LngLatBounds();
        pts.forEach((p) => b.extend([p.lng, p.lat]));
        map.fitBounds(b, { padding: 70, maxZoom: 7, duration: 1800 });
      }
    }
  }
  function world() {
    const a = api.current;
    setSel(null);
    if (!a) return;
    a.markers.forEach((m) => m.getElement().classList.remove("on"));
    a.map.setFilter("picked", ["==", ["get", "cc"], "__"]);
    a.map.flyTo({ ...WORLD, duration: 1800 });
  }
  const zoom = (d) => api.current?.map.easeTo({ zoom: api.current.map.getZoom() + d, duration: 300 });
  function toggleProjection() {
    if (!api.current) return;
    api.current.map.setProjection({ type: globe ? "mercator" : "globe" });
    setGlobe(!globe);
  }
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: "Places I've been · Juan", url: location.href });
      else await navigator.clipboard.writeText(location.href);
    } catch {}
  }

  const s = q.trim().toLowerCase();
  const countries = useMemo(() => countryCodes.filter((cc) => !s || countryName(cc).toLowerCase().includes(s) || byCountry[cc].some((p) => p.name.toLowerCase().includes(s))), [s]);
  const cities = useMemo(() => cityPlaces.filter((p) => !s || p.name.toLowerCase().includes(s) || countryName(p.cc).toLowerCase().includes(s)), [s]);

  // bottom sheet drag (cover screen only)
  const drag = useRef(null);
  const sheetRef = useRef(null);
  const order = ["low", "mid", "high"];
  const scaleK = () => sheetRef.current.getBoundingClientRect().height / sheetRef.current.offsetHeight || 1;
  const onDown = (e) => {
    drag.current = { y: e.clientY, h: DETENTS[detent], moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
    sheetRef.current.style.transition = "none";
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dy = (e.clientY - d.y) / scaleK();
    if (Math.abs(dy) > 4) d.moved = true;
    sheetRef.current.style.transform = `translateY(${DETENTS.high - Math.max(80, Math.min(DETENTS.high + 20, d.h - dy))}px)`;
  };
  const onUp = (e) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    sheetRef.current.style.transition = "";
    sheetRef.current.style.transform = "";
    if (!d.moved) return setDetent(order[(order.indexOf(detent) + 1) % 3]);
    const h = d.h - (e.clientY - d.y) / scaleK();
    setDetent(order.reduce((best, x) => (Math.abs(DETENTS[x] - h) < Math.abs(DETENTS[best] - h) ? x : best), "low"));
  };

  const content = (
    <>
      <div className="mp-head">
        <h2>
          Juan's Places
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m3 4.5 3 3 3-3" />
          </svg>
        </h2>
      </div>
      {sel ? (
        <PlaceCard sel={sel} onClose={() => setSel(null)} onPick={pick} />
      ) : (
        <>
          <div className="mp-stats">
            <div>
              <b>43</b>
              <span>countries</span>
            </div>
            <div>
              <b>{places.length}</b>
              <span>places</span>
            </div>
            <div>
              <b>5</b>
              <span>continents</span>
            </div>
          </div>
          <div className="mp-seg" role="tablist">
            <button className={tab === "countries" ? "on" : ""} onClick={() => setTab("countries")} role="tab">
              Countries
            </button>
            <button className={tab === "cities" ? "on" : ""} onClick={() => setTab("cities")} role="tab">
              Cities
            </button>
          </div>
          <label className="mp-search">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="#8e8e93" strokeWidth="2">
              <circle cx="7" cy="7" r="5" />
              <path d="m11 11 3.5 3.5" strokeLinecap="round" />
            </svg>
            <input value={q} placeholder={`Search ${tab}`} onChange={(e) => setQ(e.target.value)} onFocus={() => !wide && setDetent("high")} />
          </label>
          <div className="mp-list">
            {tab === "countries"
              ? countries.map((cc) => (
                  <button key={cc} className="mp-card" onClick={() => pick({ cc })}>
                    <img src={`/flags/${cc}.png`} alt="" />
                    <span className="t">
                      <b>{countryName(cc)}</b>
                      <span>{byCountry[cc].filter((p) => p.name !== countryName(cc)).map((p) => p.name).join(" · ") || "Visited"}</span>
                    </span>
                    {byCountry[cc].filter((p) => p.name !== countryName(cc)).length > 0 && (
                      <span className="n">
                        <b>{byCountry[cc].filter((p) => p.name !== countryName(cc)).length}</b>
                        <small> {byCountry[cc].filter((p) => p.name !== countryName(cc)).length === 1 ? "place" : "places"}</small>
                      </span>
                    )}
                  </button>
                ))
              : cities.map((p) => (
                  <button key={p.i} className="mp-card" onClick={() => pick({ place: p })}>
                    <span className={`mini-pin ${p.kind ? "k-" + p.kind : ""}`} dangerouslySetInnerHTML={{ __html: GLYPH[p.kind] }} />
                    <span className="t">
                      <b>{p.name}</b>
                      <span>
                        {countryName(p.cc)}
                        {p.kind ? ` · ${KIND_LABEL[p.kind]}` : ""}
                      </span>
                    </span>
                  </button>
                ))}
            {(tab === "countries" ? countries : cities).length === 0 && <p className="mempty">Not there yet.</p>}
          </div>
        </>
      )}
    </>
  );

  return (
    <div className={`maps ${wide ? "wide" : ""}`}>
      <div className="map-space" />
      <div ref={box} className="map-box" />
      {!ready && <div className="map-loading">Loading the world…</div>}
      <span className="map-credit">© OpenFreeMap © OpenStreetMap</span>

      {wide ? (
        <>
          <div className="mp-panel">{content}</div>
          <div className="mp-rail top">
            <RoundBtn label="Whole world" onClick={world}>
              <GlobeIcon />
            </RoundBtn>
            <RoundBtn label="Home" onClick={() => pick({ place: HOME })}>
              <LocateIcon />
            </RoundBtn>
          </div>
          <div className="mp-rail bottom">
            <RoundBtn label="Zoom in" onClick={() => zoom(1)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </RoundBtn>
            <RoundBtn label="Zoom out" onClick={() => zoom(-1)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M5 12h14" />
              </svg>
            </RoundBtn>
            <RoundBtn label="Globe or flat map" onClick={toggleProjection} on={!globe}>
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20Zm6-.6v10.6l6 2.5V8.4Z" />
              </svg>
            </RoundBtn>
            <RoundBtn label="Share" onClick={share}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1" />
              </svg>
            </RoundBtn>
          </div>
        </>
      ) : (
        <>
          <div className="map-tools">
            <RoundBtn label="Whole world" onClick={world}>
              <GlobeIcon />
            </RoundBtn>
            <RoundBtn label="Home" onClick={() => pick({ place: HOME })}>
              <LocateIcon />
            </RoundBtn>
          </div>
          <div ref={sheetRef} className="msheet" style={{ height: DETENTS.high, transform: `translateY(${DETENTS.high - DETENTS[detent]}px)` }}>
            <div className="grab" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
              <i />
            </div>
            <div className="msheet-body">{content}</div>
          </div>
        </>
      )}
    </div>
  );
}

function PlaceCard({ sel, onClose, onPick }) {
  const back = (
    <button className="mp-back" onClick={onClose}>
      <svg width="9" height="15" viewBox="0 0 12 20" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 2 2 10l8 8" />
      </svg>
      All places
    </button>
  );
  if (sel.other)
    return (
      <div className="mcard">
        {back}
        <h3>{sel.other}</h3>
        <p className="msub">Not yet. It's on the list.</p>
      </div>
    );
  if (sel.place) {
    const p = sel.place;
    const sameAsCountry = p.name === countryName(p.cc);
    return (
      <div className="mcard">
        {back}
        <h3>{p.name}</h3>
        <p className="msub">
          <img src={`/flags/${p.cc}.png`} alt="" />
          {sameAsCountry ? "Been here" : countryName(p.cc)}
        </p>
        <div className="mbadges">
          <span className={`mbadge k-${p.kind || "visited"}`}>{KIND_LABEL[p.kind]}</span>
          {p.note && p.note !== KIND_LABEL[p.kind] && <span className="mbadge plain">{p.note}</span>}
        </div>
        {!sameAsCountry && (
          <button className="mp-row" onClick={() => onPick({ cc: p.cc })}>
            <img src={`/flags/${p.cc}.png`} alt="" className="flag-sm" />
            <span>Everything in {countryName(p.cc)}</span>
            <Chev />
          </button>
        )}
      </div>
    );
  }
  const named = byCountry[sel.cc].filter((p) => p.name !== countryName(sel.cc));
  return (
    <div className="mcard">
      {back}
      <h3>
        <img src={`/flags/${sel.cc}.png`} alt="" className="mflag" />
        {countryName(sel.cc)}
      </h3>
      <p className="msub">{named.length ? `${named.length} place${named.length > 1 ? "s" : ""} pinned` : "Been here"}</p>
      {named.length > 0 && (
        <div className="mp-list">
          {named.map((p) => (
            <button key={p.i} className="mp-card" onClick={() => onPick({ place: p })}>
              <span className={`mini-pin ${p.kind ? "k-" + p.kind : ""}`} dangerouslySetInnerHTML={{ __html: GLYPH[p.kind] }} />
              <span className="t">
                <b>{p.name}</b>
                <span>{p.kind ? KIND_LABEL[p.kind] : "Visited"}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
