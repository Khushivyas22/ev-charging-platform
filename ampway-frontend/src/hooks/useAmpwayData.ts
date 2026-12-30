import { useEffect, useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '../api/client'
import {
  billingApi,
  bookingApi,
  feedbackApi,
  sessionApi,
  stationApi,
  userApi,
  vehicleApi,
} from '../api/services'
import { useApp } from '../context/AppContext'
import type {
  Billing,
  ChargingSession,
  Feedback,
  NewEntity,
  SlotBooking,
  Station,
  User,
  Vehicle,
} from '../types/models'

export function useAmpwayData() {
  const { mode, setBackendOffline, activeUserId, setActiveUserId } = useApp()

  const usersQuery = useQuery({
    queryKey: ['users', mode],
    queryFn: () => userApi.list(mode),
    retry: false,
  })
  const vehiclesQuery = useQuery({
    queryKey: ['vehicles', mode],
    queryFn: () => vehicleApi.list(mode),
    retry: false,
  })
  const stationsQuery = useQuery({
    queryKey: ['stations', mode],
    queryFn: () => stationApi.list(mode),
    retry: false,
  })
  const bookingsQuery = useQuery({
    queryKey: ['bookings', mode],
    queryFn: () => bookingApi.list(mode),
    retry: false,
  })
  const sessionsQuery = useQuery({
    queryKey: ['sessions', mode],
    queryFn: () => sessionApi.list(mode),
    retry: false,
  })
  const billsQuery = useQuery({
    queryKey: ['bills', mode],
    queryFn: () => billingApi.list(mode),
    retry: false,
  })
  const feedbacksQuery = useQuery({
    queryKey: ['feedbacks', mode],
    queryFn: () => feedbackApi.list(mode),
    retry: false,
  })

  const anyNetworkError =
    mode === 'live' &&
    [
      usersQuery.error,
      vehiclesQuery.error,
      stationsQuery.error,
      bookingsQuery.error,
      sessionsQuery.error,
      billsQuery.error,
      feedbacksQuery.error,
    ].some((err) => err instanceof ApiError && err.isNetworkError)

  useEffect(() => {
    if (mode === 'preview') {
      setBackendOffline(false)
      return
    }
    if (anyNetworkError) {
      setBackendOffline(true)
    } else if (stationsQuery.isSuccess && usersQuery.isSuccess) {
      setBackendOffline(false)
    }
  }, [mode, anyNetworkError, stationsQuery.isSuccess, usersQuery.isSuccess, setBackendOffline])

  const users = Array.isArray(usersQuery.data) ? usersQuery.data : []
  const vehicles = Array.isArray(vehiclesQuery.data) ? vehiclesQuery.data : []
  const stations = Array.isArray(stationsQuery.data) ? stationsQuery.data : []
  const bookings = Array.isArray(bookingsQuery.data) ? bookingsQuery.data : []
  const sessions = Array.isArray(sessionsQuery.data) ? sessionsQuery.data : []
  const bills = Array.isArray(billsQuery.data) ? billsQuery.data : []
  const feedbacks = Array.isArray(feedbacksQuery.data) ? feedbacksQuery.data : []

  // Ensure active driver always points to a valid loaded user
  useEffect(() => {
    if (users.length === 0) return
    if (!activeUserId || !users.some((u) => u.id === activeUserId)) {
      setActiveUserId(users[0].id)
    }
  }, [users, activeUserId, setActiveUserId])

  const maps = useMemo(() => {
    const userById = new Map<number, User>(users.map((u) => [u.id, u]))
    const vehicleById = new Map<number, Vehicle>(vehicles.map((v) => [v.id, v]))
    const stationById = new Map<number, Station>(stations.map((s) => [s.id, s]))
    const bookingById = new Map<number, SlotBooking>(bookings.map((b) => [b.id, b]))
    const sessionById = new Map<number, ChargingSession>(sessions.map((s) => [s.id, s]))

    const ratingByStation = new Map<number, { avg: number; count: number }>()
    for (const fb of feedbacks) {
      const current = ratingByStation.get(fb.stationId) ?? { avg: 0, count: 0 }
      const total = current.avg * current.count + fb.rating
      const count = current.count + 1
      ratingByStation.set(fb.stationId, { avg: total / count, count })
    }

    return { userById, vehicleById, stationById, bookingById, sessionById, ratingByStation }
  }, [users, vehicles, stations, bookings, sessions, feedbacks])

  const activeUser = activeUserId ? maps.userById.get(activeUserId) ?? users[0] ?? null : users[0] ?? null

  const isLoading =
    usersQuery.isLoading ||
    vehiclesQuery.isLoading ||
    stationsQuery.isLoading ||
    bookingsQuery.isLoading ||
    sessionsQuery.isLoading ||
    billsQuery.isLoading ||
    feedbacksQuery.isLoading

  return {
    mode,
    users,
    vehicles,
    stations,
    bookings,
    sessions,
    bills,
    feedbacks,
    maps,
    activeUser,
    isLoading,
    anyNetworkError,
    queries: {
      usersQuery,
      vehiclesQuery,
      stationsQuery,
      bookingsQuery,
      sessionsQuery,
      billsQuery,
      feedbacksQuery,
    },
  }
}

export function useAmpwayMutations() {
  const { mode, pushToast } = useApp()
  const qc = useQueryClient()

  const onError = (err: unknown) => {
    const message = err instanceof Error ? err.message : 'Something went wrong.'
    pushToast('Request failed', message, 'error')
  }

  return {
    createUser: useMutation({
      mutationFn: (payload: NewEntity<User>) => userApi.create(mode, payload),
      onSuccess: (u) => {
        qc.invalidateQueries({ queryKey: ['users'] })
        pushToast('Driver registered', `${u.fullName} added to user-service.`)
      },
      onError,
    }),
    updateUser: useMutation({
      mutationFn: (payload: User) => userApi.update(mode, payload),
      onSuccess: (u) => {
        qc.invalidateQueries({ queryKey: ['users'] })
        pushToast('Profile updated', `${u.fullName} saved successfully.`)
      },
      onError,
    }),
    deleteUser: useMutation({
      mutationFn: (id: number) => userApi.remove(mode, id),
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: ['users'] })
        pushToast('Profile removed', 'Driver record deleted.', 'info')
      },
      onError,
    }),

    createVehicle: useMutation({
      mutationFn: (payload: NewEntity<Vehicle>) => vehicleApi.create(mode, payload),
      onSuccess: (v) => {
        qc.invalidateQueries({ queryKey: ['vehicles'] })
        pushToast('Vehicle added', `${v.vehicleModel} added to your garage.`)
      },
      onError,
    }),
    updateVehicle: useMutation({
      mutationFn: (payload: Vehicle) => vehicleApi.update(mode, payload),
      onSuccess: (v) => {
        qc.invalidateQueries({ queryKey: ['vehicles'] })
        pushToast('Vehicle updated', `${v.vehicleModel} saved.`)
      },
      onError,
    }),
    deleteVehicle: useMutation({
      mutationFn: (id: number) => vehicleApi.remove(mode, id),
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: ['vehicles'] })
        pushToast('Vehicle removed', 'Removed from vehicle-service.', 'info')
      },
      onError,
    }),

    createStation: useMutation({
      mutationFn: (payload: NewEntity<Station>) => stationApi.create(mode, payload),
      onSuccess: (s) => {
        qc.invalidateQueries({ queryKey: ['stations'] })
        pushToast('Station added', `${s.stationName} is now listed on the network.`)
      },
      onError,
    }),
    updateStation: useMutation({
      mutationFn: (payload: Station) => stationApi.update(mode, payload),
      onSuccess: (s) => {
        qc.invalidateQueries({ queryKey: ['stations'] })
        pushToast('Station updated', `${s.stationName} set to ${s.status}.`)
      },
      onError,
    }),
    deleteStation: useMutation({
      mutationFn: (id: number) => stationApi.remove(mode, id),
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: ['stations'] })
        pushToast('Station removed', 'Deleted from station-service.', 'info')
      },
      onError,
    }),

    createBooking: useMutation({
      mutationFn: (payload: Omit<SlotBooking, 'id' | 'bookingDate'>) =>
        bookingApi.create(mode, payload),
      onSuccess: (b) => {
        qc.invalidateQueries({ queryKey: ['bookings'] })
        pushToast('Slot confirmed', `Reserved for ${b.timeSlot} today.`)
      },
      onError,
    }),
    updateBooking: useMutation({
      mutationFn: (payload: SlotBooking) => bookingApi.update(mode, payload),
      onSuccess: (b) => {
        qc.invalidateQueries({ queryKey: ['bookings'] })
        pushToast('Booking updated', `Booking #${b.id} status is now ${b.bookingStatus}.`)
      },
      onError,
    }),
    deleteBooking: useMutation({
      mutationFn: (id: number) => bookingApi.remove(mode, id),
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: ['bookings'] })
        pushToast('Booking deleted', 'Removed from slot-booking-service.', 'info')
      },
      onError,
    }),

    createSession: useMutation({
      mutationFn: (payload: NewEntity<ChargingSession>) => sessionApi.create(mode, payload),
      onSuccess: (s) => {
        qc.invalidateQueries({ queryKey: ['sessions'] })
        pushToast('Session started', `Session #${s.id} is now ${s.sessionStatus}.`)
      },
      onError,
    }),
    updateSession: useMutation({
      mutationFn: (payload: ChargingSession) => sessionApi.update(mode, payload),
      onSuccess: (s) => {
        qc.invalidateQueries({ queryKey: ['sessions'] })
        pushToast('Session updated', `Session #${s.id} updated (${s.sessionStatus}).`)
      },
      onError,
    }),
    deleteSession: useMutation({
      mutationFn: (id: number) => sessionApi.remove(mode, id),
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: ['sessions'] })
        pushToast('Session deleted', 'Removed from charging-session-service.', 'info')
      },
      onError,
    }),

    createBill: useMutation({
      mutationFn: (payload: Omit<Billing, 'id' | 'billingDate'>) => billingApi.create(mode, payload),
      onSuccess: (b) => {
        qc.invalidateQueries({ queryKey: ['bills'] })
        pushToast('Invoice created', `Bill #${b.id} recorded (${b.paymentStatus}).`)
      },
      onError,
    }),
    updateBill: useMutation({
      mutationFn: (payload: Billing) => billingApi.update(mode, payload),
      onSuccess: (b) => {
        qc.invalidateQueries({ queryKey: ['bills'] })
        pushToast('Invoice updated', `Bill #${b.id} marked ${b.paymentStatus}.`)
      },
      onError,
    }),
    deleteBill: useMutation({
      mutationFn: (id: number) => billingApi.remove(mode, id),
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: ['bills'] })
        pushToast('Invoice deleted', 'Removed from billing-service.', 'info')
      },
      onError,
    }),

    createFeedback: useMutation({
      mutationFn: (payload: Omit<Feedback, 'id' | 'feedbackDate'>) =>
        feedbackApi.create(mode, payload),
      onSuccess: (f) => {
        qc.invalidateQueries({ queryKey: ['feedbacks'] })
        pushToast('Review submitted', `Rated ${f.rating}/5 — thank you for your feedback.`)
      },
      onError,
    }),
    updateFeedback: useMutation({
      mutationFn: (payload: Feedback) => feedbackApi.update(mode, payload),
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: ['feedbacks'] })
        pushToast('Review updated', 'Your feedback changes are saved.')
      },
      onError,
    }),
    deleteFeedback: useMutation({
      mutationFn: (id: number) => feedbackApi.remove(mode, id),
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: ['feedbacks'] })
        pushToast('Review removed', 'Deleted from feedback-service.', 'info')
      },
      onError,
    }),
  }
}
