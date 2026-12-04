import { RefreshCw } from 'lucide-react'

interface Props {
  refreshing: boolean
  onRefresh: () => void
}

const TICKER = 'MỞ BÁN TRỰC TUYẾN  •  XÁC NHẬN QR TỨC THÌ  •  VÉ ĐIỆN TỬ GỬI QUA EMAIL  •  '

export default function Header({ refreshing, onRefresh }: Props) {
  return (
    <header className="sticky top-0 z-30 bg-obsidian text-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-3">
          <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden>
            <circle cx="16" cy="16" r="14" fill="none" stroke="#C8F526" strokeWidth="2" />
            <path d="M16 6l5 3.6-1.9 5.9h-6.2L11 9.6 16 6zM8 14l3 1.5 1 5L9 23 5.5 19zM24 14l2.5 5L23 23l-3-2.5 1-5zM13 24h6l-1 3h-4z" fill="#C8F526" opacity=".9" />
          </svg>
          <div className="leading-none">
            <div className="font-display text-xl font-bold uppercase tracking-tight">
              V.League <span className="text-lime">Tickets</span>
            </div>
            <div className="mt-0.5 font-mono text-[10px] uppercase tracking-widest text-zinc-400">Matchday 2026</div>
          </div>
        </div>

        <div className="hidden min-w-0 flex-1 items-center gap-3 overflow-hidden md:flex">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-lime shadow-[0_0_8px_#C8F526]" />
          </span>
          <div className="relative min-w-0 flex-1 overflow-hidden">
            <div className="flex w-max animate-marquee whitespace-pre font-mono text-[11px] font-bold uppercase tracking-widest text-zinc-300">
              <span>{TICKER}</span>
              <span aria-hidden>{TICKER}</span>
            </div>
          </div>
        </div>

        <button
          onClick={onRefresh}
          disabled={refreshing}
          className="inline-flex shrink-0 items-center gap-2 border border-white/20 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-zinc-200 transition-colors duration-200 hover:border-lime hover:text-lime disabled:opacity-60"
        >
          <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
          Làm mới
        </button>
      </div>
      <div className="h-0.5 bg-gradient-to-r from-turf via-lime to-turf" />
    </header>
  )
}
