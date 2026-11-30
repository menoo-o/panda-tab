// mukhtr/components/shared/pandatab-logo.tsx
// Self-contained inline SVG. Colours come from your CSS variables,
// with the brand hex values as fallbacks.

const INK = 'var(--ink, #140F10)';
const OXBLOOD = 'var(--oxblood, #7A1B2D)';
const PAPER = 'var(--paper, #F4EFE8)';

export function PandaTabLogo({ className = 'brand-logo' }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="80 135 2038 411"
      width={160}
      height={32}
      role="img"
      shapeRendering="geometricPrecision"
      style={{ display: "block", width: "auto", height: 32, overflow: "visible" }}
      aria-label="PandaTab"
    >
      <g style={{ fill: INK }}>
        <rect x="80" y="250" width="68" height="270" rx="8" />
        <rect x="500" y="250" width="58" height="207" rx="8" />
        <rect x="575" y="250" width="57" height="207" rx="8" />
        <rect x="722" y="250" width="58" height="207" rx="8" />
        <rect x="960" y="195" width="56" height="262" rx="8" />
        <rect x="1196" y="250" width="56" height="207" rx="8" />
      </g>
      <g style={{ fill: 'none', stroke: INK }} strokeWidth="52">
        <circle cx="215" cy="355" r="79" />
        <circle cx="438" cy="355" r="79" />
        <circle cx="900" cy="355" r="79" />
        <circle cx="1141" cy="355" r="79" />
      </g>
      <path
        d="M603.5 457V352A74 74 0 0 1 751.5 352V457"
        style={{ fill: 'none', stroke: INK }}
        strokeWidth="56"
      />
      <rect x="1302" y="135" width="816" height="411" rx="96" style={{ fill: OXBLOOD }} />
      <g style={{ fill: PAPER }}>
        <rect x="1736" y="262" width="54" height="198" rx="8" />
        <rect x="1812" y="200" width="56" height="260" rx="8" />
      </g>
      <g style={{ fill: 'none', stroke: PAPER }}>
        <path d="M1457 225V400A36 36 0 0 0 1493 436H1548" strokeWidth="58" />
        <path d="M1385 289H1548" strokeWidth="54" />
        <ellipse cx="1676" cy="361" rx="83" ry="72" strokeWidth="55" />
        <ellipse cx="1924.5" cy="361" rx="83" ry="72" strokeWidth="55" />
      </g>
    </svg>
  );
}