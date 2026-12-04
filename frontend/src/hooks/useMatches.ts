import { useCallback, useEffect, useRef, useState } from 'react'
import { api, getErrorMessage } from '../lib/api'
import type { Match } from '../types'

export function useMatches() {
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const loadedOnce = useRef(false)

  const refresh = useCallback(async () => {
    if (loadedOnce.current) setRefreshing(true)
    try {
      const res = await api.get<{ data: Match[] }>('/matches')
      setMatches(res.data.data)
      setError(null)
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      loadedOnce.current = true
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh()
  }, [refresh])

  return { matches, loading, refreshing, error, refresh }
}
