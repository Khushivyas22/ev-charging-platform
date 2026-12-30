import { INITIAL_PREVIEW_DB, type PreviewDatabase } from '../data/previewSeed'
import type { DataMode } from '../types/models'

const STORAGE_KEY = 'ampway_preview_db_v1'
const GATEWAY_BASE = import.meta.env.VITE_API_BASE_URL as string | undefined

export class ApiError extends Error {
  status: number
  isNetworkError: boolean

  constructor(message: string, status = 0, isNetworkError = false) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.isNetworkError = isNetworkError
  }
}

export function resolveEndpoint(proxyPrefix: string, gatewayPath: string): string {
  if (GATEWAY_BASE) {
    return `${GATEWAY_BASE.replace(/\/$/, '')}${gatewayPath}`
  }
  return proxyPrefix
}

export function loadPreviewDb(): PreviewDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      return JSON.parse(raw) as PreviewDatabase
    }
  } catch {
    // ignore corrupt storage
  }
  savePreviewDb(INITIAL_PREVIEW_DB)
  return structuredClone(INITIAL_PREVIEW_DB)
}

export function savePreviewDb(db: PreviewDatabase): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  } catch {
    // ignore storage quota errors
  }
}

export function resetPreviewDb(): PreviewDatabase {
  const fresh = structuredClone(INITIAL_PREVIEW_DB)
  savePreviewDb(fresh)
  return fresh
}

export function nextId(items: Array<{ id: number }>): number {
  return items.reduce((max, item) => Math.max(max, item.id), 0) + 1
}

export async function httpRequest<T>(
  url: string,
  options: RequestInit = {},
  timeoutMs = 5500,
): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    })

    if (!response.ok) {
      if (response.status === 404) {
        throw new ApiError(
          'Record or referenced entity not found (404). Verify dependent microservice records exist.',
          404,
          false,
        )
      }
      if (response.status >= 500) {
        throw new ApiError(
          `Service returned ${response.status}. Confirm the microservice and MySQL database are running.`,
          response.status,
          true,
        )
      }
      throw new ApiError(`Request failed with status ${response.status}.`, response.status, false)
    }

    if (response.status === 204) {
      return undefined as T
    }

    const text = await response.text()
    if (!text) return undefined as T
    return JSON.parse(text) as T
  } catch (err) {
    if (err instanceof ApiError) throw err
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError('Request timed out reaching backend service.', 0, true)
    }
    throw new ApiError(
      'Unable to reach backend microservice. Ensure services are running or switch to Preview Mode.',
      0,
      true,
    )
  } finally {
    clearTimeout(timer)
  }
}

export function isLiveMode(mode: DataMode): boolean {
  return mode === 'live'
}

export async function simulatedDelay(ms = 140): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
