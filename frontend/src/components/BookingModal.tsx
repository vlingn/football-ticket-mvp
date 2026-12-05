import { useCallback, useEffect, useState } from 'react'
import { Check, X } from 'lucide-react'
import { api, getErrorMessage } from '../lib/api'
import { clearActiveOrder, saveActiveOrder } from '../lib/activeOrder'
import type { Match, Order } from '../types'
import StepExpired from './booking/StepExpired'
import StepInfo from './booking/StepInfo'
import StepPayment from './booking/StepPayment'
import StepTicket from './booking/StepTicket'

interface Props {
  match: Match
  initialTierId: number
  /** Đơn đang chờ thanh toán được khôi phục sau khi F5 */
  initialOrder?: Order
  onClose: () => void
  onPaid: () => void
}

const STEPS = ['Chọn vé & Thông tin', 'Quét QR Thanh toán', 'Nhận vé điện tử']

export default function BookingModal({ match, initialTierId, initialOrder, onClose, onPaid }: Props) {
  const [step, setStep] = useState<1 | 2 | 3>(initialOrder ? (initialOrder.status === 'paid' ? 3 : 2) : 1)
  const [order, setOrder] = useState<Order | null>(initialOrder ?? null)
  const [expired, setExpired] = useState(false)
  const orderCode = order?.order_code

  const handleExpire = useCallback(() => {
    setExpired(true)
    clearActiveOrder()
  }, [])

  const handleClose = useCallback(() => {
    clearActiveOrder()
    onClose()
  }, [onClose])

  const restart = () => {
    clearActiveOrder()
    setExpired(false)
    setStep(1) // giữ lại order cũ chỉ để điền sẵn họ tên/email
  }

  // Polling trạng thái đơn mỗi 1500ms khi ở Bước 2
  useEffect(() => {
    if (step !== 2 || !orderCode || expired) return
    let stopped = false
    let inFlight = false

    const timer = setInterval(async () => {
      if (inFlight || stopped) return
      inFlight = true
      try {
        const res = await api.get<{ data: { status: Order['status'] } }>(
          `/orders/${orderCode}/status`,
        )
        const status = res.data.data.status
        if (!stopped && status === 'paid') {
          stopped = true
          clearInterval(timer)
          clearActiveOrder()
          setStep(3)
          onPaid()
        } else if (!stopped && (status === 'expired' || status === 'cancelled')) {
          stopped = true
          clearInterval(timer)
          handleExpire()
        }
      } catch {
        /* lỗi mạng tạm thời: thử lại ở nhịp sau */
      } finally {
        inFlight = false
      }
    }, 1500)

    return () => {
      stopped = true
      clearInterval(timer)
    }
  }, [step, orderCode, expired, onPaid, handleExpire])

  // Khóa cuộn trang nền + đóng bằng phím Esc
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && handleClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [handleClose])

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-obsidian/80 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="flex max-h-[95vh] w-full max-w-xl flex-col overflow-hidden border border-zinc-900/20 bg-chalk">
        <div className="bg-obsidian px-5 pb-4 pt-4 text-white">
          <div className="flex items-start justify-between">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-lime">Đặt vé</div>
              <div className="font-display text-2xl font-bold uppercase leading-tight tracking-tight">
                {match.home_team} <span className="text-zinc-500">vs</span> {match.away_team}
              </div>
            </div>
            <button
              onClick={handleClose}
              aria-label="Đóng"
              className="p-1.5 text-zinc-400 transition-colors hover:text-lime"
            >
              <X size={20} />
            </button>
          </div>

          <ol className="mt-4 flex items-center">
            {STEPS.map((label, i) => {
              const n = i + 1
              const done = step > n || step === 3
              const active = step === n
              return (
                <li key={label} className="flex flex-1 items-center last:flex-none">
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center font-mono text-xs font-bold ${
                        done
                          ? 'bg-lime text-obsidian'
                          : active
                            ? 'border border-lime text-lime'
                            : 'border border-white/20 text-zinc-500'
                      }`}
                    >
                      {done ? <Check size={14} /> : n}
                    </span>
                    <span
                      className={`hidden font-mono text-[11px] font-bold uppercase tracking-wide sm:inline ${
                        active || done ? 'text-white' : 'text-zinc-500'
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                  {n < 3 && <span className={`mx-2 h-px flex-1 ${step > n ? 'bg-lime' : 'bg-white/20'}`} />}
                </li>
              )
            })}
          </ol>
          <div className="mt-2 font-mono text-[11px] font-bold uppercase text-zinc-300 sm:hidden">
            Bước {step}: {STEPS[step - 1]}
          </div>
        </div>

        <div className="overflow-y-auto p-5">
          {step === 1 && (
            <StepInfo
              match={match}
              initialTierId={order?.ticket_tier.id ?? initialTierId}
              defaultName={order?.customer_name}
              defaultEmail={order?.customer_email}
              onCreated={(o) => {
                saveActiveOrder(o)
                setOrder(o)
                setExpired(false)
                setStep(2)
              }}
              createOrder={async (payload) => {
                try {
                  const res = await api.post<{ data: Order }>('/orders', payload)
                  return { order: res.data.data }
                } catch (e) {
                  return { error: getErrorMessage(e) }
                }
              }}
            />
          )}
          {step === 2 && order && !expired && <StepPayment order={order} onExpire={handleExpire} />}
          {step === 2 && order && expired && <StepExpired onRestart={restart} />}
          {step === 3 && order && <StepTicket order={order} onClose={handleClose} />}
        </div>
      </div>
    </div>
  )
}

