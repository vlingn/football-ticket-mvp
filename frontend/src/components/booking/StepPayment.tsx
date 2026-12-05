import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { copyText, formatVND } from '../../lib/format'
import type { Order } from '../../types'
import PaymentCountdown from './PaymentCountdown'

function CopyButton({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        if (await copyText(value)) {
          setDone(true)
          setTimeout(() => setDone(false), 1500)
        }
      }}
      className={`inline-flex shrink-0 items-center gap-1 border px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors duration-200 ${
        done
          ? 'border-turf bg-turf text-white'
          : 'border-zinc-900/30 hover:bg-obsidian hover:text-white'
      }`}
      aria-label={`Sao chép ${label}`}
    >
      {done ? <Check size={13} /> : <Copy size={13} />}
      {done ? 'Đã chép' : 'Chép'}
    </button>
  )
}

function Corner({ pos }: { pos: string }) {
  return <span className={`absolute h-5 w-5 border-obsidian ${pos}`} />
}

export default function StepPayment({ order, onExpire }: { order: Order; onExpire: () => void }) {
  return (
    <div className="space-y-4">
      <PaymentCountdown remainingSeconds={order.remaining_seconds} onExpire={onExpire} />
      <div className="border border-zinc-900/20 bg-white p-5">
        <div className="relative mx-auto w-fit p-4">
          <Corner pos="left-0 top-0 border-l-4 border-t-4" />
          <Corner pos="right-0 top-0 border-r-4 border-t-4" />
          <Corner pos="bottom-0 left-0 border-b-4 border-l-4" />
          <Corner pos="bottom-0 right-0 border-b-4 border-r-4" />
          <img src={order.qr_url} alt={`Mã QR thanh toán ${order.order_code}`} className="h-56 w-56 object-contain" />
        </div>
        <div className="mt-3 text-center font-mono text-[10px] uppercase tracking-widest text-zinc-500">
          Quét bằng ứng dụng ngân hàng
        </div>
      </div>

      <div className="border border-zinc-900/20 bg-white text-sm">
        <div className="flex items-center justify-between gap-2 p-4">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-500">Nội dung chuyển khoản</div>
            <div className="font-mono text-2xl font-bold tracking-wider">{order.order_code}</div>
          </div>
          <CopyButton value={order.order_code} label="mã đơn" />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-dashed border-zinc-900/30 p-4">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-500">Số tiền cần chuyển</div>
            <div className="font-mono text-2xl font-bold tabular-nums text-turf">{formatVND(order.total_amount)}</div>
          </div>
          <CopyButton value={String(order.total_amount)} label="số tiền" />
        </div>
      </div>

      <p className="text-center text-xs text-zinc-500">
        Giữ nguyên nội dung và số tiền chuyển khoản để hệ thống tự động xác nhận.
      </p>

      <div className="flex items-center justify-center gap-2.5 bg-obsidian py-3 font-mono text-xs font-bold uppercase tracking-wider text-lime">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-lime" />
        </span>
        Đang chờ hệ thống tự động xác nhận thanh toán...
      </div>
    </div>
  )
}
