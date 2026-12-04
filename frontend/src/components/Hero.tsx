interface Props {
  count: number
  loading: boolean
}

export default function Hero({ count, loading }: Props) {
  return (
    <section className="border-b border-zinc-900/15">
      <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-4 pb-5 pt-10">
        <div>
          <div className="font-mono text-[11px] font-bold uppercase tracking-[0.25em] text-turf">
            — Lịch thi đấu · Mùa giải 2026
          </div>
          <h1 className="mt-2 font-display text-5xl font-bold uppercase leading-[0.95] tracking-tight sm:text-7xl">
            Ngày hội
            <br />
            <span className="text-turf">bóng đá</span> đang chờ
          </h1>
        </div>
        <div className="border border-zinc-900/15 bg-white/60 px-4 py-3 text-right">
          <div className="font-mono text-3xl font-bold tabular-nums">{loading ? '--' : String(count).padStart(2, '0')}</div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">Trận đang mở bán</div>
        </div>
      </div>
    </section>
  )
}
