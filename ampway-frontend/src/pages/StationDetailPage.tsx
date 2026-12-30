import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  PlugZap,
  ShieldCheck,
  Star,
  Zap,
} from 'lucide-react'
import { useAmpwayData, useAmpwayMutations } from '../hooks/useAmpwayData'
import { TIME_SLOTS } from '../data/previewSeed'
import { cn, formatDate, formatINR, getStationImage, todayIso } from '../lib/format'
import { Button, EASE_OUT_EXPO, EmptyState, PageTransition, StatusBadge } from '../components/ui/Primitives'

export function StationDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const stationId = Number(id)

  const { stations, vehicles, bookings, feedbacks, maps, activeUser } = useAmpwayData()
  const { createBooking } = useAmpwayMutations()

  const station = stations.find((s) => s.id === stationId)
  const driverVehicles = useMemo(
    () => (activeUser ? vehicles.filter((v) => v.userId === activeUser.id) : vehicles),
    [vehicles, activeUser],
  )

  const [selectedVehicleId, setSelectedVehicleId] = useState<number | ''>('')
  const [selectedSlot, setSelectedSlot] = useState<string>('')
  const [confirmedSlot, setConfirmedSlot] = useState<string | null>(null)

  const effectiveVehicleId =
    selectedVehicleId && driverVehicles.some((v) => v.id === selectedVehicleId)
      ? selectedVehicleId
      : driverVehicles[0]?.id ?? ''

  const stationReviews = useMemo(
    () => feedbacks.filter((f) => f.stationId === stationId),
    [feedbacks, stationId],
  )

  const ratingSummary = maps.ratingByStation.get(stationId)

  const bookedSlotsToday = useMemo(() => {
    const today = todayIso()
    return new Set(
      bookings
        .filter(
          (b) =>
            b.stationId === stationId &&
            b.bookingDate === today &&
            (b.bookingStatus ?? '').toUpperCase() !== 'CANCELLED',
        )
        .map((b) => b.timeSlot),
    )
  }, [bookings, stationId])

  if (!station) {
    return (
      <PageTransition className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <EmptyState
          icon={<MapPin className="w-5 h-5" />}
          title="Station not found"
          description="This charging hub may have been removed or hasn't finished loading yet."
          action={
            <Link to="/">
              <Button variant="secondary">Back to stations</Button>
            </Link>
          }
        />
      </PageTransition>
    )
  }

  const selectedVehicle = driverVehicles.find((v) => v.id === Number(effectiveVehicleId))
  const connectorMatches =
    selectedVehicle &&
    (selectedVehicle.connectorType ?? '').toLowerCase() === (station.chargerType ?? '').toLowerCase()
  const isMaintenance = (station.status ?? '').toUpperCase() === 'MAINTENANCE'

  const handleConfirmBooking = async () => {
    if (!activeUser || !effectiveVehicleId || !selectedSlot) return
    await createBooking.mutateAsync({
      userId: activeUser.id,
      vehicleId: Number(effectiveVehicleId),
      stationId: station.id,
      timeSlot: selectedSlot,
      bookingStatus: 'CONFIRMED',
    })
    setConfirmedSlot(selectedSlot)
    setSelectedSlot('')
  }

  return (
    <PageTransition className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#5C6460] hover:text-[#111413] transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to all stations
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Station Hero & Reviews */}
        <div className="lg:col-span-7 space-y-6">
          <div className="relative aspect-[16/10] rounded-3xl overflow-hidden border border-[#E4E6E1] bg-[#ECEFEA]">
            <img
              src={getStationImage(station)}
              alt={station.stationName}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101513]/72 via-[#101513]/15 to-transparent" />
            <div className="absolute top-5 left-5">
              <StatusBadge status={station.status} showPulse />
            </div>
            <div className="absolute bottom-5 left-5 right-5 text-white">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em]">
                {station.stationName}
              </h1>
              <p className="mt-1.5 text-sm text-white/85 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#86EFAC]" />
                {station.location}
              </p>
            </div>
          </div>

          {/* Specs Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Connector', value: station.chargerType, icon: PlugZap },
              { label: 'Max Power', value: `${station.powerRatingKw} kW`, icon: Zap, mono: true },
              { label: 'Tariff Rate', value: `${formatINR(station.ratePerUnit)}/kWh`, icon: ShieldCheck, mono: true },
              {
                label: 'Driver Rating',
                value: ratingSummary ? `${ratingSummary.avg.toFixed(1)} (${ratingSummary.count})` : 'New',
                icon: Star,
                mono: true,
              },
            ].map((spec) => {
              const Icon = spec.icon
              return (
                <div key={spec.label} className="bg-white rounded-2xl border border-[#E4E6E1] p-4">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#808884] uppercase tracking-wider font-medium">
                    <Icon className="w-3.5 h-3.5 text-[#0A7A4B]" />
                    {spec.label}
                  </div>
                  <p className={cn('text-base font-semibold text-[#111413] mt-2', spec.mono && 'font-mono-num')}>
                    {spec.value}
                  </p>
                </div>
              )
            })}
          </div>

          {/* Verified Reviews */}
          <div className="bg-white rounded-2xl border border-[#E4E6E1] p-6">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="text-lg font-semibold text-[#111413]">Verified Driver Reviews</h2>
                <p className="text-xs text-[#5C6460] mt-0.5">
                  Loaded from <code className="font-mono-num">feedback-service</code> for station #{station.id}
                </p>
              </div>
              <Link to="/feedback">
                <Button variant="secondary" size="sm">
                  View all reviews
                </Button>
              </Link>
            </div>

            {stationReviews.length === 0 ? (
              <p className="text-sm text-[#5C6460] py-6 text-center bg-[#F6F7F4] rounded-xl">
                No reviews for this station yet. Complete a charging session to leave the first rating.
              </p>
            ) : (
              <div className="divide-y divide-[#F0F2EE]">
                {stationReviews.map((review) => {
                  const author = maps.userById.get(review.userId)
                  return (
                    <div key={review.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#111413]">
                          {author?.fullName ?? `Driver #${review.userId}`}
                        </p>
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={cn(
                                  'w-3.5 h-3.5',
                                  i < review.rating
                                    ? 'text-[#0A7A4B] fill-[#0A7A4B]'
                                    : 'text-[#D3D7D0]',
                                )}
                              />
                            ))}
                          </span>
                          <span className="text-xs text-[#808884] font-mono-num">
                            {formatDate(review.feedbackDate)}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-[#5C6460] mt-1.5 leading-relaxed">{review.comments}</p>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Tactile Slot Booking Panel */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="bg-white rounded-3xl border border-[#E4E6E1] p-6 sm:p-7 shadow-[0_14px_34px_-22px_rgba(16,21,19,0.22)]">
            {confirmedSlot ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                className="text-center py-4"
              >
                <div className="w-14 h-14 rounded-2xl bg-[#E9F4EE] text-[#0A7A4B] flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h2 className="text-xl font-bold text-[#111413]">Slot reserved</h2>
                <p className="text-sm text-[#5C6460] mt-1.5">
                  Confirmed at <span className="font-semibold text-[#111413]">{station.stationName}</span>
                </p>
                <div className="mt-5 bg-[#F6F7F4] rounded-2xl p-4 text-left space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#5C6460]">Time slot</span>
                    <span className="font-mono-num font-semibold text-[#111413]">{confirmedSlot}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5C6460]">Booking date</span>
                    <span className="font-mono-num text-[#111413]">{formatDate(todayIso())}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5C6460]">Driver</span>
                    <span className="text-[#111413] font-medium">{activeUser?.fullName}</span>
                  </div>
                </div>
                <div className="mt-6 flex flex-col gap-2.5">
                  <Button size="lg" onClick={() => navigate('/bookings')} className="w-full">
                    Open Bookings & Sessions
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => setConfirmedSlot(null)}
                    className="w-full"
                  >
                    Reserve another slot
                  </Button>
                </div>
              </motion.div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-[#111413]">Reserve a slot</h2>
                    <p className="text-xs text-[#5C6460] mt-1 flex items-center gap-1.5">
                      <CalendarDays className="w-3.5 h-3.5 text-[#0A7A4B]" />
                      Booking date auto-sets to today ({formatDate(todayIso())})
                    </p>
                  </div>
                  <span className="font-mono-num text-sm font-semibold text-[#0A7A4B]">
                    {formatINR(station.ratePerUnit)}/kWh
                  </span>
                </div>

                {/* Vehicle Selector */}
                <div className="mt-6 space-y-2">
                  <label htmlFor="booking-vehicle" className="block text-xs font-semibold text-[#3A423E]">
                    Select vehicle ({activeUser?.fullName ?? 'Driver'})
                  </label>
                  {driverVehicles.length === 0 ? (
                    <div className="p-4 rounded-xl bg-[#F6F7F4] border border-dashed border-[#CDD1C9] text-xs text-[#5C6460]">
                      No vehicles registered for this driver yet.{' '}
                      <Link to="/garage" className="text-[#0A7A4B] font-semibold underline">
                        Add one in Garage
                      </Link>
                      .
                    </div>
                  ) : (
                    <>
                      <select
                        id="booking-vehicle"
                        value={effectiveVehicleId}
                        onChange={(e) => setSelectedVehicleId(Number(e.target.value))}
                        className="w-full h-11 px-3.5 rounded-xl border border-[#E4E6E1] bg-white text-sm text-[#111413] focus:outline-none focus:border-[#0A7A4B] cursor-pointer"
                      >
                        {driverVehicles.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.vehicleModel} — {v.registrationNumber} ({v.connectorType})
                          </option>
                        ))}
                      </select>
                      {selectedVehicle && (
                        <p
                          className={cn(
                            'text-xs font-medium',
                            connectorMatches ? 'text-[#0A7A4B]' : 'text-[#B45309]',
                          )}
                        >
                          {connectorMatches
                            ? `Compatible ${selectedVehicle.connectorType} plug · ${selectedVehicle.batteryCapacityKwh} kWh battery`
                            : `Heads up: vehicle uses ${selectedVehicle.connectorType}, station offers ${station.chargerType}.`}
                        </p>
                      )}
                    </>
                  )}
                </div>

                {/* Time Slot Grid */}
                <div className="mt-6">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-semibold text-[#3A423E] flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#5C6460]" />
                      Choose time window
                    </span>
                    <span className="text-[11px] text-[#808884]">
                      {bookedSlotsToday.size} booked today
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {TIME_SLOTS.map((slot) => {
                      const occupied = bookedSlotsToday.has(slot)
                      const selected = selectedSlot === slot
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={occupied || isMaintenance}
                          onClick={() => setSelectedSlot(slot)}
                          className={cn(
                            'h-10 rounded-xl border text-xs font-mono-num font-medium transition-all cursor-pointer',
                            occupied
                              ? 'bg-[#F0F2EE] text-[#9EA6A1] border-[#E4E6E1] line-through cursor-not-allowed'
                              : selected
                                ? 'bg-[#0A7A4B] text-white border-[#0A7A4B] shadow-xs'
                                : 'bg-white text-[#111413] border-[#E4E6E1] hover:border-[#0A7A4B]/60 hover:bg-[#E9F4EE]/50',
                            isMaintenance && 'opacity-50 cursor-not-allowed',
                          )}
                        >
                          {slot}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Summary & Submit */}
                <div className="mt-6 pt-5 border-t border-[#F0F2EE] space-y-4">
                  {selectedSlot && selectedVehicle && (
                    <div className="flex items-center justify-between text-xs bg-[#F6F7F4] px-3.5 py-2.5 rounded-xl">
                      <span className="text-[#5C6460]">Est. 30 kWh top-up</span>
                      <span className="font-mono-num font-semibold text-[#111413]">
                        ~{formatINR(station.ratePerUnit * 30)}
                      </span>
                    </div>
                  )}

                  <Button
                    size="lg"
                    className="w-full"
                    disabled={
                      isMaintenance ||
                      !activeUser ||
                      !effectiveVehicleId ||
                      !selectedSlot ||
                      createBooking.isPending
                    }
                    onClick={handleConfirmBooking}
                  >
                    {isMaintenance
                      ? 'Station under maintenance'
                      : createBooking.isPending
                        ? 'Confirming reservation…'
                        : 'Confirm slot booking'}
                  </Button>
                </div>
              </>
            )}
          </div>
        </aside>
      </div>
    </PageTransition>
  )
}
