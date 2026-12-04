import axios from 'axios'

export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { Accept: 'application/json' },
  timeout: 20000,
})

/** Lấy thông báo lỗi tiếng Việt từ phản hồi API (422, 404, ...). */
export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as
      | { message?: string; errors?: Record<string, string[]> }
      | undefined
    const first = data?.errors ? Object.values(data.errors)[0]?.[0] : undefined
    if (first) return first
    if (data?.message) return data.message
    if (!err.response) return 'Không thể kết nối tới máy chủ. Vui lòng thử lại.'
  }
  return 'Đã có lỗi xảy ra. Vui lòng thử lại.'
}
