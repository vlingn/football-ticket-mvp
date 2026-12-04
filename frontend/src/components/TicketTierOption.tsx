import { Crown, Star } from 'lucide-react'
import { formatVND } from '../lib/format'
import type { TicketTier } from '../types'

interface Props {
  tier: TicketTier
  /** Sức chứa tham chiếu (hạng vé nhiều nhất của trận) để tính thanh tiến độ */
  reference: number
  onBook: () => void
  /** 'dark' dùng trên poster nền obsidian */
  surface?: 'light' | 'dark'
  onHover?: (name: string | null) => void
}

export default function TicketTierOption({ tier, reference, onBook, surface = 'light', onHover }: Props) {
  const soldOut = tier.available_quantity === 0
  const low = !soldOut && tier.available_quantity <= 10
  const vip = tier.name === 'VIP'
  const dark = surface === 'dark'
  const pct = Math.max(4, Math.min(100, Math.round((tier.available_quantity / Math.max(reference, 1)) * 100)))

  const box = soldOut
    ? dark
      ? 'border-white/10 bg-white/5 text-zinc-500'
      : 'border-zinc-900/10 bg-zinc-200/60 text-zinc-400'
    : vip
      ? dark
        ? 'border-gold-bright bg-gold-bright/10 text-white'
        : 'border-gold bg-gold-soft text-obsidian'
      : dark
        ? 'border-white/20 bg-white/5 text-white hover:border-lime'
        : 'border-zinc-900/15 bg-white text-obsidian hover:border-obsidian'

  const notch = dark ? 'bg-obsidian' : 'bg-chalk'
  const barColor = soldOut ? 'bg-zinc-400' : low ? 'bg-rose-500' : vip ? 'bg-gold' : 'bg-turf'
  const goldText = dark ? 'text-gold-bright' : 'text-gold'

  return (
    <button
      type="button"
      onClick={onBook}
      disabled={soldOut}
      onMouseEnter={() => onHover?.(tier.name)}
      onMouseLeave={() => onHover?.(null)}
      onFocus={() => onHover?.(tier.name)}
      onBlur={() => onHover?.(null)}
      className={`group relative flex w-full items-stretch border text-left transition-all duration-200 ${box} ${
        soldOut ? 'cursor-not-allowed' : 'hover:-translate-y-0.5'
      }`}
    >
      {/* khuyết tròn hai bên hông */}
      <span className={`absolute -left-2 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border ${notch} ${vip && !soldOut ? (dark ? 'border-gold-bright' : 'border-gold') : dark ? 'border-white/20' : 'border-zinc-900/15'}`} />
      <span className={`absolute -right-2 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border ${notch} ${vip && !soldOut ? (dark ? 'border-gold-bright' : 'border-gold') : dark ? 'border-white/20' : 'border-zinc-900/15'}`} />

      <div className="min-w-0 flex-1 px-5 py-3">
        <div className="flex items-center gap-1.5">
          {vip && <Crown size={14} className={soldOut ? '' : goldText} />}
          {!vip && tier.name.endsWith('A') && <Star size={12} className="opacity-60" />}
          <span className={`font-display text-lg font-bold uppercase tracking-tight ${vip && !soldOut ? goldText : ''}`}>
            {tier.name}
          </span>
          {vip && !soldOut && (
            <span className="ml-1 bg-gold px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-white">
              Premium
            </span>
          )}
        </div>

        <div className="mt-2 h-1 w-full overflow-hidden bg-current/10">
          <div className={`h-full ${barColor} transition-all duration-500`} style={{ width: soldOut ? 0 : `${pct}%` }} />
        </div>
        <div className={`mt-1 font-mono text-[11px] font-bold tabular-nums ${low ? 'text-rose-500' : 'opacity-60'}`}>
          {soldOut ? 'HẾT VÉ' : low ? `CHỈ CÒN ${tier.available_quantity} VÉ` : `CÒN ${tier.available_quantity} VÉ`}
        </div>
      </div>

      <div className={`flex flex-col items-end justify-center border-l border-dashed px-5 py-3 ${dark ? 'border-white/25' : 'border-zinc-900/25'}`}>
        <div className="font-mono text-base font-bold tabular-nums">{formatVND(tier.price)}</div>
        <div
          className={`mt-1 font-mono text-[10px] font-bold uppercase tracking-wider ${
            soldOut ? '' : dark ? 'text-lime' : 'text-turf'
          } transition-transform duration-200 group-hover:translate-x-0.5`}
        >
          {soldOut ? 'Hết vé' : 'Đặt vé →'}
        </div>
      </div>
    </button>
  )
}
