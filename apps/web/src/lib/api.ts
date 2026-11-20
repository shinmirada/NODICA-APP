export type HealthResponse = {
  status: string
  service: string
  version: string
  environment: string
}

const BASE = import.meta.env.VITE_API_BASE_URL ?? '/api/v1'

export async function getApiHealth(signal?: AbortSignal): Promise<HealthResponse> {
  const response = await fetch(`${BASE}/health`, { signal })
  if (!response.ok) throw new Error(`API HTTP ${response.status}`)
  return (await response.json()) as HealthResponse
}
