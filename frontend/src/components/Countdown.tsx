import { useEffect, useState } from 'react'

function parts(target: number) {
  const diff = Math.max(0, target - Date.now())
  const s = Math.floor(diff / 1000)
  return {
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
  }
}

export default function Countdown({ to }: { to: string }) {
  const target = new Date(to).getTime()
  const [t, setT] = useState(() => parts(target))

  useEffect(() => {
    const id = setInterval(() => setT(parts(target)), 1000)
    return () => clearInterval(id)
  }, [target])

  const cells: [string, number][] = [
    ['Ngày', t.d],
    ['Giờ', t.h],
    ['Phút', t.m],
    ['Giây', t.s],
  ]

  return (
    <div className="flex gap-2" aria-label="Đếm ngược tới giờ bóng lăn">
      {cells.map(([label, v]) => (
        <div key={label} className="min-w-14 border border-white/15 bg-white/5 px-2 py-2 text-center">
          <div className="font-mono text-2xl font-bold tabular-nums text-lime">{String(v).padStart(2, '0')}</div>
          <div className="font-mono text-[9px] uppercase tracking-widest text-zinc-400">{label}</div>
        </div>
      ))}
    </div>
  )
}
