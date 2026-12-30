import { todayIso } from '../lib/format'
import type {
  Billing,
  ChargingSession,
  DataMode,
  Feedback,
  NewEntity,
  ServiceHealth,
  SlotBooking,
  Station,
  User,
  Vehicle,
} from '../types/models'
import {
  httpRequest,
  isLiveMode,
  loadPreviewDb,
  nextId,
  resolveEndpoint,
  savePreviewDb,
  simulatedDelay,
} from './client'

export const ENDPOINTS = {
  users: resolveEndpoint('/api/users', '/users'),
  vehicles: resolveEndpoint('/api/vehicles', '/vehicles'),
  stations: resolveEndpoint('/api/stations', '/stations'),
  bookings: resolveEndpoint('/api/slot-bookings', '/slot-bookings'),
  sessions: resolveEndpoint('/api/sessions', '/sessions'),
  bills: resolveEndpoint('/api/bills', '/bills'),
  feedbacks: resolveEndpoint('/api/feedbacks', '/feedbacks'),
  eureka: resolveEndpoint('/api/eureka', ''),
}

// ---------- User Service (:8081) ----------
export const userApi = {
  async list(mode: DataMode): Promise<User[]> {
    if (isLiveMode(mode)) return httpRequest<User[]>(ENDPOINTS.users)
    await simulatedDelay(120)
    return loadPreviewDb().users
  },
  async create(mode: DataMode, payload: NewEntity<User>): Promise<User> {
    if (isLiveMode(mode)) {
      return httpRequest<User>(ENDPOINTS.users, {
        method: 'POST',
        body: JSON.stringify(payload),
      })
    }
    await simulatedDelay()
    const db = loadPreviewDb()
    const created: User = { ...payload, id: nextId(db.users) }
    db.users.push(created)
    savePreviewDb(db)
    return created
  },
  async update(mode: DataMode, payload: User): Promise<User> {
    if (isLiveMode(mode)) {
      return httpRequest<User>(`${ENDPOINTS.users}/${payload.id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      })
    }
    await simulatedDelay()
    const db = loadPreviewDb()
    db.users = db.users.map((u) => (u.id === payload.id ? payload : u))
    savePreviewDb(db)
    return payload
  },
  async remove(mode: DataMode, id: number): Promise<void> {
    if (isLiveMode(mode)) {
      return httpRequest<void>(`${ENDPOINTS.users}/${id}`, { method: 'DELETE' })
    }
    await simulatedDelay()
    const db = loadPreviewDb()
    db.users = db.users.filter((u) => u.id !== id)
    savePreviewDb(db)
  },
}

// ---------- Vehicle Service (:8082) ----------
export const vehicleApi = {
  async list(mode: DataMode): Promise<Vehicle[]> {
    if (isLiveMode(mode)) return httpRequest<Vehicle[]>(ENDPOINTS.vehicles)
    await simulatedDelay(120)
    return loadPreviewDb().vehicles
  },
  async create(mode: DataMode, payload: NewEntity<Vehicle>): Promise<Vehicle> {
    if (isLiveMode(mode)) {
      return httpRequest<Vehicle>(ENDPOINTS.vehicles, {
        method: 'POST',
        body: JSON.stringify(payload),
      })
    }
    await simulatedDelay()
    const db = loadPreviewDb()
    if (!db.users.some((u) => u.id === payload.userId)) {
      throw new Error('Selected driver not found in user-service.')
    }
    const created: Vehicle = { ...payload, id: nextId(db.vehicles) }
    db.vehicles.push(created)
    savePreviewDb(db)
    return created
  },
  async update(mode: DataMode, payload: Vehicle): Promise<Vehicle> {
    if (isLiveMode(mode)) {
      return httpRequest<Vehicle>(`${ENDPOINTS.vehicles}/${payload.id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      })
    }
    await simulatedDelay()
    const db = loadPreviewDb()
    db.vehicles = db.vehicles.map((v) => (v.id === payload.id ? payload : v))
    savePreviewDb(db)
    return payload
  },
  async remove(mode: DataMode, id: number): Promise<void> {
    if (isLiveMode(mode)) {
      return httpRequest<void>(`${ENDPOINTS.vehicles}/${id}`, { method: 'DELETE' })
    }
    await simulatedDelay()
    const db = loadPreviewDb()
    db.vehicles = db.vehicles.filter((v) => v.id !== id)
    savePreviewDb(db)
  },
}

// ---------- Station Service (:8083) ----------
export const stationApi = {
  async list(mode: DataMode): Promise<Station[]> {
    if (isLiveMode(mode)) return httpRequest<Station[]>(ENDPOINTS.stations)
    await simulatedDelay(120)
    return loadPreviewDb().stations
  },
  async getById(mode: DataMode, id: number): Promise<Station | undefined> {
    if (isLiveMode(mode)) return httpRequest<Station>(`${ENDPOINTS.stations}/${id}`)
    await simulatedDelay(90)
    return loadPreviewDb().stations.find((s) => s.id === id)
  },
  async create(mode: DataMode, payload: NewEntity<Station>): Promise<Station> {
    if (isLiveMode(mode)) {
      return httpRequest<Station>(ENDPOINTS.stations, {
        method: 'POST',
        body: JSON.stringify(payload),
      })
    }
    await simulatedDelay()
    const db = loadPreviewDb()
    const created: Station = { ...payload, id: nextId(db.stations) }
    db.stations.push(created)
    savePreviewDb(db)
    return created
  },
  async update(mode: DataMode, payload: Station): Promise<Station> {
    if (isLiveMode(mode)) {
      return httpRequest<Station>(`${ENDPOINTS.stations}/${payload.id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      })
    }
    await simulatedDelay()
    const db = loadPreviewDb()
    db.stations = db.stations.map((s) => (s.id === payload.id ? payload : s))
    savePreviewDb(db)
    return payload
  },
  async remove(mode: DataMode, id: number): Promise<void> {
    if (isLiveMode(mode)) {
      return httpRequest<void>(`${ENDPOINTS.stations}/${id}`, { method: 'DELETE' })
    }
    await simulatedDelay()
    const db = loadPreviewDb()
    db.stations = db.stations.filter((s) => s.id !== id)
    savePreviewDb(db)
  },
}

// ---------- Slot Booking Service (:8084) ----------
export const bookingApi = {
  async list(mode: DataMode): Promise<SlotBooking[]> {
    if (isLiveMode(mode)) return httpRequest<SlotBooking[]>(ENDPOINTS.bookings)
    await simulatedDelay(120)
    return loadPreviewDb().bookings
  },
  async create(
    mode: DataMode,
    payload: Omit<SlotBooking, 'id' | 'bookingDate'> & { bookingDate?: string },
  ): Promise<SlotBooking> {
    if (isLiveMode(mode)) {
      return httpRequest<SlotBooking>(ENDPOINTS.bookings, {
        method: 'POST',
        body: JSON.stringify(payload),
      })
    }
    await simulatedDelay()
    const db = loadPreviewDb()
    const created: SlotBooking = {
      ...payload,
      id: nextId(db.bookings),
      bookingDate: todayIso(), // mirrors server-side LocalDate.now()
    }
    db.bookings.unshift(created)
    savePreviewDb(db)
    return created
  },
  async update(mode: DataMode, payload: SlotBooking): Promise<SlotBooking> {
    if (isLiveMode(mode)) {
      return httpRequest<SlotBooking>(`${ENDPOINTS.bookings}/${payload.id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      })
    }
    await simulatedDelay()
    const db = loadPreviewDb()
    const updated: SlotBooking = { ...payload, bookingDate: todayIso() }
    db.bookings = db.bookings.map((b) => (b.id === payload.id ? updated : b))
    savePreviewDb(db)
    return updated
  },
  async remove(mode: DataMode, id: number): Promise<void> {
    if (isLiveMode(mode)) {
      return httpRequest<void>(`${ENDPOINTS.bookings}/${id}`, { method: 'DELETE' })
    }
    await simulatedDelay()
    const db = loadPreviewDb()
    db.bookings = db.bookings.filter((b) => b.id !== id)
    savePreviewDb(db)
  },
}

// ---------- Charging Session Service (:8085) ----------
export const sessionApi = {
  async list(mode: DataMode): Promise<ChargingSession[]> {
    if (isLiveMode(mode)) return httpRequest<ChargingSession[]>(ENDPOINTS.sessions)
    await simulatedDelay(120)
    return loadPreviewDb().sessions
  },
  async create(mode: DataMode, payload: NewEntity<ChargingSession>): Promise<ChargingSession> {
    if (isLiveMode(mode)) {
      return httpRequest<ChargingSession>(ENDPOINTS.sessions, {
        method: 'POST',
        body: JSON.stringify(payload),
      })
    }
    await simulatedDelay()
    const db = loadPreviewDb()
    const created: ChargingSession = { ...payload, id: nextId(db.sessions) }
    db.sessions.unshift(created)
    savePreviewDb(db)
    return created
  },
  async update(mode: DataMode, payload: ChargingSession): Promise<ChargingSession> {
    if (isLiveMode(mode)) {
      return httpRequest<ChargingSession>(`${ENDPOINTS.sessions}/${payload.id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      })
    }
    await simulatedDelay()
    const db = loadPreviewDb()
    db.sessions = db.sessions.map((s) => (s.id === payload.id ? payload : s))
    savePreviewDb(db)
    return payload
  },
  async remove(mode: DataMode, id: number): Promise<void> {
    if (isLiveMode(mode)) {
      return httpRequest<void>(`${ENDPOINTS.sessions}/${id}`, { method: 'DELETE' })
    }
    await simulatedDelay()
    const db = loadPreviewDb()
    db.sessions = db.sessions.filter((s) => s.id !== id)
    savePreviewDb(db)
  },
}

// ---------- Billing Service (:8086) ----------
export const billingApi = {
  async list(mode: DataMode): Promise<Billing[]> {
    if (isLiveMode(mode)) return httpRequest<Billing[]>(ENDPOINTS.bills)
    await simulatedDelay(120)
    return loadPreviewDb().bills
  },
  async create(
    mode: DataMode,
    payload: Omit<Billing, 'id' | 'billingDate'> & { billingDate?: string },
  ): Promise<Billing> {
    if (isLiveMode(mode)) {
      return httpRequest<Billing>(ENDPOINTS.bills, {
        method: 'POST',
        body: JSON.stringify(payload),
      })
    }
    await simulatedDelay()
    const db = loadPreviewDb()
    const created: Billing = {
      ...payload,
      id: nextId(db.bills),
      billingDate: todayIso(), // mirrors server-side LocalDate.now()
    }
    db.bills.unshift(created)
    savePreviewDb(db)
    return created
  },
  async update(mode: DataMode, payload: Billing): Promise<Billing> {
    if (isLiveMode(mode)) {
      return httpRequest<Billing>(`${ENDPOINTS.bills}/${payload.id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      })
    }
    await simulatedDelay()
    const db = loadPreviewDb()
    const updated: Billing = { ...payload, billingDate: todayIso() }
    db.bills = db.bills.map((b) => (b.id === payload.id ? updated : b))
    savePreviewDb(db)
    return updated
  },
  async remove(mode: DataMode, id: number): Promise<void> {
    if (isLiveMode(mode)) {
      return httpRequest<void>(`${ENDPOINTS.bills}/${id}`, { method: 'DELETE' })
    }
    await simulatedDelay()
    const db = loadPreviewDb()
    db.bills = db.bills.filter((b) => b.id !== id)
    savePreviewDb(db)
  },
}

// ---------- Feedback Service (:8087) ----------
export const feedbackApi = {
  async list(mode: DataMode): Promise<Feedback[]> {
    if (isLiveMode(mode)) return httpRequest<Feedback[]>(ENDPOINTS.feedbacks)
    await simulatedDelay(120)
    return loadPreviewDb().feedbacks
  },
  async create(
    mode: DataMode,
    payload: Omit<Feedback, 'id' | 'feedbackDate'> & { feedbackDate?: string },
  ): Promise<Feedback> {
    if (isLiveMode(mode)) {
      return httpRequest<Feedback>(ENDPOINTS.feedbacks, {
        method: 'POST',
        body: JSON.stringify(payload),
      })
    }
    await simulatedDelay()
    const db = loadPreviewDb()
    const created: Feedback = {
      ...payload,
      id: nextId(db.feedbacks),
      feedbackDate: todayIso(), // mirrors server-side LocalDate.now()
    }
    db.feedbacks.unshift(created)
    savePreviewDb(db)
    return created
  },
  async update(mode: DataMode, payload: Feedback): Promise<Feedback> {
    if (isLiveMode(mode)) {
      return httpRequest<Feedback>(`${ENDPOINTS.feedbacks}/${payload.id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      })
    }
    await simulatedDelay()
    const db = loadPreviewDb()
    const updated: Feedback = { ...payload, feedbackDate: todayIso() }
    db.feedbacks = db.feedbacks.map((f) => (f.id === payload.id ? updated : f))
    savePreviewDb(db)
    return updated
  },
  async remove(mode: DataMode, id: number): Promise<void> {
    if (isLiveMode(mode)) {
      return httpRequest<void>(`${ENDPOINTS.feedbacks}/${id}`, { method: 'DELETE' })
    }
    await simulatedDelay()
    const db = loadPreviewDb()
    db.feedbacks = db.feedbacks.filter((f) => f.id !== id)
    savePreviewDb(db)
  },
}

// ---------- Service Topology Metadata ----------
export const SERVICE_TOPOLOGY: ServiceHealth[] = [
  {
    id: 'eureka-server',
    name: 'eureka-server',
    port: 8761,
    dbName: 'In-memory registry',
    basePath: '/',
    proxyPath: ENDPOINTS.eureka || '/api/eureka',
    role: 'Service Discovery & Registry',
    dependencies: [],
    status: 'idle',
    latencyMs: null,
    recordCount: null,
  },
  {
    id: 'user-service',
    name: 'user-service',
    port: 8081,
    dbName: 'ev_user_db',
    basePath: '/users',
    proxyPath: ENDPOINTS.users,
    role: 'Driver Profiles & City Directory',
    dependencies: [],
    status: 'idle',
    latencyMs: null,
    recordCount: null,
  },
  {
    id: 'vehicle-service',
    name: 'vehicle-service',
    port: 8082,
    dbName: 'ev_vehicle_db',
    basePath: '/vehicles',
    proxyPath: ENDPOINTS.vehicles,
    role: 'EV Garage & Connector Specs',
    dependencies: ['user-service'],
    status: 'idle',
    latencyMs: null,
    recordCount: null,
  },
  {
    id: 'station-service',
    name: 'station-service',
    port: 8083,
    dbName: 'ev_station_db',
    basePath: '/stations',
    proxyPath: ENDPOINTS.stations,
    role: 'Charging Hubs, Rates & Availability',
    dependencies: [],
    status: 'idle',
    latencyMs: null,
    recordCount: null,
  },
  {
    id: 'slot-booking-service',
    name: 'slot-booking-service',
    port: 8084,
    dbName: 'ev_slot_booking_db',
    basePath: '/slot-bookings',
    proxyPath: ENDPOINTS.bookings,
    role: 'Time-Slot Reservations',
    dependencies: ['user-service', 'vehicle-service', 'station-service'],
    status: 'idle',
    latencyMs: null,
    recordCount: null,
  },
  {
    id: 'charging-session-service',
    name: 'charging-session-service',
    port: 8085,
    dbName: 'ev_session_db',
    basePath: '/sessions',
    proxyPath: ENDPOINTS.sessions,
    role: 'Energy Telemetry & Session Lifecycle',
    dependencies: ['slot-booking-service', 'vehicle-service', 'station-service'],
    status: 'idle',
    latencyMs: null,
    recordCount: null,
  },
  {
    id: 'billing-service',
    name: 'billing-service',
    port: 8086,
    dbName: 'ev_billing_db',
    basePath: '/bills',
    proxyPath: ENDPOINTS.bills,
    role: 'Invoices & Payment Status',
    dependencies: ['user-service', 'charging-session-service'],
    status: 'idle',
    latencyMs: null,
    recordCount: null,
  },
  {
    id: 'feedback-service',
    name: 'feedback-service',
    port: 8087,
    dbName: 'ev_feedback_db',
    basePath: '/feedbacks',
    proxyPath: ENDPOINTS.feedbacks,
    role: 'Verified Station Ratings & Reviews',
    dependencies: ['user-service', 'station-service', 'charging-session-service'],
    status: 'idle',
    latencyMs: null,
    recordCount: null,
  },
]

export async function pingService(service: ServiceHealth): Promise<ServiceHealth> {
  const start = performance.now()
  try {
    if (service.id === 'eureka-server') {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 3000)
      try {
        const res = await fetch(`${ENDPOINTS.eureka}/eureka/apps`, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        })
        const latencyMs = Math.round(performance.now() - start)
        if (!res.ok) {
          return { ...service, status: 'down', latencyMs, detail: `HTTP ${res.status}` }
        }
        return { ...service, status: 'up', latencyMs, recordCount: null, detail: 'Registry reachable' }
      } finally {
        clearTimeout(timer)
      }
    }

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 3000)
    try {
      const res = await fetch(service.proxyPath, { signal: controller.signal })
      const latencyMs = Math.round(performance.now() - start)
      if (!res.ok) {
        return { ...service, status: 'down', latencyMs, detail: `HTTP ${res.status}` }
      }
      const data = (await res.json()) as unknown
      const recordCount = Array.isArray(data) ? data.length : null
      return {
        ...service,
        status: 'up',
        latencyMs,
        recordCount,
        detail: recordCount !== null ? `${recordCount} records` : 'Healthy',
      }
    } finally {
      clearTimeout(timer)
    }
  } catch {
    const latencyMs = Math.round(performance.now() - start)
    return {
      ...service,
      status: 'down',
      latencyMs,
      recordCount: null,
      detail: 'Unreachable on localhost',
    }
  }
}
