/**
 * Mountains and dunes (public/wallpaper.webp, rendered by scripts/wallpaper.py) over a CSS sky.
 * `offset` shifts it so both halves of the fold line up.
 * `clock`: the lock screen time, drawn between the sky and the land so the peaks can cover its feet (depth effect).
 */
export default function Wallpaper({ offset = 0, width = 852, height = 600, clock = null }) {
  return (
    <div className="wall" aria-hidden="true">
      <div className="wall-sky" />
      {clock}
      <img className="wall-land" src="/wallpaper.webp" alt="" draggable="false" style={{ width, height, transform: `translateX(${-offset}px)` }} />
    </div>
  );
}
