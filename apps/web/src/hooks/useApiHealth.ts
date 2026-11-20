import { useEffect, useState } from 'react'
import { getApiHealth, type HealthResponse } from '../lib/api'

type HealthState = { kind: 'loading' } | { kind: 'ready'; data: HealthResponse } | { kind: 'error' }

export function useApiHealth(): HealthState {
  const [state, setState] = useState<HealthState>({ kind: 'loading' })
  useEffect(() => {
    const controller = new AbortController()
    getApiHealth(controller.signal).then((data) => setState({ kind: 'ready', data })).catch((error: unknown) => {
      if (error instanceof Error && error.name === 'AbortError') return
      setState({ kind: 'error' })
    })
    return () => controller.abort()
  }, [])
  return state
}
