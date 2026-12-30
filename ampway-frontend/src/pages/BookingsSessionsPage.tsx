import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Activity,
  BatteryCharging,
  CalendarClock,
  CheckCircle2,
  Clock,
  Play,
  ReceiptText,
  Trash2,
  XCircle,
  Zap,
} from 'lucide-react'
import { useAmpwayData, useAmpwayMutations } from '../hooks/useAmpwayData'
import { cn, formatDate, formatDuration, formatINR, getStationImage } from '../lib/format'
import type { ChargingSession, SlotBooking } from '../types/models'
import {
  Button,
  ConfirmDialog,
  EmptyState,
  Field,
  Input,
  Modal,
  PageTransition,
  Select,
  StatusBadge,
} from '../components/ui/Primitives'

type Tab = 'bookings' | 'sessions'

export function BookingsSessionsPage() {
  const navigate = useNavigate()
  const { bookings, sessions, maps, activeUser } = useAmpwayData()
  const { createSession, updateSession, deleteSession, updateBooking, deleteBooking } =
    useAmpwayMutations()

  const [tab, setTab] = useState<Tab>('bookings')
  const [filterMine, setFilterMine] = useState(false)

  const [startBooking, setStartBooking] = useState<SlotBooking | null>(null)
  const [initialUnits, setInitialUnits] = useState('12.5')
  const [initialMinutes, setInitialMinutes] = useState('15')

  const [editingSession, setEditingSession] = useState<ChargingSession | null>(null)
  const [editUnits, setEditUnits] = useState('')
  const [editMinutes, setEditMinutes] = useState('')
  const [editStatus, setEditStatus] = useState('IN_PROGRESS')

  const [confirmDelete, setConfirmDelete] = useState<{ type: 'booking' | 'session'; id: number } | null>(
    null,
  )

  const visibleBookings = useMemo(() => {
    return bookings.filter((b) => (!filterMine || !activeUser ? true : b.userId === activeUser.id))
  }, [bookings, filterMine, activeUser])

  const activeSession = useMemo(
    () => sessions.find((s) => (s.sessionStatus ?? '').toUpperCase() === 'IN_PROGRESS') ?? null,
    [sessions],
  )

  const sessionBookingIds = useMemo(
    () => new Set(sessions.map((s) => s.bookingId)),
    [sessions],
  )

  const handleStartSession = async () => {
    if (!startBooking) return
    await createSession.mutateAsync({
      bookingId: startBooking.id,
      vehicleId: startBooking.vehicleId,
      stationId: startBooking.stationId,
      unitsConsumed: Number(initialUnits) || 0,
      durationMinutes: Number(initialMinutes) || 0,
      sessionStatus: 'IN_PROGRESS',
    })
    setStartBooking(null)
    setTab('sessions')
  }

  const openEditSession = (session: ChargingSession) => {
    setEditingSession(session)
    setEditUnits(String(session.unitsConsumed))
    setEditMinutes(String(session.durationMinutes))
    setEditStatus(session.sessionStatus)
  }

  const handleSaveSession = async () => {
    if (!editingSession) return
    await updateSession.mutateAsync({
      ...editingSession,
      unitsConsumed: Math.max(0, Number(editUnits) || 0),
      durationMinutes: Math.max(0, Math.round(Number(editMinutes) || 0)),
      sessionStatus: editStatus,
    })
    setEditingSession(null)
  }

  const handleCompleteBooking = async (booking: SlotBooking, status: 'COMPLETED' | 'CANCELLED') => {
    await updateBooking.mutateAsync({ ...booking, bookingStatus: status })
  }

  const handleDeleteConfirmed = async () => {
    if (!confirmDelete) return
    if (confirmDelete.type === 'booking') {
      await deleteBooking.mutateAsync(confirmDelete.id)
    } else {
      await deleteSession.mutateAsync(confirmDelete.id)
    }
    setConfirmDelete(null)
  }

  const activeStation = activeSession ? maps.stationById.get(activeSession.stationId) : undefined
  const activeVehicle = activeSession ? maps.vehicleById.get(activeSession.vehicleId) : undefined
  const estPct =
    activeSession && activeVehicle && activeVehicle.batteryCapacityKwh > 0
      ? Math.min(100, Math.round((activeSession.unitsConsumed / activeVehicle.batteryCapacityKwh) * 100))
      : 48

  return (
    <PageTransition className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono-num uppercase tracking-[0.16em] text-[#0A7A4B] font-semibold">
            Reservations & Telemetry
          </p>
          <h1 className="text-3xl font-bold tracking-[-0.025em] text-[#111413] mt-1">
            Bookings & Live Sessions
          </h1>
          <p className="text-sm text-[#5C6460] mt-1">
            Manage reserved time windows and transition sessions smoothly into itemized billing.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {activeUser && (
            <button
              type="button"
              onClick={() => setFilterMine((f) => !f)}
              className={cn(
                'px-3.5 h-9 rounded-full text-xs font-semibold border transition-colors cursor-pointer',
                filterMine
                  ? 'bg-[#E9F4EE] text-[#0A7A4B] border-[#0A7A4B]/25'
                  : 'bg-white text-[#5C6460] border-[#E4E6E1] hover:text-[#111413]',
              )}
            >
              {filterMine ? `Showing ${activeUser.fullName.split(' ')[0]}` : 'All drivers'}
            </button>
          )}
          <Link to="/">
            <Button size="sm">New booking</Button>
          </Link>
        </div>
      </div>

      {/* High-Contrast Focal Live Session Card (dark charcoal #101513 per design direction) */}
      {activeSession && (
        <section className="rounded-3xl bg-[#101513] text-white p-6 sm:p-8 border border-[#1E2723] shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <StatusBadge status={activeSession.sessionStatus} showPulse />
                <span className="text-xs font-mono-num text-white/55">
                  Session #{activeSession.id} · Booking #{activeSession.bookingId}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                {activeStation?.stationName ?? `Station #${activeSession.stationId}`}
              </h2>
              <p className="text-sm text-white/68">
                {activeVehicle?.vehicleModel ?? `Vehicle #${activeSession.vehicleId}`}
                {activeVehicle && (
                  <span className="ml-2 font-mono-num text-xs text-white/50">
                    {activeVehicle.registrationNumber}
                  </span>
                )}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-6 sm:gap-10">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-white/50">Energy Added</p>
                <p className="text-2xl sm:text-3xl font-bold font-mono-num text-[#86EFAC] mt-1">
                  {(Number(activeSession.unitsConsumed) || 0).toFixed(1)}
                  <span className="text-sm font-normal text-white/60 ml-1">kWh</span>
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-white/50">Duration</p>
                <p className="text-2xl sm:text-3xl font-bold font-mono-num text-white mt-1">
                  {Number(activeSession.durationMinutes) || 0}
                  <span className="text-sm font-normal text-white/60 ml-1">min</span>
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-white/50">Est. Cost</p>
                <p className="text-2xl sm:text-3xl font-bold font-mono-num text-white mt-1">
                  {formatINR((Number(activeSession.unitsConsumed) || 0) * (Number(activeStation?.ratePerUnit) || 0))}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex-1 max-w-md space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/60 flex items-center gap-1.5">
                  <BatteryCharging className="w-3.5 h-3.5 text-[#86EFAC]" />
                  Estimated pack share delivered
                </span>
                <span className="font-mono-num text-white">{estPct}%</span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${estPct}%` }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-[#4ADE80]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Button
                variant="secondary"
                size="sm"
                className="bg-white/10 border-white/15 text-white hover:bg-white/20"
                onClick={() => openEditSession(activeSession)}
              >
                Log progress / complete
              </Button>
              <Button
                size="sm"
                onClick={() => navigate(`/billing?sessionId=${activeSession.id}`)}
              >
                <ReceiptText className="w-3.5 h-3.5" />
                Generate bill
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Segmented Tabs with layoutId */}
      <div className="flex items-center gap-1 p-1 bg-white border border-[#E4E6E1] rounded-full w-fit">
        {([
          { id: 'bookings', label: `Bookings (${visibleBookings.length})` },
          { id: 'sessions', label: `Active & Past Sessions (${sessions.length})` },
        ] as Array<{ id: Tab; label: string }>).map((item) => {
          const active = tab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                'relative px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer',
                active ? 'text-white' : 'text-[#5C6460] hover:text-[#111413]',
              )}
            >
              {active && (
                <motion.span
                  layoutId="ampway-bookings-tab"
                  transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                  className="absolute inset-0 bg-[#101513] rounded-full"
                />
              )}
              <span className="relative z-10">{item.label}</span>
            </button>
          )
        })}
      </div>

      {/* Bookings List */}
      {tab === 'bookings' && (
        <div className="space-y-4">
          {visibleBookings.length === 0 ? (
            <EmptyState
              icon={<CalendarClock className="w-5 h-5" />}
              title="No slot bookings found"
              description="Explore an available charging hub and reserve your next time slot."
              action={
                <Link to="/">
                  <Button>Browse stations</Button>
                </Link>
              }
            />
          ) : (
            visibleBookings.map((booking) => {
              const station = maps.stationById.get(booking.stationId)
              const vehicle = maps.vehicleById.get(booking.vehicleId)
              const driver = maps.userById.get(booking.userId)
              const hasSession = sessionBookingIds.has(booking.id)

              return (
                <article
                  key={booking.id}
                  className="bg-white rounded-2xl border border-[#E4E6E1] p-4 sm:p-5 flex flex-col md:flex-row md:items-center gap-4 hover:border-[#CDD1C9] transition-colors"
                >
                  <div className="w-full md:w-32 aspect-[16/10] rounded-xl overflow-hidden bg-[#ECEFEA] shrink-0">
                    <img
                      src={
                        station
                          ? getStationImage(station)
                          : '/images/hero-hub.jpg'
                      }
                      alt={station?.stationName ?? 'Station'}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <StatusBadge status={booking.bookingStatus} />
                      <span className="text-xs font-mono-num text-[#808884]">#{booking.id}</span>
                      <span className="inline-flex items-center gap-1 text-xs font-mono-num font-medium text-[#111413]">
                        <Clock className="w-3.5 h-3.5 text-[#0A7A4B]" />
                        {booking.timeSlot}
                      </span>
                      <span className="text-xs text-[#808884] font-mono-num">
                        {formatDate(booking.bookingDate)}
                      </span>
                    </div>

                    <h3 className="text-base font-semibold text-[#111413] truncate">
                      {station?.stationName ?? `Station #${booking.stationId}`}
                    </h3>
                    <p className="text-xs text-[#5C6460]">
                      {driver?.fullName ?? `Driver #${booking.userId}`} ·{' '}
                      {vehicle?.vehicleModel ?? `Vehicle #${booking.vehicleId}`}
                      {vehicle && (
                        <span className="ml-1.5 font-mono-num text-[#111413] bg-[#F0F2EE] px-1.5 py-0.5 rounded">
                          {vehicle.registrationNumber}
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {booking.bookingStatus === 'CONFIRMED' && !hasSession && (
                      <Button
                        size="sm"
                        onClick={() => {
                          setStartBooking(booking)
                          setInitialUnits('8.0')
                          setInitialMinutes('10')
                        }}
                      >
                        <Play className="w-3.5 h-3.5" />
                        Start session
                      </Button>
                    )}
                    {booking.bookingStatus === 'CONFIRMED' && (
                      <>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleCompleteBooking(booking, 'COMPLETED')}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Complete
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleCompleteBooking(booking, 'CANCELLED')}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Cancel
                        </Button>
                      </>
                    )}
                    <button
                      type="button"
                      aria-label={`Delete booking ${booking.id}`}
                      onClick={() => setConfirmDelete({ type: 'booking', id: booking.id })}
                      className="p-2 rounded-lg text-[#808884] hover:text-[#B91C1C] hover:bg-[#FEE2E2]/60 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              )
            })
          )}
        </div>
      )}

      {/* Sessions List */}
      {tab === 'sessions' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {sessions.length === 0 ? (
            <div className="md:col-span-2">
              <EmptyState
                icon={<Activity className="w-5 h-5" />}
                title="No charging sessions yet"
                description="Start a session from any confirmed booking to record energy consumption and duration."
                action={
                  <Button variant="secondary" onClick={() => setTab('bookings')}>
                    Go to bookings
                  </Button>
                }
              />
            </div>
          ) : (
            sessions.map((session) => {
              const station = maps.stationById.get(session.stationId)
              const vehicle = maps.vehicleById.get(session.vehicleId)

              return (
                <article
                  key={session.id}
                  className="bg-white rounded-2xl border border-[#E4E6E1] p-5 flex flex-col justify-between gap-4 hover:border-[#CDD1C9] transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={session.sessionStatus} showPulse />
                        <span className="text-xs font-mono-num text-[#808884]">
                          Session #{session.id}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-[#111413] mt-2">
                        {station?.stationName ?? `Station #${session.stationId}`}
                      </h3>
                      <p className="text-xs text-[#5C6460] mt-0.5">
                        {vehicle?.vehicleModel ?? `Vehicle #${session.vehicleId}`} · Booking #{session.bookingId}
                      </p>
                    </div>
                    <div className="w-9 h-9 rounded-xl bg-[#E9F4EE] text-[#0A7A4B] flex items-center justify-center shrink-0">
                      <Zap className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 bg-[#F6F7F4] rounded-xl p-3.5">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[#808884]">Energy</p>
                      <p className="text-sm font-semibold font-mono-num text-[#111413] mt-0.5">
                        {(Number(session.unitsConsumed) || 0).toFixed(1)} kWh
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[#808884]">Duration</p>
                      <p className="text-sm font-semibold font-mono-num text-[#111413] mt-0.5">
                        {formatDuration(Number(session.durationMinutes) || 0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[#808884]">Est. Value</p>
                      <p className="text-sm font-semibold font-mono-num text-[#111413] mt-0.5">
                        {formatINR((Number(session.unitsConsumed) || 0) * (Number(station?.ratePerUnit) || 0))}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="secondary" onClick={() => openEditSession(session)}>
                        Update
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => navigate(`/billing?sessionId=${session.id}`)}
                      >
                        <ReceiptText className="w-3.5 h-3.5" />
                        Bill session
                      </Button>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete session ${session.id}`}
                      onClick={() => setConfirmDelete({ type: 'session', id: session.id })}
                      className="p-2 rounded-lg text-[#808884] hover:text-[#B91C1C] hover:bg-[#FEE2E2]/60 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              )
            })
          )}
        </div>
      )}

      {/* Start Session Modal */}
      <Modal
        open={Boolean(startBooking)}
        onClose={() => setStartBooking(null)}
        title="Start charging session"
        subtitle={
          startBooking
            ? `Creates a record in charging-session-service for Booking #${startBooking.id}`
            : undefined
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Initial energy (kWh)">
              <Input
                type="number"
                step="0.1"
                min="0"
                value={initialUnits}
                onChange={(e) => setInitialUnits(e.target.value)}
              />
            </Field>
            <Field label="Elapsed duration (min)">
              <Input
                type="number"
                min="0"
                value={initialMinutes}
                onChange={(e) => setInitialMinutes(e.target.value)}
              />
            </Field>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="secondary" onClick={() => setStartBooking(null)}>
              Cancel
            </Button>
            <Button onClick={handleStartSession} disabled={createSession.isPending}>
              {createSession.isPending ? 'Starting…' : 'Start session'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Edit Session Modal */}
      <Modal
        open={Boolean(editingSession)}
        onClose={() => setEditingSession(null)}
        title={`Update Session #${editingSession?.id ?? ''}`}
        subtitle="Sends full PUT payload to charging-session-service"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Units consumed (kWh)">
              <Input
                type="number"
                step="0.1"
                min="0"
                value={editUnits}
                onChange={(e) => setEditUnits(e.target.value)}
              />
            </Field>
            <Field label="Duration (minutes)">
              <Input
                type="number"
                min="0"
                value={editMinutes}
                onChange={(e) => setEditMinutes(e.target.value)}
              />
            </Field>
          </div>
          <Field label="Session status">
            <Select value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="CANCELLED">CANCELLED</option>
            </Select>
          </Field>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="secondary" onClick={() => setEditingSession(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveSession} disabled={updateSession.isPending}>
              {updateSession.isPending ? 'Saving…' : 'Save changes'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Confirm Delete */}
      <ConfirmDialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDeleteConfirmed}
        title={confirmDelete?.type === 'booking' ? 'Delete booking?' : 'Delete session?'}
        description="This permanently removes the record from its microservice database."
        loading={deleteBooking.isPending || deleteSession.isPending}
      />
    </PageTransition>
  )
}
