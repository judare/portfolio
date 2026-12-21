/**
 * The iPhone Duo's body seen from the front: polished titanium rim, antenna bands, bezel and hinge.
 * Drawn from Apple's product photos and connector diagram, in the phone's own px (888 x 636 open, 5.39 px/mm).
 * kind: "open" (whole, unfolded) · "left" / "right" (its halves, for the fold animation) · "cover" (closed)
 */
const TOP = [83, 361, 527, 805];
const BOTTOM = [157, 290, 598, 731];
const SIDE = [83, 552];
const HALF = 444;

export default function Chassis({ kind }) {
  const from = kind === "open" || kind === "left" ? 0 : HALF;
  const to = kind === "open" ? 2 * HALF : from + HALF;
  const inside = (xs) => xs.filter((x) => x >= from && x < to).map((x) => x - from);
  return (
    <div className={`chassis ${kind}`} aria-hidden="true">
      <i className="rim" />
      {inside(TOP).map((x) => <i key={`t${x}`} className="band" style={{ left: x, top: 0 }} />)}
      {inside(BOTTOM).map((x) => <i key={`b${x}`} className="band" style={{ left: x, bottom: 0 }} />)}
      {SIDE.map((y) => (
        <span key={y}>
          {(kind === "open" || kind === "left") && <i className="band side" style={{ top: y, left: 0 }} />}
          {kind !== "left" && <i className="band side" style={{ top: y, right: 0 }} />}
        </span>
      ))}
      <i className="bezel" />
      {kind !== "cover" && (
        <>
          <i className="hinge top" />
          <i className="hinge bottom" />
        </>
      )}
      <i className="ring" />
    </div>
  );
}
