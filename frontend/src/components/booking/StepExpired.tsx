import { Clock, RotateCcw } from 'lucide-react'

export default function StepExpired({ onRestart }: { onRestart: () => void }) {
  return (
    <div className="space-y-5 border border-rose-300 bg-white p-8 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center border-2 border-rose-500 text-rose-500">
        <Clock size={28} />
      </div>
      <div>
        <h3 className="font-display text-2xl font-bold uppercase tracking-tight">Hết hạn giữ chỗ</h3>
        <p className="mt-2 text-sm text-zinc-600">
          Phiếu đặt vé đã hết hạn giữ chỗ sau 5 phút. Vui lòng không chuyển khoản theo mã QR cũ.
        </p>
      </div>
      <button
        onClick={onRestart}
        className="inline-flex w-full items-center justify-center gap-2 bg-turf py-3.5 font-display text-lg font-bold uppercase tracking-wide text-white transition-colors duration-200 hover:bg-obsidian hover:text-lime"
      >
        <RotateCcw size={18} /> Đặt lại vé mới
      </button>
    </div>
  )
}
