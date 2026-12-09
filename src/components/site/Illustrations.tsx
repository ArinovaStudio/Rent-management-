/* Simple line illustrations in theme colours. */
const S = { stroke: "oklch(var(--primary))", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export function SearchIllo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 140" className={className} aria-hidden>
      <rect x="20" y="20" width="160" height="100" rx="18" fill="oklch(var(--mint))" />
      <rect x="38" y="40" width="70" height="10" rx="5" fill="oklch(var(--card))" />
      <rect x="38" y="58" width="50" height="8" rx="4" fill="oklch(var(--card))" />
      <rect x="38" y="80" width="40" height="24" rx="8" fill="oklch(var(--card))" />
      <rect x="84" y="80" width="40" height="24" rx="8" fill="oklch(var(--card))" />
      <circle cx="146" cy="60" r="18" {...S} strokeWidth={4} fill="oklch(var(--card))" />
      <path d="M159 73 L172 86" {...S} fill="none" strokeWidth={6} />
    </svg>
  );
}

export function VisitIllo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 140" className={className} aria-hidden>
      <rect x="20" y="20" width="160" height="100" rx="18" fill="oklch(var(--blush))" />
      <path d="M60 100 V66 L100 40 L140 66 V100 Z" {...S} fill="oklch(var(--card))" />
      <rect x="90" y="74" width="20" height="26" rx="3" {...S} fill="oklch(var(--mint))" />
      <rect x="66" y="70" width="14" height="12" rx="2" {...S} fill="none" />
      <rect x="120" y="70" width="14" height="12" rx="2" {...S} fill="none" />
      <circle cx="152" cy="44" r="10" fill="oklch(var(--primary))" />
      <path d="M147 44 l4 4 l6 -8" stroke="oklch(var(--primary-foreground))" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function KeyIllo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 140" className={className} aria-hidden>
      <rect x="20" y="20" width="160" height="100" rx="18" fill="oklch(var(--cream))" />
      <circle cx="76" cy="70" r="22" {...S} fill="oklch(var(--card))" strokeWidth={4} />
      <circle cx="76" cy="70" r="7" {...S} fill="none" strokeWidth={4} />
      <path d="M98 70 H150 M134 70 V84 M146 70 V80" {...S} fill="none" strokeWidth={5} />
    </svg>
  );
}

export function ListIllo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 140" className={className} aria-hidden>
      <rect x="20" y="20" width="160" height="100" rx="18" fill="oklch(var(--mint))" />
      <rect x="36" y="36" width="56" height="68" rx="10" fill="oklch(var(--card))" />
      <rect x="44" y="44" width="40" height="28" rx="6" fill="oklch(var(--blush))" />
      <rect x="44" y="80" width="30" height="6" rx="3" fill="oklch(var(--primary))" opacity=".6" />
      <rect x="44" y="92" width="20" height="5" rx="2.5" fill="oklch(var(--border))" />
      <rect x="104" y="40" width="60" height="10" rx="5" fill="oklch(var(--card))" />
      <rect x="104" y="58" width="44" height="10" rx="5" fill="oklch(var(--card))" />
      <rect x="104" y="80" width="52" height="20" rx="10" fill="oklch(var(--primary))" />
    </svg>
  );
}

export function LeadsIllo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 140" className={className} aria-hidden>
      <rect x="20" y="20" width="160" height="100" rx="18" fill="oklch(var(--blush))" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={34 + i * 36} y="40" width="28" height={60 - i * 12} rx="6" fill="oklch(var(--card))" />
          <circle cx={48 + i * 36} cy="52" r="6" fill={i === 3 ? "oklch(var(--primary))" : "oklch(var(--mint))"} />
        </g>
      ))}
      <path d="M48 110 C 90 96, 120 104, 156 88" {...S} fill="none" strokeDasharray="4 5" />
    </svg>
  );
}

export function ManageIllo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 140" className={className} aria-hidden>
      <rect x="20" y="20" width="160" height="100" rx="18" fill="oklch(var(--cream))" />
      <rect x="34" y="34" width="132" height="72" rx="12" fill="oklch(var(--card))" />
      <path d="M46 92 L70 74 L88 82 L112 58 L132 66 L154 46" {...S} fill="none" strokeWidth={3} />
      <circle cx="154" cy="46" r="5" fill="oklch(var(--primary))" />
      <rect x="46" y="44" width="34" height="8" rx="4" fill="oklch(var(--mint))" />
    </svg>
  );
}

/** Stylised city map with property pins. */
export function MapIllo({ pins, active, className }: { pins: { id: string; x: number; y: number; label: string }[]; active?: string | undefined; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label="Map of listings">
      <rect width="100" height="100" fill="oklch(var(--mint))" />
      <path d="M0 30 C 30 25, 50 40, 100 32" stroke="oklch(var(--card))" strokeWidth="3" fill="none" />
      <path d="M20 0 C 25 40, 35 60, 30 100" stroke="oklch(var(--card))" strokeWidth="2.5" fill="none" />
      <path d="M0 70 C 40 66, 60 80, 100 72" stroke="oklch(var(--card))" strokeWidth="2" fill="none" />
      <path d="M65 0 C 60 30, 72 70, 68 100" stroke="oklch(var(--card))" strokeWidth="2" fill="none" />
      <ellipse cx="82" cy="55" rx="10" ry="7" fill="oklch(var(--blush))" />
      <rect x="40" y="42" width="14" height="10" rx="2" fill="oklch(var(--cream))" />
      {pins.map((p) => (
        <g key={p.id} transform={`translate(${p.x} ${p.y})`}>
          <rect x="-9" y="-9" width="18" height="6" rx="3" fill={p.id === active ? "oklch(var(--primary))" : "oklch(var(--card))"} />
          <text y="-4.6" textAnchor="middle" fontSize="3" fontWeight="600" fill={p.id === active ? "oklch(var(--primary-foreground))" : "oklch(var(--foreground))"}>{p.label}</text>
          <circle r="1.6" fill="oklch(var(--primary))" />
        </g>
      ))}
    </svg>
  );
}
