import { Mail } from 'lucide-react'
import { formatMatchTime, formatVND } from '../../lib/format'
import type { Order } from '../../types'
import Barcode from '../Barcode'

function Field({ label, children, className = '' }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <div className="font-mono text-[9px] font-bold uppercase tracking-widest text-zinc-500">{label}</div>
      <div className="mt-0.5">{children}</div>
    </div>
  )
}

export default function StepTicket({ order, onClose }: { order: Order; onClose: () => void }) {
  const { date, time } = formatMatchTime(order.match.match_time)
  const vip = order.ticket_tier.name === 'VIP'

  return (
    <div className="space-y-4">
      <div className="relative bg-white text-obsidian ring-1 ring-zinc-900/20">
        {/* Phần chính */}
        <div className="relative p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-turf">Vé điện tử · Boarding pass</div>
              <div className="mt-1 font-display text-3xl font-bold uppercase leading-[0.95] tracking-tight">
                {order.match.home_team}
                <span className="mx-1.5 font-mono text-sm text-zinc-400">VS</span>
                {order.match.away_team}
              </div>
            </div>

            {/* con dấu tròn */}
            <svg viewBox="0 0 100 100" className="h-20 w-20 shrink-0 -rotate-12 text-turf" aria-label="Đã xác nhận thanh toán">
              <defs>
                <path id="stampArc" d="M50 50 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0" />
              </defs>
              <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="3" />
              <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" strokeWidth="1" />
              <text fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="700" fill="currentColor" letterSpacing="1.2">
                <textPath href="#stampArc" startOffset="0">ĐÃ XÁC NHẬN THANH TOÁN • ĐÃ XÁC NHẬN •</textPath>
              </text>
              <path d="M36 51l10 10 19-21" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="square" />
            </svg>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
            <Field label="Sân vận động" className="col-span-2 sm:col-span-4">
              <span className="text-sm font-semibold">{order.match.stadium}</span>
            </Field>
            <Field label="Ngày">
              <span className="font-mono text-sm font-bold capitalize tabular-nums">{date}</span>
            </Field>
            <Field label="Giờ bóng lăn">
              <span className="font-mono text-xl font-bold tabular-nums">{time}</span>
            </Field>
            <Field label="Hạng vé">
              <span className={`font-display text-xl font-bold uppercase ${vip ? 'text-gold' : ''}`}>{order.ticket_tier.name}</span>
            </Field>
            <Field label="Số lượng">
              <span className="font-mono text-xl font-bold tabular-nums">{String(order.quantity).padStart(2, '0')}</span>
            </Field>
          </div>
        </div>

        {/* đường đục lỗ */}
        <div className="relative">
          <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-chalk ring-1 ring-zinc-900/20" />
          <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-chalk ring-1 ring-zinc-900/20" />
          <div className="mx-4 border-t-2 border-dashed border-zinc-900/40" />
        </div>

        {/* Cuống vé */}
        <div className="flex items-center gap-4 p-5">
          <div className="min-w-0 flex-1">
            <div className="font-mono text-[9px] font-bold uppercase tracking-widest text-zinc-500">Mã vé</div>
            <div className="font-mono text-4xl font-bold tracking-wider">{order.order_code}</div>
            <div className="mt-1 truncate text-xs text-zinc-600">
              {order.customer_name} · <span className="font-mono tabular-nums">{formatVND(order.total_amount)}</span>
            </div>
          </div>
          <Barcode code={order.order_code} className="h-16 w-32 shrink-0 text-obsidian" />
        </div>
      </div>

      <div className="flex items-start gap-2 border border-turf/40 bg-turf/10 p-3 text-sm text-obsidian">
        <Mail size={16} className="mt-0.5 shrink-0 text-turf" />
        <span>
          Vé điện tử đã được gửi tới <strong>{order.customer_email}</strong>. Nếu chưa thấy, hãy kiểm tra thư mục Spam.
        </span>
      </div>

      <button
        onClick={onClose}
        className="w-full bg-obsidian py-3.5 font-display text-lg font-bold uppercase tracking-wide text-lime transition-colors duration-200 hover:bg-turf hover:text-white"
      >
        Hoàn tất
      </button>
    </div>
  )
}
