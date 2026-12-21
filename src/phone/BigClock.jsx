import { useId } from "react";

/**
 * The lock screen's tall numerals: drawn as strokes, so they stretch without the weight going uneven
 * (scaling a font vertically makes horizontals thicker than verticals).
 */
const H = 172, S = 17, W = 56; // outer height, stroke, digit width
const w = W - S, h = H - S, r = w / 2, m = h * 0.47;
const B = H + S; // past the baseline: stems are clipped flat there, level with the round digits

const GLYPHS = {
  0: [W, `M0 ${r}A${r} ${r} 0 0 1 ${w} ${r}V${h - r}A${r} ${r} 0 0 1 0 ${h - r}Z`],
  1: [36, `M0 25L19 0V${B}`],
  2: [W, `M0 ${r + 16}V${r}A${r} ${r} 0 0 1 ${w} ${r}V${r + 22}C${w} ${h * 0.56} 0 ${h * 0.66} 0 ${h}H${w}`],
  3: [W, `M0 ${r + 16}V${r}A${r} ${r} 0 0 1 ${w} ${r}V${m - r}A${r} ${r} 0 0 1 ${r} ${m}A${r} ${r} 0 0 1 ${w} ${m + r}V${h - r}A${r} ${r} 0 0 1 0 ${h - r}V${h - r - 16}M${r + 1} ${m}H${r - 9}`],
  4: [W + 5, `M${w - 5} ${B}V0L0 ${h * 0.73}V${h * 0.77}H${w + 6}`],
  5: [W, `M${w} 0H2V${m + 12}C2 ${m - 14} ${w} ${m - 18} ${w} ${m + r + 4}V${h - r}A${r} ${r} 0 0 1 0 ${h - r}V${h - r - 16}`],
  6: [W, `M${w} ${r + 16}V${r}A${r} ${r} 0 0 0 0 ${r}V${h - r}A${r} ${r} 0 0 0 ${w} ${h - r}V${m - 6 + r}A${r} ${r} 0 0 0 0 ${m - 6 + r}`],
  7: [W, `M0 0H${w}V4L${w * 0.26} ${B}`],
  8: [W, `M${r} ${m}A${r} ${r} 0 0 1 0 ${m - r}V${r}A${r} ${r} 0 0 1 ${w} ${r}V${m - r}A${r} ${r} 0 0 1 ${r} ${m}A${r} ${r} 0 0 1 ${w} ${m + r}V${h - r}A${r} ${r} 0 0 1 0 ${h - r}V${m + r}A${r} ${r} 0 0 1 ${r} ${m}`],
  9: [W, `M0 ${h - r - 16}V${h - r}A${r} ${r} 0 0 0 ${w} ${h - r}V${r}A${r} ${r} 0 0 0 0 ${r}V${h - m + 6 - r}A${r} ${r} 0 0 0 ${w} ${h - m + 6 - r}`],
};

export default function BigClock({ time }) {
  // own ids per instance: a url(#id) into a hidden copy of the clock would clip everything away
  const id = "bc" + useId().replace(/[^a-z0-9]/gi, "");
  let x = 0;
  const parts = [...time].map((c, i) => {
    const at = x;
    if (c === ":") {
      x += 22 + 9;
      return <path key={i} className="dot" transform={`translate(${at + 11} 0)`} d={`M0 ${H * 0.31}h.01M0 ${H * 0.71}h.01`} />;
    }
    const [gw, d] = GLYPHS[c];
    x += gw + 9;
    return <path key={i} transform={`translate(${at + S / 2} ${S / 2})`} d={d} />;
  });
  const total = x - 9;
  return (
    <svg className="big-clock" viewBox={`0 0 ${total} ${H}`} width={total} height={H} aria-hidden="true">
      <defs>
        <clipPath id={`${id}c`}>
          <rect x="-4" y="-1" width={total + 8} height={H + 2} />
        </clipPath>
        <linearGradient id={`${id}f`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={H}>
          <stop offset="0" stopColor="#d3ebff" />
          <stop offset="0.55" stopColor="#f3f9ff" />
          <stop offset="1" stopColor="#fffdf7" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <g className="edge">{parts}</g>
        <g className="body" stroke={`url(#${id}f)`}>{parts}</g>
      </g>
    </svg>
  );
}
