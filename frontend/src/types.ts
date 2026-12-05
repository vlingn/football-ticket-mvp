export interface TicketTier {
  id: number
  name: string
  price: number
  available_quantity: number
}

export interface Match {
  id: number
  home_team: string
  away_team: string
  stadium: string
  match_time: string
  status: string
  ticket_tiers: TicketTier[]
}

export interface OrderMatch {
  id: number
  home_team: string
  away_team: string
  stadium: string
  match_time: string
}

export interface Order {
  order_code: string
  status: 'pending' | 'paid' | 'cancelled' | 'expired'
  customer_name: string
  customer_email: string
  quantity: number
  total_amount: number
  /** Hạn thanh toán (ISO 8601) và số giây còn lại theo giờ server */
  expires_at: string
  remaining_seconds: number
  match: OrderMatch
  ticket_tier: { id: number; name: string; price: number }
  qr_url: string
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}
