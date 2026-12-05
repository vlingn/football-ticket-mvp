import type { Order } from '../types'

const KEY = 'vticket.activeOrder'

/** Lưu đơn đang chờ thanh toán để F5 vẫn tiếp tục đếm ngược đúng thời gian thực. */
export function saveActiveOrder(order: Order): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(order))
  } catch {
    /* bỏ qua nếu bị chặn localStorage */
  }
}

export function loadActiveOrder(): Order | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Order) : null
  } catch {
    return null
  }
}

export function clearActiveOrder(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}
