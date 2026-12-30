export type StationStatus = 'AVAILABLE' | 'BUSY' | 'MAINTENANCE' | string
export type ChargerType = 'CCS2' | 'Type 2 AC' | 'CHAdeMO' | string
export type BookingStatus = 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | string
export type SessionStatus = 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | string
export type PaymentMode = 'UPI' | 'CARD' | 'WALLET' | 'NET_BANKING' | string
export type PaymentStatus = 'PAID' | 'PENDING' | string

export interface User {
  id: number
  fullName: string
  email: string
  mobile: string
  city: string
}

export interface Vehicle {
  id: number
  userId: number
  vehicleModel: string
  registrationNumber: string
  batteryCapacityKwh: number
  connectorType: ChargerType
}

export interface Station {
  id: number
  stationName: string
  location: string
  chargerType: ChargerType
  powerRatingKw: number
  ratePerUnit: number
  status: StationStatus
}

export interface SlotBooking {
  id: number
  userId: number
  vehicleId: number
  stationId: number
  bookingDate: string // ISO LocalDate (auto-set server-side on POST/PUT)
  timeSlot: string
  bookingStatus: BookingStatus
}

export interface ChargingSession {
  id: number
  bookingId: number
  vehicleId: number
  stationId: number
  unitsConsumed: number
  durationMinutes: number
  sessionStatus: SessionStatus
}

export interface Billing {
  id: number
  userId: number
  sessionId: number
  totalAmount: number
  paymentMode: PaymentMode
  billingDate: string // ISO LocalDate (auto-set server-side on POST/PUT)
  paymentStatus: PaymentStatus
}

export interface Feedback {
  id: number
  userId: number
  stationId: number
  sessionId: number
  rating: number
  comments: string
  feedbackDate: string // ISO LocalDate (auto-set server-side on POST/PUT)
}

export type NewEntity<T extends { id: number }> = Omit<T, 'id'>

export type DataMode = 'live' | 'preview'

export interface ServiceHealth {
  id: string
  name: string
  port: number
  dbName: string
  basePath: string
  proxyPath: string
  role: string
  dependencies: string[]
  status: 'idle' | 'checking' | 'up' | 'down'
  latencyMs: number | null
  recordCount: number | null
  detail?: string
}
