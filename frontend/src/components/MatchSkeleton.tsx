export default function MatchSkeleton({ featured }: { featured?: boolean }) {
  if (featured) {
    return (
      <div className="grid animate-pulse bg-obsidian lg:grid-cols-[1.25fr_1fr]">
        <div className="space-y-4 p-8">
          <div className="h-5 w-40 bg-white/10" />
          <div className="h-14 w-3/4 bg-white/10" />
          <div className="h-14 w-2/3 bg-white/10" />
          <div className="h-16 w-72 bg-white/10" />
          <div className="h-40 w-80 bg-white/10" />
        </div>
        <div className="space-y-4 border-l border-white/10 p-8">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-20 bg-white/10" />
          ))}
        </div>
      </div>
    )
  }
  return (
    <div className="animate-pulse border border-zinc-900/15 bg-white/70">
      <div className="h-8 bg-zinc-300" />
      <div className="space-y-3 p-5">
        <div className="h-8 w-3/4 bg-zinc-200" />
        <div className="h-3 w-1/3 bg-zinc-200" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-16 bg-zinc-100" />
        ))}
      </div>
    </div>
  )
}
