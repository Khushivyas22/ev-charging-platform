import type { Station, Vehicle } from '../types/models'

export function normalizeIsoDate(value?: string | number[] | null): string {
  if (!value) return ''
  if (Array.isArray(value) && value.length >= 3) {
    const [y, m, d] = value
    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
  }
  return typeof value === 'string' ? value : ''
}

export function safeNum(value: unknown, fallback = 0): number {
  const n = Number(value)
  return Number.isFinite(n) ? n : fallback
}

export function formatINR(amount: number | null | undefined): string {
  const safe = safeNum(amount, 0)
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: safe % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(safe)
}

export function formatDate(isoDate?: string | number[] | null): string {
  const normalized = normalizeIsoDate(isoDate)
  if (!normalized) return '—'
  const parsed = new Date(`${normalized}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return normalized
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed)
}

export function formatShortDate(isoDate?: string | number[] | null): string {
  const normalized = normalizeIsoDate(isoDate)
  if (!normalized) return '—'
  const parsed = new Date(`${normalized}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return normalized
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
  }).format(parsed)
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m === 0 ? `${h}h` : `${h}h ${m}m`
}

export function getInitials(name?: string): string {
  if (!name) return 'DR'
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

const STATION_PHOTOS = [
  '/images/hero-hub.jpg',
  '/images/station-urban.jpg',
  '/images/station-highway.jpg',
  '/images/station-techpark.jpg',
  '/images/station-airport.jpg',
  '/images/station-garage.jpg',
]

export function getStationImage(station: Pick<Station, 'id' | 'stationName' | 'location'>): string {
  const text = `${station.stationName ?? ''} ${station.location ?? ''}`.toLowerCase()
  if (text.includes('airport') || text.includes('t2') || text.includes('terminal')) {
    return '/images/station-airport.jpg'
  }
  if (text.includes('express') || text.includes('highway') || text.includes('solar')) {
    return '/images/station-highway.jpg'
  }
  if (text.includes('bkc') || text.includes('plaza') || text.includes('glass')) {
    return '/images/station-urban.jpg'
  }
  if (text.includes('tech') || text.includes('itpl') || text.includes('courtyard') || text.includes('whitefield')) {
    return '/images/station-techpark.jpg'
  }
  if (text.includes('pavilion') || text.includes('mall') || text.includes('garage') || text.includes('parel')) {
    return '/images/station-garage.jpg'
  }
  if (text.includes('indiranagar') || text.includes('hub')) {
    return '/images/hero-hub.jpg'
  }
  const index = Math.abs((station.id || 1) - 1) % STATION_PHOTOS.length
  return STATION_PHOTOS[index]
}

const VEHICLE_PHOTOS = [
  '/images/vehicle-suv.jpg',
  '/images/vehicle-crossover.jpg',
  '/images/vehicle-sedan.jpg',
]

export function getVehicleImage(vehicle: Pick<Vehicle, 'id' | 'vehicleModel'>): string {
  const model = (vehicle.vehicleModel ?? '').toLowerCase()
  if (model.includes('ev6') || model.includes('sedan') || model.includes('seal') || model.includes('model 3') || model.includes('polestar')) {
    return '/images/vehicle-sedan.jpg'
  }
  if (model.includes('nexon') || model.includes('zs') || model.includes('atto') || model.includes('white') || model.includes('model y')) {
    return '/images/vehicle-crossover.jpg'
  }
  if (model.includes('ioniq') || model.includes('suv') || model.includes('xuv') || model.includes('curvv')) {
    return '/images/vehicle-suv.jpg'
  }
  return VEHICLE_PHOTOS[Math.abs((vehicle.id || 1) - 1) % VEHICLE_PHOTOS.length]
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}
