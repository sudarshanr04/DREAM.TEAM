import type { Jersey } from "@/lib/mock";

export function JerseyMock({ jersey, view = "front" }: { jersey: Jersey; view?: "front" | "back" }) {
  const { primary, secondary, pattern, name, number } = jersey;
  const gid = `jg-${primary.replace(/[^a-z0-9]/gi, "")}-${secondary.replace(/[^a-z0-9]/gi, "")}-${view}`;
  return (
    <svg viewBox="0 0 300 360" className="h-full w-full" aria-label={`${view} jersey mockup`}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={primary} />
          <stop offset="100%" stopColor={primary} stopOpacity="0.85" />
        </linearGradient>
        <pattern id="chev" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M0 12 L12 0 L24 12 L12 24 Z" fill={secondary} opacity="0.18" />
        </pattern>
        <pattern id="strp" width="20" height="20" patternUnits="userSpaceOnUse">
          <rect width="6" height="20" fill={secondary} opacity="0.22" />
        </pattern>
        <pattern id="shrd" width="40" height="40" patternUnits="userSpaceOnUse">
          <polygon points="0,40 20,0 40,40" fill={secondary} opacity="0.15" />
        </pattern>
      </defs>
      {/* jersey shape */}
      <path
        d="M60 50 L110 30 L150 50 L190 30 L240 50 L270 90 L240 110 L230 100 L230 320 L70 320 L70 100 L60 110 L30 90 Z"
        fill={`url(#jg-${primary}-${secondary})`}
        stroke={secondary}
        strokeWidth="2"
      />
      {pattern === "chevron" && <rect x="70" y="100" width="160" height="220" fill="url(#chev)" />}
      {pattern === "stripes" && <rect x="70" y="100" width="160" height="220" fill="url(#strp)" />}
      {pattern === "shards" && <rect x="70" y="100" width="160" height="220" fill="url(#shrd)" />}
      {pattern === "gradient" && (
        <rect x="70" y="100" width="160" height="220" fill={secondary} opacity="0.25" />
      )}
      {/* collar */}
      <path d="M120 30 L150 60 L180 30 L170 22 L150 30 L130 22 Z" fill={secondary} />
      {/* sleeve accent */}
      <rect x="30" y="90" width="40" height="14" fill={secondary} />
      <rect x="230" y="90" width="40" height="14" fill={secondary} />

      {view === "front" ? (
        <>
          <text x="150" y="170" textAnchor="middle" fill={secondary} fontFamily="Bebas Neue, sans-serif" fontSize="34" letterSpacing="2">
            {name}
          </text>
          <text x="150" y="260" textAnchor="middle" fill="white" stroke={secondary} strokeWidth="1.5" fontFamily="Bebas Neue, sans-serif" fontSize="78">
            {number}
          </text>
        </>
      ) : (
        <>
          <text x="150" y="160" textAnchor="middle" fill={secondary} fontFamily="Bebas Neue, sans-serif" fontSize="26">
            PLAYER
          </text>
          <text x="150" y="240" textAnchor="middle" fill="white" stroke={secondary} strokeWidth="2" fontFamily="Bebas Neue, sans-serif" fontSize="110">
            {number}
          </text>
        </>
      )}
    </svg>
  );
}
