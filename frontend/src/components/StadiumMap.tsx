interface Props {
  activeTier?: string | null
  mini?: boolean
  onHover?: (tier: string | null) => void
  onSelect?: (tier: string) => void
  className?: string
}

/** Sơ đồ sân: VIP (giữa khán đài chính, cạnh dưới), A (cạnh trên đối diện), B (hai đầu cầu môn). */
export default function StadiumMap({ activeTier, mini, onHover, onSelect, className }: Props) {
  const interactive = !!onSelect

  const zone = (tier: string, d: string, labelX: number, labelY: number, label: string) => {
    const active = activeTier === tier
    const vip = tier === 'VIP'
    const fill = active ? (vip ? '#FBBF24' : '#C8F526') : vip ? '#3a2f12' : '#1c2230'
    const stroke = active ? (vip ? '#FBBF24' : '#C8F526') : '#3b4358'
    return (
      <g
        key={tier}
        className={interactive ? 'cursor-pointer' : undefined}
        onMouseEnter={() => onHover?.(tier)}
        onMouseLeave={() => onHover?.(null)}
        onClick={() => onSelect?.(tier)}
      >
        <path d={d} fill={fill} stroke={stroke} strokeWidth="1.5" style={{ transition: 'fill .2s, stroke .2s' }} />
        <text
          x={labelX}
          y={labelY}
          textAnchor="middle"
          dominantBaseline="middle"
          fontFamily="JetBrains Mono, monospace"
          fontWeight="700"
          fontSize={mini ? 11 : 10}
          fill={active ? '#0B0E14' : '#8791a8'}
          style={{ pointerEvents: 'none' }}
        >
          {label}
        </text>
      </g>
    )
  }

  return (
    <svg viewBox="0 0 320 210" className={className} role="img" aria-label="Sơ đồ khán đài sân vận động">
      <rect width="320" height="210" rx="6" fill="#0f141d" />

      {/* Khán đài */}
      {zone('Khán đài A', 'M62 14 H258 L246 40 H74 Z', 160, 27, 'A')}
      {zone('Khán đài B', 'M10 50 L38 54 V156 L10 160 Z', 24, 105, 'B')}
      {zone('Khán đài B', 'M310 50 L282 54 V156 L310 160 Z', 296, 105, 'B')}
      {zone('VIP', 'M96 170 H224 L236 196 H84 Z', 160, 183, 'VIP')}
      {zone('Khán đài A', 'M62 170 H88 L76 196 H50 Z', 66, 183, '')}
      {zone('Khán đài A', 'M232 170 H258 L270 196 H244 Z', 254, 183, '')}

      {/* Mặt cỏ kẻ vạch */}
      <rect x="44" y="48" width="232" height="116" fill="#0b6b3a" />
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={i} x={44 + i * 29} y="48" width="14.5" height="116" fill="#0d7a43" />
      ))}
      <g fill="none" stroke="#e8f5ec" strokeWidth="1.2" opacity=".85">
        <rect x="52" y="54" width="216" height="104" />
        <line x1="160" y1="54" x2="160" y2="158" />
        <circle cx="160" cy="106" r="16" />
        <rect x="52" y="82" width="26" height="48" />
        <rect x="242" y="82" width="26" height="48" />
        <rect x="52" y="95" width="10" height="22" />
        <rect x="258" y="95" width="10" height="22" />
      </g>
      <circle cx="160" cy="106" r="1.8" fill="#e8f5ec" />
    </svg>
  )
}
