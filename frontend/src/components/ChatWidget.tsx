import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { MessageCircle, Send, X } from 'lucide-react'
import { useChatStream } from '../hooks/useChatStream'

const CHIPS = ['Trận nào sắp đá?', 'Giá vé VIP bao nhiêu?', 'Trận nào còn nhiều vé?']

function Cursor() {
  return <span className="ml-0.5 animate-blink text-turf">▍</span>
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const { messages, streaming, waitingFirstChunk, send } = useChatStream()
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!input.trim() || streaming) return
    void send(input)
    setInput('')
  }

  const showChips = messages.length === 1

  return (
    <>
      {open && (
        <div className="fixed inset-x-3 bottom-24 z-40 flex h-[70vh] max-h-[560px] flex-col overflow-hidden border border-zinc-900/30 bg-chalk shadow-[6px_6px_0_0_#0B0E14] sm:inset-x-auto sm:right-6 sm:w-[380px]">
          <div className="bg-obsidian px-4 py-3 text-white">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-display text-lg font-bold uppercase leading-none tracking-tight">
                  Matchday <span className="text-lime">Concierge</span>
                </div>
                <div className="mt-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-lime shadow-[0_0_6px_#C8F526]" />
                  Tồn kho thực tế · Trực tuyến
                </div>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Đóng chat" className="p-1.5 text-zinc-400 hover:text-lime">
                <X size={18} />
              </button>
            </div>
          </div>
          <div className="h-0.5 bg-gradient-to-r from-turf via-lime to-turf" />

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((m, i) => {
              const isLast = i === messages.length - 1
              const typing = isLast && m.role === 'assistant' && streaming
              if (m.content === '' && !(typing && waitingFirstChunk)) return null
              return (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : ''}`}>
                  <div
                    className={`max-w-[85%] whitespace-pre-wrap px-3.5 py-2.5 text-sm leading-relaxed ${
                      m.role === 'user'
                        ? 'rounded-md rounded-br-none bg-turf text-white'
                        : 'rounded-md rounded-bl-none border border-zinc-900/15 bg-white text-obsidian'
                    }`}
                  >
                    {m.content.replace(/\*\*/g, '')}
                    {typing && <Cursor />}
                  </div>
                </div>
              )
            })}

            {showChips && (
              <div className="flex flex-wrap gap-2 pt-1">
                {CHIPS.map((c) => (
                  <button
                    key={c}
                    onClick={() => void send(c)}
                    disabled={streaming}
                    className="border border-obsidian bg-white px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wide transition-colors duration-200 hover:bg-obsidian hover:text-lime disabled:opacity-50"
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form onSubmit={submit} className="flex items-center gap-2 border-t border-zinc-900/15 bg-white p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={streaming}
              placeholder={streaming ? 'Trợ lý đang trả lời...' : 'Nhập câu hỏi của bạn...'}
              maxLength={2000}
              className="flex-1 border border-zinc-900/20 px-3 py-2 text-sm outline-none transition focus:border-turf focus:ring-2 focus:ring-turf/20 disabled:bg-zinc-100"
            />
            <button
              type="submit"
              disabled={streaming || !input.trim()}
              aria-label="Gửi"
              className="flex h-9 w-9 items-center justify-center bg-obsidian text-lime transition hover:bg-turf hover:text-white disabled:opacity-50"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Mở trợ lý AI"
        className="fixed bottom-6 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full border-2 border-lime bg-obsidian text-lime shadow-[3px_3px_0_0_#00994D] transition-all duration-200 hover:scale-105 sm:right-6"
      >
        {!open && <span className="absolute inset-0 animate-ping rounded-full bg-lime opacity-20" />}
        {open ? <X size={24} className="relative" /> : <MessageCircle size={24} className="relative" />}
      </button>
    </>
  )
}
