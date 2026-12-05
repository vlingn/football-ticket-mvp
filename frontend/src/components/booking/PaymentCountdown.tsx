import { useEffect, useRef, useState } from 'react'
import { Clock } from 'lucide-react'

interface Props {
  /** Số giây còn lại theo giờ server tại thời điểm nhận phản hồi */
  remainingSeconds: number
  onExpire: () => void
}

function format(total: number): string {
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function PaymentCountdown({ remainingSeconds, onExpire }: Props) {
  // Mốc kết thúc tính một lần từ số giây server trả về (không phụ thuộc đồng hồ máy khách)
  const [deadline] = useState(() => Date.now() + remainingSeconds * 1000)
  const [now, setNow] = useState(() => Date.now())
  const fired = useRef(false)

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [])

  const secs = Math.max(0, Math.ceil((deadline - now) / 1000))

  useEffect(() => {
    if (secs === 0 && !fired.current) {
      fired.current = true
      onExpire()
    }
  }, [secs, onExpire])

  const warn = secs < 60

  return (
    <div
      className={`flex items-center justify-between border px-4 py-3 ${
        warn ? 'border-rose-500 bg-rose-50 text-rose-600' : 'border-zinc-900/20 bg-white text-obsidian'
      }`}
      role="timer"
      aria-live="off"
    >
      <span className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider">
        <Clock size={15} className={warn ? 'animate-pulse' : ''} />
        Thời gian giữ chỗ còn lại
      </span>
      <span className="font-mono text-3xl font-bold tabular-nums">{format(secs)}</span>
    </div>
  )
}
