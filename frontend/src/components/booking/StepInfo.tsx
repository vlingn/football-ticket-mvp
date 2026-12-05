import { useState } from 'react'
import type { FormEvent } from 'react'
import { AlertCircle, Crown, Loader2, Minus, Plus } from 'lucide-react'
import { formatVND } from '../../lib/format'
import type { Match, Order } from '../../types'
import { TIER_VIEW } from '../../lib/tiers'
import StadiumMap from '../StadiumMap'

interface Props {
  match: Match
  initialTierId: number
  defaultName?: string
  defaultEmail?: string
  createOrder: (p: {
    ticket_tier_id: number
    customer_name: string
    customer_email: string
    quantity: number
  }) => Promise<{ order?: Order; error?: string }>
  onCreated: (o: Order) => void
}

export default function StepInfo({ match, initialTierId, defaultName = '', defaultEmail = '', createOrder, onCreated }: Props) {
  const [tierId, setTierId] = useState(initialTierId)
  const [hover, setHover] = useState<string | null>(null)
  const [name, setName] = useState(defaultName)
  const [email, setEmail] = useState(defaultEmail)
  const [qty, setQty] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const tier = match.ticket_tiers.find((t) => t.id === tierId) ?? match.ticket_tiers[0]
  const maxQty = Math.max(1, Math.min(10, tier.available_quantity))
  const safeQty = Math.min(qty, maxQty)
  const total = tier.price * safeQty
  const shown = hover ?? tier.name

  const selectTier = (id: number) => {
    setTierId(id)
    setQty(1)
    setError(null)
  }

  const selectByName = (n: string) => {
    const t = match.ticket_tiers.find((x) => x.name === n)
    if (t && t.available_quantity > 0) selectTier(t.id)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setSubmitting(true)
    setError(null)
    const res = await createOrder({
      ticket_tier_id: tier.id,
      customer_name: name.trim(),
      customer_email: email.trim(),
      quantity: safeQty,
    })
    setSubmitting(false)
    if (res.order) onCreated(res.order)
    else setError(res.error ?? 'Không thể tạo đơn hàng.')
  }

  const inputCls =
    'w-full border border-zinc-900/20 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-turf focus:ring-2 focus:ring-turf/20'
  const label = 'mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-zinc-600'

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <div className={label}>Vị trí khán đài</div>
        <StadiumMap
          activeTier={shown}
          onHover={setHover}
          onSelect={selectByName}
          className="w-full border border-zinc-900/20"
        />
        <div className="mt-2 flex min-h-5 items-center gap-1.5 font-mono text-[11px] font-bold text-zinc-700">
          <span className={`inline-block h-2 w-2 ${shown === 'VIP' ? 'bg-gold-bright' : 'bg-turf'}`} />
          <span className="uppercase">{shown}</span>
          <span className="font-medium text-zinc-500">· {TIER_VIEW[shown]}</span>
        </div>
      </div>

      <div>
        <div className={label}>Hạng vé</div>
        <div className="grid grid-cols-3 gap-2">
          {match.ticket_tiers.map((t) => {
            const out = t.available_quantity === 0
            const selected = t.id === tier.id
            const vip = t.name === 'VIP'
            return (
              <button
                key={t.id}
                type="button"
                disabled={out}
                onClick={() => selectTier(t.id)}
                onMouseEnter={() => setHover(t.name)}
                onMouseLeave={() => setHover(null)}
                className={`border p-2.5 text-left transition-all duration-200 ${
                  out
                    ? 'cursor-not-allowed border-zinc-900/10 bg-zinc-200/60 text-zinc-400'
                    : selected
                      ? vip
                        ? 'border-gold bg-gold-soft ring-2 ring-gold/30'
                        : 'border-obsidian bg-obsidian text-white'
                      : 'border-zinc-900/20 bg-white hover:border-obsidian'
                }`}
              >
                <div className="flex items-center gap-1 font-display text-base font-bold uppercase leading-none">
                  {vip && <Crown size={12} className="text-gold" />}
                  {t.name}
                </div>
                <div className="mt-1.5 font-mono text-[11px] font-bold tabular-nums">
                  {out ? 'HẾT VÉ' : formatVND(t.price)}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      <div className="space-y-3">
        <label className="block">
          <span className={label}>Họ và tên</span>
          <input
            className={inputCls}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nguyễn Văn A"
            required
            maxLength={255}
          />
        </label>
        <label className="block">
          <span className={label}>Email nhận vé</span>
          <input
            type="email"
            className={inputCls}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ban@example.com"
            required
            maxLength={255}
          />
        </label>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <div className={label + ' mb-0'}>Số lượng</div>
          <div className="text-xs text-zinc-500">Tối đa {maxQty} vé / đơn</div>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setQty(Math.max(1, safeQty - 1))}
            disabled={safeQty <= 1}
            className="flex h-9 w-9 items-center justify-center border border-zinc-900/30 bg-white transition hover:bg-obsidian hover:text-white disabled:opacity-40"
            aria-label="Giảm"
          >
            <Minus size={16} />
          </button>
          <span className="w-8 text-center font-mono text-xl font-bold tabular-nums">{safeQty}</span>
          <button
            type="button"
            onClick={() => setQty(Math.min(maxQty, safeQty + 1))}
            disabled={safeQty >= maxQty}
            className="flex h-9 w-9 items-center justify-center border border-zinc-900/30 bg-white transition hover:bg-obsidian hover:text-white disabled:opacity-40"
            aria-label="Tăng"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>

      <div className="border border-zinc-900/20 bg-white p-4 text-sm">
        <div className="flex justify-between text-zinc-600">
          <span>Đơn giá ({tier.name})</span>
          <span className="font-mono tabular-nums">{formatVND(tier.price)}</span>
        </div>
        <div className="mt-1 flex justify-between text-zinc-600">
          <span>Số lượng</span>
          <span className="font-mono tabular-nums">× {safeQty}</span>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-dashed border-zinc-900/30 pt-3">
          <span className="font-mono text-xs font-bold uppercase tracking-wider">Tạm tính</span>
          <span className="font-mono text-2xl font-bold tabular-nums text-turf">{formatVND(total)}</span>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 border border-rose-300 bg-rose-50 p-3 text-sm text-rose-600">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting || tier.available_quantity === 0}
        className="flex w-full items-center justify-center gap-2 bg-turf py-3.5 font-display text-lg font-bold uppercase tracking-wide text-white transition-all duration-200 hover:bg-obsidian hover:text-lime disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting && <Loader2 size={18} className="animate-spin" />}
        {submitting ? 'Đang tạo đơn...' : 'Xác nhận & Thanh toán'}
      </button>
    </form>
  )
}
