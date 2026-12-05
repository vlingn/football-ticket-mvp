import { useCallback, useEffect, useRef, useState } from 'react'
import { AlertCircle } from 'lucide-react'
import BookingModal from './components/BookingModal'
import ChatWidget from './components/ChatWidget'
import FeaturedMatch from './components/FeaturedMatch'
import Header from './components/Header'
import Hero from './components/Hero'
import MatchCard from './components/MatchCard'
import MatchSkeleton from './components/MatchSkeleton'
import { useMatches } from './hooks/useMatches'
import { api } from './lib/api'
import { clearActiveOrder, loadActiveOrder } from './lib/activeOrder'
import type { Match, Order } from './types'

interface Selection {
  match: Match
  tierId: number
  order?: Order
}

export default function App() {
  const { matches, loading, refreshing, error, refresh } = useMatches()
  const [selection, setSelection] = useState<Selection | null>(null)
  const restored = useRef(false)

  // F5: khôi phục đơn đang chờ thanh toán, đồng hồ đếm tiếp theo giờ server
  useEffect(() => {
    if (restored.current || loading) return
    restored.current = true
    const stored = loadActiveOrder()
    if (!stored) return
    const match = matches.find((m) => m.id === stored.match.id)
    if (!match) {
      clearActiveOrder()
      return
    }
    api
      .get<{ data: Pick<Order, 'status' | 'expires_at' | 'remaining_seconds'> }>(
        `/orders/${stored.order_code}/status`,
      )
      .then((res) => {
        const s = res.data.data
        if (s.status === 'pending' && s.remaining_seconds > 0) {
          setSelection({
            match,
            tierId: stored.ticket_tier.id,
            order: { ...stored, ...s },
          })
        } else if (s.status === 'paid') {
          clearActiveOrder()
          setSelection({ match, tierId: stored.ticket_tier.id, order: { ...stored, ...s } })
        } else {
          clearActiveOrder()
        }
      })
      .catch(() => {
        /* lỗi mạng: giữ nguyên, thử lại ở lần tải sau */
      })
  }, [loading, matches])

  const handlePaid = useCallback(() => {
    void refresh() // cập nhật số vé còn trống ở nền
  }, [refresh])

  const closeModal = useCallback(() => setSelection(null), [])
  const book = (match: Match, tierId: number) => setSelection({ match, tierId })

  const [featured, ...rest] = matches

  return (
    <div className="min-h-screen">
      <Header refreshing={refreshing} onRefresh={() => void refresh()} />
      <Hero count={matches.length} loading={loading} />

      <main className="mx-auto max-w-6xl px-4 py-8">
        {error && (
          <div className="mb-6 flex items-center gap-2 border border-rose-300 bg-rose-50 p-4 text-sm text-rose-600">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-8">
            <MatchSkeleton featured />
            <div className="grid gap-5 md:grid-cols-2">
              <MatchSkeleton />
              <MatchSkeleton />
            </div>
          </div>
        ) : !featured ? (
          !error && (
            <div className="border border-dashed border-zinc-400 p-10 text-center text-zinc-500">
              Hiện chưa có trận đấu nào đang mở bán.
            </div>
          )
        ) : (
          <>
            <FeaturedMatch match={featured} onBook={book} />

            {rest.length > 0 && (
              <section className="mt-12">
                <div className="mb-5 flex items-end justify-between border-b border-zinc-900/15 pb-3">
                  <h2 className="font-display text-3xl font-bold uppercase tracking-tight">Các trận tiếp theo</h2>
                  <span className="font-mono text-xs font-bold tabular-nums text-zinc-500">
                    {String(rest.length).padStart(2, '0')} TRẬN
                  </span>
                </div>
                <div className="grid gap-5 md:grid-cols-2">
                  {rest.map((m, i) => (
                    <MatchCard key={m.id} match={m} index={i} onBook={book} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <footer className="mt-10 border-t border-zinc-900/15 py-8 text-center font-mono text-[11px] uppercase tracking-widest text-zinc-500">
        © 2026 V.League Tickets · MVP bán vé bóng đá
      </footer>

      {selection && (
        <BookingModal
          match={selection.match}
          initialTierId={selection.tierId}
          initialOrder={selection.order}
          onClose={closeModal}
          onPaid={handlePaid}
        />
      )}
      <ChatWidget />
    </div>
  )
}
