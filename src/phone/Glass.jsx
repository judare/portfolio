import { useLayoutEffect, useRef, useState, useId } from "react";

/**
 * Liquid Glass: the backdrop bends at the rim like a thick lens (an SVG displacement map, Chromium only),
 * with a specular edge on top. Elsewhere it falls back to a plain frosted blur.
 *
 * The map is a picture of "where to sample from": red = x shift, green = y shift, 128 = none. Only a band along the
 * rounded edge (`bezel`) moves, pulling the backdrop toward the inside the closer it is to the edge.
 */
const supportsLens =
  typeof navigator !== "undefined" &&
  (navigator.userAgentData?.brands || []).some((b) => /Chromium|Google Chrome|Brave|Edge/.test(b.brand));

const cache = new Map();
function displacementMap(w, h, r, bezel) {
  const key = `${w}x${h}r${r}b${bezel}`;
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(w, h);
  const hw = w / 2, hh = h / 2;
  const rr = Math.min(r, hw, hh);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - hw, py = y + 0.5 - hh;
      const qx = Math.abs(px) - (hw - rr), qy = Math.abs(py) - (hh - rr);
      const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
      const outside = Math.hypot(ox, oy);
      const sdf = outside + Math.min(Math.max(qx, qy), 0) - rr; // < 0 inside
      const d = -sdf; // distance to the edge
      let dx = 0, dy = 0;
      if (d >= 0 && d < bezel) {
        // outward normal of the rounded rectangle at this point
        let nx, ny;
        if (qx > 0 && qy > 0) { nx = ox / (outside || 1); ny = oy / (outside || 1); }
        else if (qx > qy) { nx = 1; ny = 0; }
        else { nx = 0; ny = 1; }
        nx *= Math.sign(px) || 1;
        ny *= Math.sign(py) || 1;
        const t = 1 - d / bezel; // 0 inside the band → 1 at the rim
        const m = Math.pow(t, 2.4); // steeper near the rim, like a convex lens edge
        dx = -nx * m;
        dy = -ny * m;
      }
      const i = (y * w + x) * 4;
      img.data[i] = 128 + dx * 127;
      img.data[i + 1] = 128 + dy * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const url = c.toDataURL();
  cache.set(key, url);
  return url;
}

export default function Glass({ as: Tag = "div", radius = 24, bezel = 16, strength = 38, blur = 1.2, tint = "light", className = "", style, children, ...rest }) {
  const ref = useRef(null);
  const [size, setSize] = useState(null);
  const id = "lg" + useId().replace(/[^a-z0-9]/gi, "");

  useLayoutEffect(() => {
    if (!supportsLens) return;
    const el = ref.current;
    const ro = new ResizeObserver(() => {
      const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
      setSize((s) => (s && s.w === w && s.h === h ? s : { w, h }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const lens = supportsLens && size && size.w > 0 && size.h > 0;
  const backdrop = lens ? `url(#${id})` : `blur(${Math.max(6, blur * 6)}px) saturate(180%)`;

  return (
    <Tag
      ref={ref}
      className={`glass glass-${tint} ${className}`}
      style={{ borderRadius: radius, backdropFilter: backdrop, WebkitBackdropFilter: lens ? undefined : backdrop, ...style }}
      {...rest}
    >
      {lens && (
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
          <filter id={id} x="0" y="0" width={size.w} height={size.h} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feImage href={displacementMap(size.w, size.h, radius, bezel)} x="0" y="0" width={size.w} height={size.h} result="map" preserveAspectRatio="none" />
            <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="soft" />
            <feDisplacementMap in="soft" in2="map" scale={strength} xChannelSelector="R" yChannelSelector="G" result="bent" />
            <feColorMatrix in="bent" type="saturate" values="1.5" />
          </filter>
        </svg>
      )}
      <span className="glass-rim" style={{ borderRadius: radius }} aria-hidden="true" />
      {children}
    </Tag>
  );
}
