interface Bar {
  x: number
  w: number
}

/** Sinh thanh barcode xác định từ mã đơn (hàm thuần, ngoài component). */
function makeBars(code: string): Bar[] {
  let seed = 0
  for (const ch of code) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }

  const bars: Bar[] = []
  let x = 0
  while (x < 200) {
    const w = 1 + Math.floor(rand() * 3)
    if (rand() > 0.35) bars.push({ x, w })
    x += w + 1 + Math.floor(rand() * 2)
  }
  return bars
}

interface Props {
  code: string
  className?: string
}

export default function Barcode({ code, className }: Props) {
  const bars = makeBars(code)
  return (
    <svg viewBox="0 0 200 48" preserveAspectRatio="none" className={className} aria-hidden>
      {bars.map((b, i) => (
        <rect key={i} x={b.x} y="0" width={b.w} height="48" fill="currentColor" />
      ))}
    </svg>
  )
}
