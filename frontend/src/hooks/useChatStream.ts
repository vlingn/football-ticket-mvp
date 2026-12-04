import { useCallback, useRef, useState } from 'react'
import { API_BASE_URL } from '../lib/api'
import type { ChatMessage } from '../types'

const GREETING: ChatMessage = {
  role: 'assistant',
  content:
    'Xin chào! Mình là trợ lý AI bán vé bóng đá ⚽. Bạn muốn xem trận nào, hạng vé nào hay hỏi về giá vé?',
}

interface GeminiChunk {
  candidates?: { content?: { parts?: { text?: string }[] } }[]
  error?: string
}

export function useChatStream() {
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING])
  const [streaming, setStreaming] = useState(false)
  const [waitingFirstChunk, setWaitingFirstChunk] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  const send = useCallback(
    async (text: string) => {
      const message = text.trim()
      if (!message || streaming) return

      // Lịch sử gửi lên: tối đa 6 tin gần nhất, bỏ câu chào mở đầu và tin rỗng
      const history = messages
        .slice(1)
        .filter((m) => m.content.trim() !== '')
        .slice(-6)

      setMessages((prev) => [
        ...prev,
        { role: 'user', content: message },
        { role: 'assistant', content: '' },
      ])
      setStreaming(true)
      setWaitingFirstChunk(true)

      const appendToLast = (chunk: string, replace = false) =>
        setMessages((prev) => {
          const next = [...prev]
          const last = next[next.length - 1]
          next[next.length - 1] = {
            ...last,
            content: replace ? chunk : last.content + chunk,
          }
          return next
        })

      const controller = new AbortController()
      abortRef.current = controller
      let gotText = false

      try {
        const res = await fetch(`${API_BASE_URL}/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
          body: JSON.stringify({ message, history }),
          signal: controller.signal,
        })

        if (!res.ok || !res.body) {
          throw new Error(`HTTP ${res.status}`)
        }

        const reader = res.body.getReader()
        const decoder = new TextDecoder('utf-8')
        let buffer = ''

        const handleLine = (rawLine: string) => {
          const line = rawLine.trim()
          if (!line.startsWith('data:')) return
          const payload = line.slice(5).trim()
          if (!payload || payload === '[DONE]') return
          try {
            const json = JSON.parse(payload) as GeminiChunk
            if (json.error) {
              appendToLast(json.error, true)
              gotText = true
              setWaitingFirstChunk(false)
              return
            }
            const t = (json.candidates?.[0]?.content?.parts ?? [])
              .map((p) => p.text ?? '')
              .join('')
            if (t) {
              gotText = true
              setWaitingFirstChunk(false)
              appendToLast(t)
            }
          } catch {
            /* bỏ qua dòng JSON chưa hợp lệ */
          }
        }

        for (;;) {
          const { done, value } = await reader.read()
          if (done) break
          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() ?? '' // giữ phần dòng chưa hoàn chỉnh
          lines.forEach(handleLine)
        }
        buffer += decoder.decode()
        if (buffer) handleLine(buffer)

        if (!gotText) {
          appendToLast('Xin lỗi, mình chưa có câu trả lời. Bạn thử hỏi lại nhé.', true)
        }
      } catch (e) {
        if ((e as Error).name !== 'AbortError') {
          appendToLast(
            gotText
              ? '\n\n(Kết nối bị gián đoạn, vui lòng thử lại.)'
              : 'Xin lỗi, trợ lý AI tạm thời không khả dụng. Vui lòng thử lại sau.',
            !gotText,
          )
        }
      } finally {
        setStreaming(false)
        setWaitingFirstChunk(false)
        abortRef.current = null
      }
    },
    [messages, streaming],
  )

  return { messages, streaming, waitingFirstChunk, send }
}
