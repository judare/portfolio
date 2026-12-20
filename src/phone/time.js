import { useEffect, useState } from "react";
import { TZ } from "../data.js";

/** Date parts in Colombia's time, whatever the visitor's clock says */
export const fmt = (opts, d = new Date()) => new Intl.DateTimeFormat("en-US", { timeZone: TZ, ...opts }).format(d);
export const clock = (d = new Date()) => fmt({ hour: "numeric", minute: "2-digit", hour12: false }, d).replace(/^24/, "0");

export function parts(d = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", minute: "numeric", second: "numeric", hour12: false })
      .formatToParts(d)
      .map((x) => [x.type, +x.value || 0])
  );
  return { h: p.hour % 24, m: p.minute, s: p.second + d.getMilliseconds() / 1000 };
}

/** Re-renders every `ms` (aligned to the clock) */
export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let t;
    const tick = () => {
      setNow(new Date());
      t = setTimeout(tick, ms - (Date.now() % ms));
    };
    t = setTimeout(tick, ms - (Date.now() % ms));
    return () => clearTimeout(t);
  }, [ms]);
  return now;
}
