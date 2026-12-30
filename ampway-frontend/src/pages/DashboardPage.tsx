import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  CalendarClock,
  IndianRupee,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  Zap,
} from 'lucide-react'
import { useAmpwayData, useAmpwayMutations } from '../hooks/useAmpwayData'
import { CHARGER_TYPES } from '../data/previewSeed'
import { formatINR, formatShortDate, normalizeIsoDate, safeNum } from '../lib/format'
import type { Station } from '../types/models'
import {
  Button,
  ConfirmDialog,
  Field,
  Input,
  Modal,
  PageTransition,
  Select,
  StatusBadge,
} from '../components/ui/Primitives'

const stationSchema = z.object({
  stationName: z.string().min(2, 'Enter station name'),
  location: z.string().min(2, 'Enter location'),
  chargerType: z.string().min(2, 'Select charger type'),
  powerRatingKw: z.string().refine((val) => {
    const n = Number(val)
    return Number.isFinite(n) && n > 0 && n <= 1000
  }, 'Enter valid kW rating'),
  ratePerUnit: z.string().refine((val) => {
    const n = Number(val)
    return Number.isFinite(n) && n > 0
  }, 'Enter valid tariff rate'),
  status: z.string().min(2),
})

type StationFormValues = z.infer<typeof stationSchema>

export function DashboardPage() {
  const { stations, bookings, sessions, bills, maps } = useAmpwayData()
  const { createStation, updateStation, deleteStation } = useAmpwayMutations()

  const [stationModal, setStationModal] = useState<{ mode: 'create' | 'edit'; target?: Station } | null>(
    null,
  )
  const [deleteStationId, setDeleteStationId] = useState<number | null>(null)

  const form = useForm<StationFormValues>({
    resolver: zodResolver(stationSchema),
    defaultValues: {
      stationName: '',
      location: '',
      chargerType: 'CCS2',
      powerRatingKw: '150',
      ratePerUnit: '19',
      status: 'AVAILABLE',
    },
  })

  const kpis = useMemo(() => {
    const available = stations.filter((s) => (s.status ?? '').toUpperCase() === 'AVAILABLE').length
    const activeBookings = bookings.filter((b) => (b.bookingStatus ?? '').toUpperCase() === 'CONFIRMED').length
    const totalKwh = sessions.reduce((sum, s) => sum + safeNum(s.unitsConsumed), 0)
    const revenue = bills.reduce((sum, b) => sum + safeNum(b.totalAmount), 0)
    return { available, totalStations: stations.length, activeBookings, totalKwh, revenue }
  }, [stations, bookings, sessions, bills])

  const revenueSeries = useMemo(() => {
    const byDate = new Map<string, number>()
    const normalized = bills
      .map((b) => ({
        date: normalizeIsoDate(b.billingDate),
        amount: safeNum(b.totalAmount),
      }))
      .filter((b) => Boolean(b.date))
      .sort((a, b) => a.date.localeCompare(b.date))

    for (const bill of normalized) {
      byDate.set(bill.date, (byDate.get(bill.date) ?? 0) + bill.amount)
    }
    return Array.from(byDate.entries()).map(([date, revenue]) => ({
      date: formatShortDate(date),
      revenue: Number(revenue.toFixed(2)),
    }))
  }, [bills])

  const openCreate = () => {
    form.reset({
      stationName: '',
      location: '',
      chargerType: 'CCS2',
      powerRatingKw: '150',
      ratePerUnit: '19',
      status: 'AVAILABLE',
    })
    setStationModal({ mode: 'create' })
  }

  const openEdit = (st: Station) => {
    form.reset({
      stationName: st.stationName,
      location: st.location,
      chargerType: st.chargerType,
      powerRatingKw: String(st.powerRatingKw),
      ratePerUnit: String(st.ratePerUnit),
      status: st.status,
    })
    setStationModal({ mode: 'edit', target: st })
  }

  const onSubmit = async (values: StationFormValues) => {
    const payload = {
      stationName: values.stationName.trim(),
      location: values.location.trim(),
      chargerType: values.chargerType,
      powerRatingKw: Number(values.powerRatingKw),
      ratePerUnit: Number(values.ratePerUnit),
      status: values.status,
    }
    if (stationModal?.mode === 'edit' && stationModal.target) {
      await updateStation.mutateAsync({ id: stationModal.target.id, ...payload })
    } else {
      await createStation.mutateAsync(payload)
    }
    setStationModal(null)
  }

  const toggleStationStatus = async (st: Station, nextStatus: string) => {
    await updateStation.mutateAsync({ ...st, status: nextStatus })
  }

  return (
    <PageTransition className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono-num uppercase tracking-[0.16em] text-[#0A7A4B] font-semibold">
            Network Operations
          </p>
          <h1 className="text-3xl font-bold tracking-[-0.025em] text-[#111413] mt-1">
            Operations Overview
          </h1>
          <p className="text-sm text-[#5C6460] mt-1">
            Executive summary and live hub administration across <code className="font-mono-num">station-service</code>.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4" />
          Add station
        </Button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Stations',
            value: `${kpis.available} / ${kpis.totalStations}`,
            sub: 'Available right now',
            icon: MapPin,
          },
          {
            label: 'Active Bookings',
            value: String(kpis.activeBookings),
            sub: 'Confirmed reservations',
            icon: CalendarClock,
          },
          {
            label: 'Energy Delivered',
            value: `${kpis.totalKwh.toFixed(1)} kWh`,
            sub: `${sessions.length} total sessions`,
            icon: Zap,
          },
          {
            label: 'Total Revenue',
            value: formatINR(kpis.revenue),
            sub: `${bills.length} issued invoices`,
            icon: IndianRupee,
          },
        ].map((metric) => {
          const Icon = metric.icon
          return (
            <div key={metric.label} className="bg-white border border-[#E4E6E1] rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider font-medium text-[#808884]">
                  {metric.label}
                </span>
                <Icon className="w-4 h-4 text-[#0A7A4B]" />
              </div>
              <p className="text-2xl font-bold font-mono-num text-[#111413] mt-2.5">{metric.value}</p>
              <p className="text-xs text-[#5C6460] mt-1">{metric.sub}</p>
            </div>
          )
        })}
      </div>

      {/* Chart + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-[#E4E6E1] rounded-2xl p-6">
          <h2 className="text-base font-semibold text-[#111413]">Revenue Trajectory</h2>
          <p className="text-xs text-[#5C6460] mt-0.5 mb-5">Invoiced energy spend across billing dates</p>
          <div className="h-64 w-full">
            {revenueSeries.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-[#808884]">
                Generate invoices to visualize revenue trends.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueSeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="ampwayRevFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0A7A4B" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#0A7A4B" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#F0F2EE" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tick={{ fill: '#808884', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fill: '#808884', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${v}`}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: '1px solid #E4E6E1',
                      fontSize: 12,
                    }}
                    formatter={(value) => [formatINR(Number(value)), 'Revenue']}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#0A7A4B"
                    strokeWidth={2.2}
                    fill="url(#ampwayRevFill)"
                    animationDuration={300}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-[#E4E6E1] rounded-2xl p-6">
          <h2 className="text-base font-semibold text-[#111413]">Recent Activity</h2>
          <p className="text-xs text-[#5C6460] mt-0.5 mb-4">Latest reservations across hubs</p>
          <div className="space-y-3">
            {bookings.slice(0, 5).map((b) => {
              const st = maps.stationById.get(b.stationId)
              const usr = maps.userById.get(b.userId)
              return (
                <div
                  key={b.id}
                  className="flex items-start justify-between gap-3 pb-3 border-b border-[#F0F2EE] last:border-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#111413] truncate">
                      {st?.stationName ?? `Station #${b.stationId}`}
                    </p>
                    <p className="text-[11px] text-[#5C6460] truncate">
                      {usr?.fullName ?? `Driver #${b.userId}`} · {b.timeSlot}
                    </p>
                  </div>
                  <StatusBadge status={b.bookingStatus} />
                </div>
              )
            })}
            {bookings.length === 0 && (
              <p className="text-xs text-[#808884] py-4 text-center">No recent booking activity.</p>
            )}
          </div>
        </div>
      </div>

      {/* Station Management Table */}
      <div className="bg-white border border-[#E4E6E1] rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E4E6E1] flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#111413]">Station Management</h2>
            <p className="text-xs text-[#5C6460]">Full CRUD and live availability status controls</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="bg-[#FAFAF8] border-b border-[#E4E6E1] text-[11px] uppercase tracking-wider text-[#808884] font-semibold">
                <th className="px-6 py-3">Hub</th>
                <th className="px-4 py-3">Plug</th>
                <th className="px-4 py-3">Power</th>
                <th className="px-4 py-3">Tariff</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F2EE] text-sm">
              {stations.map((st) => (
                <tr key={st.id} className="hover:bg-[#FAFAF8] transition-colors">
                  <td className="px-6 py-3.5">
                    <p className="font-semibold text-[#111413]">{st.stationName}</p>
                    <p className="text-xs text-[#5C6460]">{st.location}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs font-medium text-[#3A423E]">{st.chargerType}</td>
                  <td className="px-4 py-3.5 font-mono-num text-[#111413]">{st.powerRatingKw} kW</td>
                  <td className="px-4 py-3.5 font-mono-num text-[#111413]">
                    {formatINR(st.ratePerUnit)}/kWh
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      aria-label={`Change status for ${st.stationName}`}
                      value={st.status}
                      onChange={(e) => toggleStationStatus(st, e.target.value)}
                      className="h-8 px-2.5 rounded-lg border border-[#E4E6E1] bg-white text-xs font-semibold text-[#111413] focus:outline-none focus:border-[#0A7A4B] cursor-pointer"
                    >
                      <option value="AVAILABLE">AVAILABLE</option>
                      <option value="BUSY">BUSY</option>
                      <option value="MAINTENANCE">MAINTENANCE</option>
                    </select>
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button size="sm" variant="ghost" onClick={() => openEdit(st)}>
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </Button>
                      <button
                        type="button"
                        aria-label={`Delete ${st.stationName}`}
                        onClick={() => setDeleteStationId(st.id)}
                        className="p-2 rounded-lg text-[#808884] hover:text-[#B91C1C] hover:bg-[#FEE2E2]/60 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Station Modal */}
      <Modal
        open={Boolean(stationModal)}
        onClose={() => setStationModal(null)}
        title={stationModal?.mode === 'edit' ? 'Edit charging station' : 'Add charging station'}
        subtitle="Persists directly to station-service (/stations)"
      >
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <Field label="Station name" error={form.formState.errors.stationName?.message}>
            <Input {...form.register('stationName')} placeholder="e.g. Koramangala Fast Hub" />
          </Field>
          <Field label="Location" error={form.formState.errors.location?.message}>
            <Input {...form.register('location')} placeholder="80ft Road, Bengaluru" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Charger type" error={form.formState.errors.chargerType?.message}>
              <Select {...form.register('chargerType')}>
                {CHARGER_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Status" error={form.formState.errors.status?.message}>
              <Select {...form.register('status')}>
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="BUSY">BUSY</option>
                <option value="MAINTENANCE">MAINTENANCE</option>
              </Select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Power rating (kW)" error={form.formState.errors.powerRatingKw?.message}>
              <Input {...form.register('powerRatingKw')} type="number" step="0.1" />
            </Field>
            <Field label="Rate per kWh (₹)" error={form.formState.errors.ratePerUnit?.message}>
              <Input {...form.register('ratePerUnit')} type="number" step="0.1" />
            </Field>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="secondary" onClick={() => setStationModal(null)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createStation.isPending || updateStation.isPending}>
              {stationModal?.mode === 'edit' ? 'Save station' : 'Create station'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteStationId !== null}
        onClose={() => setDeleteStationId(null)}
        onConfirm={async () => {
          if (deleteStationId !== null) await deleteStation.mutateAsync(deleteStationId)
          setDeleteStationId(null)
        }}
        title="Delete charging station?"
        description="This permanently removes the hub record from station-service."
        loading={deleteStation.isPending}
      />
    </PageTransition>
  )
}
