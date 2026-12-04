import { CalendarDays, MapPin } from 'lucide-react'
import { formatMatchTime } from '../lib/format'
import type { Match } from '../types'
import TicketTierOption from './TicketTierOption'

interface Props {
  match: Match
  index: number
  onBook: (match: Match, tierId: number) => void
}

export default function MatchCard({ match, index, onBook }: Props) {
  const { date, time } = formatMatchTime(match.match_time)
  const reference = Math.max(...match.ticket_tiers.map((t) => t.available_quantity), 1)

  return (
    <article
      className="animate-fade-up border border-zinc-900/15 bg-white/70"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="flex items-center justify-between border-b border-zinc-900/15 bg-obsidian px-5 py-2 font-mono text-[11px] font-bold uppercase tracking-widest text-zinc-300">
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <CalendarDays size={13} className="text-lime" /> {date}
        </span>
        <span className="text-lime tabular-nums">{time}</span>
      </div>

      <div className="p-5">
        <h3 className="font-display text-3xl font-bold uppercase leading-none tracking-tight">
          {match.home_team}
          <span className="mx-2 font-mono text-sm font-bold text-turf">VS</span>
          {match.away_team}
        </h3>
        <div className="mt-2 flex items-center gap-1.5 text-sm text-zinc-600">
          <MapPin size={14} className="text-turf" /> {match.stadium}
        </div>

        <div className="mt-5 space-y-3">
          {match.ticket_tiers.map((tier) => (
            <TicketTierOption
              key={tier.id}
              tier={tier}
              reference={reference}
              onBook={() => onBook(match, tier.id)}
            />
          ))}
        </div>
      </div>
    </article>
  )
}
