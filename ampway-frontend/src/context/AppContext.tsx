import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { resetPreviewDb } from '../api/client'
import type { DataMode } from '../types/models'

export type ToastType = 'success' | 'error' | 'info'

export interface ToastItem {
  id: string
  title: string
  description?: string
  type: ToastType
}

interface AppContextValue {
  mode: DataMode
  setMode: (mode: DataMode) => void
  backendOffline: boolean
  setBackendOffline: (offline: boolean) => void
  activeUserId: number | null
  setActiveUserId: (id: number | null) => void
  toasts: ToastItem[]
  pushToast: (title: string, description?: string, type?: ToastType) => void
  dismissToast: (id: string) => void
  resetDemoData: () => void
}

const MODE_KEY = 'ampway_data_mode'
const USER_KEY = 'ampway_active_user_id'

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()

  const [mode, setModeState] = useState<DataMode>(() => {
    const saved = localStorage.getItem(MODE_KEY)
    return saved === 'preview' ? 'preview' : 'live'
  })

  const [backendOffline, setBackendOffline] = useState(false)

  const [activeUserId, setActiveUserIdState] = useState<number | null>(() => {
    const saved = localStorage.getItem(USER_KEY)
    const parsed = saved ? Number(saved) : NaN
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1
  })

  const [toasts, setToasts] = useState<ToastItem[]>([])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const pushToast = useCallback(
    (title: string, description?: string, type: ToastType = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      setToasts((prev) => [...prev.slice(-3), { id, title, description, type }])
      setTimeout(() => dismissToast(id), 4200)
    },
    [dismissToast],
  )

  const setMode = useCallback(
    (next: DataMode) => {
      setModeState(next)
      localStorage.setItem(MODE_KEY, next)
      if (next === 'live') {
        setBackendOffline(false)
      }
      queryClient.invalidateQueries()
    },
    [queryClient],
  )

  const setActiveUserId = useCallback((id: number | null) => {
    setActiveUserIdState(id)
    if (id === null) {
      localStorage.removeItem(USER_KEY)
    } else {
      localStorage.setItem(USER_KEY, String(id))
    }
  }, [])

  const resetDemoData = useCallback(() => {
    resetPreviewDb()
    setActiveUserId(1)
    queryClient.invalidateQueries()
    pushToast('Preview data restored', 'Sample stations, vehicles, bookings, and bills reset.', 'info')
  }, [queryClient, pushToast, setActiveUserId])

  useEffect(() => {
    document.title = 'Ampway — EV Charging & Slot Booking Network'
  }, [])

  return (
    <AppContext.Provider
      value={{
        mode,
        setMode,
        backendOffline,
        setBackendOffline,
        activeUserId,
        setActiveUserId,
        toasts,
        pushToast,
        dismissToast,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
