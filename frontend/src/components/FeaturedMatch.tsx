import { useState } from 'react'
import { MapPin } from 'lucide-react'
import { formatMatchTime } from '../lib/format'
import type { Match } from '../types'
import Countdown from './Countdown'
import { TIER_VIEW } from '../lib/tiers'
import StadiumMap from './StadiumMap'
import TicketTierOption from './TicketTierOption'

interface Props {
  match: Match
  onBook: (match: Match, tierId: number) => void
}

export default function FeaturedMatch({ match, onBook }: Props) {
  const [hover, setHover] = useState<string | null>(null)
  const { date, time } = formatMatchTime(match.match_time)
  const reference = Math.max(...match.ticket_tiers.map((t) => t.available_quantity), 1)

  return (
    <article className="animate-fade-up relative overflow-hidden bg-obsidian text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, #fff 0, #fff 1px, transparent 1px, transparent 64px)',
        }}
      />
      <div className="pointer-events-none absolute -left-10 -top-6 select-none font-display text-[12rem] font-bold leading-none text-white/[0.03]">
        01
      </div>

      <div className="relative grid gap-0 lg:grid-cols-[1.25fr_1fr]">
        {/* Cột trái */}
        <div className="p-6 sm:p-8">
          <span className="inline-block bg-lime px-2 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-obsidian">
            ★ Trận cầu tâm điểm
          </span>

          <h2 className="mt-5 font-display text-5xl font-bold uppercase leading-[0.95] tracking-tight sm:text-6xl">
            {match.home_team}
            <span className="my-1 block font-mono text-base font-bold tracking-[0.4em] text-lime">VS</span>
            {match.away_team}
          </h2>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-zinc-300">
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={15} className="text-lime" /> {match.stadium}
            </span>
            <span className="font-mono font-bold capitalize tabular-nums">
              {date} · <span className="text-lime">{time}</span>
            </span>
          </div>

          <div className="mt-6">
            <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-500">
              Bóng lăn sau
            </div>
            <Countdown to={match.match_time} />
          </div>

          <div className="mt-7 max-w-sm">
            <StadiumMap mini activeTier={hover} className="w-full border border-white/10" />
            <div className="mt-2 min-h-5 font-mono text-[11px] text-zinc-400">
              {hover ? TIER_VIEW[hover] : 'Rê chuột vào hạng vé để xem vị trí khán đài'}
            </div>
          </div>
        </div>

        {/* Cột phải: cuống vé */}
        <div className="border-t border-white/10 bg-white/[0.03] p-6 sm:p-8 lg:border-l lg:border-t-0">
          <div className="mb-4 font-mono text-[11px] font-bold uppercase tracking-widest text-zinc-400">
            Chọn hạng vé
          </div>
          <div className="space-y-4">
            {match.ticket_tiers.map((tier) => (
              <TicketTierOption
                key={tier.id}
                tier={tier}
                reference={reference}
                surface="dark"
                onHover={setHover}
                onBook={() => onBook(match, tier.id)}
              />
            ))}
          </div>
        </div>
      </div>
    </article>
  )
}
