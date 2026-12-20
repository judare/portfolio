/**
 * Calm landscape (sky, far hills, sand dunes): quiet enough for icons and widgets to read,
 * with soft but defined dune edges so Liquid Glass has something to bend.
 * Drawn 800×820 and cropped (slice) to each screen; `offset` shifts it so both halves of the fold line up.
 */
/** `clock`: the lock screen time drawn between the sky and the hills, so the mountains cover its feet (depth effect) */
export default function Wallpaper({ offset = 0, width = 800, height = 820, clock = null }) {
  return (
    <div className="wall" aria-hidden="true">
      <svg viewBox="0 0 800 820" preserveAspectRatio="xMidYMid slice" style={{ width, height, transform: `translateX(${-offset}px)` }}>
        <defs>
          <linearGradient id="wp-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3f5f8c" />
            <stop offset="0.3" stopColor="#6f8bb0" />
            <stop offset="0.5" stopColor="#a3b1c2" />
            <stop offset="0.62" stopColor="#c9c2b6" />
          </linearGradient>
          <radialGradient id="wp-sun" cx="0.72" cy="0.42" r="0.4">
            <stop offset="0" stopColor="#fff2dc" stopOpacity="0.45" />
            <stop offset="1" stopColor="#fff6e6" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="wp-hill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4e535c" />
            <stop offset="1" stopColor="#6e6c6a" />
          </linearGradient>
          <linearGradient id="wp-d1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b9a283" />
            <stop offset="1" stopColor="#a58b6a" />
          </linearGradient>
          <linearGradient id="wp-d2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#9c7f5e" />
            <stop offset="1" stopColor="#866a4c" />
          </linearGradient>
          <linearGradient id="wp-d3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c2ab8b" />
            <stop offset="1" stopColor="#a88e6d" />
          </linearGradient>
          <linearGradient id="wp-d4" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8a6d4f" />
            <stop offset="1" stopColor="#6f563e" />
          </linearGradient>
          <filter id="wp-grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix values="0 0 0 0 0.4  0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0.06 0" />
          </filter>
        </defs>
        <rect width="800" height="820" fill="url(#wp-sky)" />
        <rect width="800" height="820" fill="url(#wp-sun)" />
      </svg>
      {clock}
      <svg viewBox="0 0 800 820" preserveAspectRatio="xMidYMid slice" style={{ width, height, transform: `translateX(${-offset}px)` }}>
        {/* far hills */}
        <path d="M0 430 C 50 380, 110 330, 180 350 S 290 290, 350 318 S 450 380, 530 336 S 680 280, 800 340 L 800 540 L 0 540 Z" fill="url(#wp-hill)" opacity="0.95" />
        {/* dunes, back to front */}
        <path d="M0 486 C 120 450, 260 470, 380 458 S 620 430, 800 462 L 800 820 L 0 820 Z" fill="url(#wp-d1)" />
        <path d="M0 560 C 150 520, 280 500, 420 534 S 660 590, 800 540 L 800 820 L 0 820 Z" fill="url(#wp-d2)" />
        <path d="M0 598 C 110 580, 250 600, 380 640 S 620 680, 800 610 L 800 820 L 0 820 Z" fill="url(#wp-d3)" />
        <path d="M0 720 C 170 660, 330 690, 470 712 S 700 700, 800 676 L 800 820 L 0 820 Z" fill="url(#wp-d4)" />
        {/* light catching the crests */}
        <path d="M0 560 C 150 520, 280 500, 420 534 S 660 590, 800 540" fill="none" stroke="#f2e3c8" strokeOpacity="0.35" strokeWidth="1.5" />
        <path d="M0 720 C 170 660, 330 690, 470 712 S 700 700, 800 676" fill="none" stroke="#f2e3c8" strokeOpacity="0.25" strokeWidth="1.2" />
        <rect width="800" height="820" filter="url(#wp-grain)" />
      </svg>
    </div>
  );
}
