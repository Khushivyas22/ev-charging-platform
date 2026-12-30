import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Check, Plus, Printer, ReceiptText, Trash2, Zap } from 'lucide-react'
import { useAmpwayData, useAmpwayMutations } from '../hooks/useAmpwayData'
import { PAYMENT_MODES } from '../data/previewSeed'
import {
  formatDate,
  formatINR,
  formatShortDate,
  normalizeIsoDate,
  safeNum,
  todayIso,
} from '../lib/format'
import type { Billing } from '../types/models'
import {
  Button,
  ConfirmDialog,
  Drawer,
  EmptyState,
  Field,
  Input,
  Modal,
  PageTransition,
  Select,
  StatusBadge,
} from '../components/ui/Primitives'

export function BillingPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { bills, sessions, users, maps, activeUser } = useAmpwayData()
  const { createBill, updateBill, deleteBill } = useAmpwayMutations()

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedSessionId, setSelectedSessionId] = useState<string>('')
  const [selectedUserId, setSelectedUserId] = useState<string>('')
  const [totalAmount, setTotalAmount] = useState<string>('')
  const [paymentMode, setPaymentMode] = useState<string>('UPI')
  const [paymentStatus, setPaymentStatus] = useState<string>('PAID')

  const [receiptBill, setReceiptBill] = useState<Billing | null>(null)
  const [deleteId, setDeleteId] = useState<number | null>(null)

  const prefillAmountForSession = (sessionId: number) => {
    const sess = maps.sessionById.get(sessionId)
    if (!sess) return
    const station = maps.stationById.get(sess.stationId)
    const booking = maps.bookingById.get(sess.bookingId)
    if (station) {
      setTotalAmount((safeNum(sess.unitsConsumed) * safeNum(station.ratePerUnit)).toFixed(2))
    }
    if (booking) {
      setSelectedUserId(String(booking.userId))
    } else if (activeUser) {
      setSelectedUserId(String(activeUser.id))
    }
  }

  // Open pre-filled drawer when arriving from /bookings?sessionId=...
  useEffect(() => {
    const param = searchParams.get('sessionId')
    if (param && sessions.length > 0) {
      const idNum = Number(param)
      if (maps.sessionById.has(idNum)) {
        setSelectedSessionId(String(idNum))
        prefillAmountForSession(idNum)
        setDrawerOpen(true)
        setSearchParams({}, { replace: true })
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, sessions.length])

  const summary = useMemo(() => {
    const totalSpent = bills.reduce((sum, b) => sum + safeNum(b.totalAmount), 0)
    const paidCount = bills.filter((b) => (b.paymentStatus ?? '').toUpperCase() === 'PAID').length
    const pendingCount = bills.filter((b) => (b.paymentStatus ?? '').toUpperCase() === 'PENDING').length
    const totalKwh = sessions.reduce((sum, s) => sum + safeNum(s.unitsConsumed), 0)
    return { totalSpent, paidCount, pendingCount, totalKwh }
  }, [bills, sessions])

  const chartData = useMemo(() => {
    const byDate = new Map<string, number>()
    const normalizedBills = bills
      .map((b) => ({
        date: normalizeIsoDate(b.billingDate),
        amount: safeNum(b.totalAmount),
      }))
      .filter((b) => Boolean(b.date))
      .sort((a, b) => a.date.localeCompare(b.date))

    for (const bill of normalizedBills) {
      byDate.set(bill.date, (byDate.get(bill.date) ?? 0) + bill.amount)
    }
    return Array.from(byDate.entries()).map(([date, amount]) => ({
      date: formatShortDate(date),
      amount: Number(amount.toFixed(2)),
    }))
  }, [bills])

  const handleOpenNew = () => {
    const fallbackSession = sessions[0]
    if (fallbackSession) {
      setSelectedSessionId(String(fallbackSession.id))
      prefillAmountForSession(fallbackSession.id)
    } else if (activeUser) {
      setSelectedUserId(String(activeUser.id))
    }
    setPaymentMode('UPI')
    setPaymentStatus('PAID')
    setDrawerOpen(true)
  }

  const handleCreateBill = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedSessionId || !selectedUserId || !totalAmount) return
    await createBill.mutateAsync({
      userId: Number(selectedUserId),
      sessionId: Number(selectedSessionId),
      totalAmount: Math.max(0, Number(totalAmount) || 0),
      paymentMode,
      paymentStatus,
    })
    setDrawerOpen(false)
  }

  const handleMarkPaid = async (bill: Billing) => {
    await updateBill.mutateAsync({
      ...bill,
      paymentStatus: 'PAID',
    })
  }

  const receiptSession = receiptBill ? maps.sessionById.get(receiptBill.sessionId) : undefined
  const receiptStation = receiptSession ? maps.stationById.get(receiptSession.stationId) : undefined
  const receiptUser = receiptBill ? maps.userById.get(receiptBill.userId) : undefined

  return (
    <PageTransition className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono-num uppercase tracking-[0.16em] text-[#0A7A4B] font-semibold">
            Billing & Settlements
          </p>
          <h1 className="text-3xl font-bold tracking-[-0.025em] text-[#111413] mt-1">
            Invoices & Energy Receipts
          </h1>
          <p className="text-sm text-[#5C6460] mt-1">
            Per-kWh totals auto-calculated from charging sessions and station tariffs.
          </p>
        </div>
        <Button onClick={handleOpenNew} disabled={sessions.length === 0 || users.length === 0}>
          <Plus className="w-4 h-4" />
          Generate bill
        </Button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E4E6E1] rounded-2xl p-5">
          <p className="text-xs uppercase tracking-wider text-[#808884] font-medium">Total Billed</p>
          <p className="text-3xl font-bold font-mono-num text-[#111413] mt-2">
            {formatINR(summary.totalSpent)}
          </p>
          <p className="text-xs text-[#5C6460] mt-1">{bills.length} total invoices</p>
        </div>
        <div className="bg-white border border-[#E4E6E1] rounded-2xl p-5">
          <p className="text-xs uppercase tracking-wider text-[#808884] font-medium">Energy Charged</p>
          <p className="text-3xl font-bold font-mono-num text-[#111413] mt-2">
            {summary.totalKwh.toFixed(1)}
            <span className="text-base font-normal text-[#808884] ml-1.5">kWh</span>
          </p>
          <p className="text-xs text-[#5C6460] mt-1">Across {sessions.length} recorded sessions</p>
        </div>
        <div className="bg-white border border-[#E4E6E1] rounded-2xl p-5">
          <p className="text-xs uppercase tracking-wider text-[#808884] font-medium">Settlement Status</p>
          <div className="flex items-baseline gap-4 mt-2">
            <p className="text-3xl font-bold font-mono-num text-[#0A7A4B]">
              {summary.paidCount}
              <span className="text-xs font-sans font-medium text-[#5C6460] ml-1.5">Paid</span>
            </p>
            <p className="text-3xl font-bold font-mono-num text-[#B45309]">
              {summary.pendingCount}
              <span className="text-xs font-sans font-medium text-[#5C6460] ml-1.5">Pending</span>
            </p>
          </div>
          <p className="text-xs text-[#5C6460] mt-1">Real-time status from billing-service</p>
        </div>
      </div>

      {/* Spend Over Time Chart */}
      {chartData.length > 0 && (
        <div className="bg-white border border-[#E4E6E1] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-semibold text-[#111413]">Billing Activity by Date</h2>
              <p className="text-xs text-[#5C6460]">Daily invoiced charging spend (₹)</p>
            </div>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 4, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="#F0F2EE" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fill: '#808884', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#808884', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip
                  cursor={{ fill: '#F6F7F4' }}
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #E4E6E1',
                    boxShadow: '0 8px 24px -12px rgba(16,21,19,0.2)',
                    fontSize: 12,
                  }}
                  formatter={(value) => [formatINR(Number(value)), 'Billed']}
                />
                <Bar dataKey="amount" fill="#0A7A4B" radius={[8, 8, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Invoice Table */}
      {bills.length === 0 ? (
        <EmptyState
          icon={<ReceiptText className="w-5 h-5" />}
          title="No invoices recorded yet"
          description="Generate an invoice from any charging session to track payment mode and status."
          action={
            <Button onClick={handleOpenNew} disabled={sessions.length === 0}>
              Generate first bill
            </Button>
          }
        />
      ) : (
        <div className="bg-white border border-[#E4E6E1] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="border-b border-[#E4E6E1] bg-[#FAFAF8] text-[11px] uppercase tracking-wider text-[#808884] font-semibold">
                  <th className="px-5 py-3.5">Invoice</th>
                  <th className="px-5 py-3.5">Driver</th>
                  <th className="px-5 py-3.5">Station & Session</th>
                  <th className="px-5 py-3.5">Mode</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Amount</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F2EE] text-sm">
                {bills.map((bill) => {
                  const driver = maps.userById.get(bill.userId)
                  const session = maps.sessionById.get(bill.sessionId)
                  const station = session ? maps.stationById.get(session.stationId) : undefined

                  return (
                    <tr key={bill.id} className="hover:bg-[#FAFAF8] transition-colors">
                      <td className="px-5 py-4">
                        <p className="font-mono-num font-semibold text-[#111413]">INV-{String(bill.id).padStart(4, '0')}</p>
                        <p className="text-xs text-[#808884] font-mono-num">{formatDate(bill.billingDate)}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#111413]">
                          {driver?.fullName ?? `Driver #${bill.userId}`}
                        </p>
                        <p className="text-xs text-[#808884]">{driver?.city ?? ''}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#111413]">
                          {station?.stationName ?? `Session #${bill.sessionId}`}
                        </p>
                        <p className="text-xs text-[#808884] font-mono-num">
                          Session #{bill.sessionId}
                          {session ? ` · ${safeNum(session.unitsConsumed).toFixed(1)} kWh` : ''}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-xs font-mono-num font-medium bg-[#F0F2EE] text-[#3A423E] px-2.5 py-1 rounded-md">
                          {(bill.paymentMode ?? 'N/A').replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={bill.paymentStatus ?? 'PENDING'} />
                      </td>
                      <td className="px-5 py-4 text-right font-mono-num font-semibold text-[#111413]">
                        {formatINR(bill.totalAmount)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          {(bill.paymentStatus ?? '').toUpperCase() === 'PENDING' && (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => handleMarkPaid(bill)}
                            >
                              <Check className="w-3.5 h-3.5" />
                              Mark paid
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setReceiptBill(bill)}
                          >
                            <Printer className="w-3.5 h-3.5" />
                            Receipt
                          </Button>
                          <button
                            type="button"
                            aria-label={`Delete bill ${bill.id}`}
                            onClick={() => setDeleteId(bill.id)}
                            className="p-2 rounded-lg text-[#808884] hover:text-[#B91C1C] hover:bg-[#FEE2E2]/60 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Generate Bill Slide-Over Drawer */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Generate invoice"
        subtitle={`Billing date auto-sets server-side to ${formatDate(todayIso())}`}
      >
        <form onSubmit={handleCreateBill} className="space-y-5">
          <Field label="Charging session">
            <Select
              value={selectedSessionId}
              onChange={(e) => {
                setSelectedSessionId(e.target.value)
                prefillAmountForSession(Number(e.target.value))
              }}
              required
            >
              <option value="">Select session…</option>
              {sessions.map((s) => {
                const st = maps.stationById.get(s.stationId)
                return (
                  <option key={s.id} value={s.id}>
                    Session #{s.id} — {st?.stationName ?? `Station #${s.stationId}`} ({s.unitsConsumed} kWh)
                  </option>
                )
              })}
            </Select>
          </Field>

          <Field label="Driver">
            <Select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              required
            >
              <option value="">Select driver…</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.fullName} ({u.city})
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="Total amount (₹)"
            hint="Auto-calculated as unitsConsumed × station ratePerUnit. Editable before saving."
          >
            <Input
              type="number"
              step="0.01"
              min="0"
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
              required
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Payment mode">
              <Select value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)}>
                {PAYMENT_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m.replace(/_/g, ' ')}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Payment status">
              <Select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)}>
                <option value="PAID">PAID</option>
                <option value="PENDING">PENDING</option>
              </Select>
            </Field>
          </div>

          <div className="pt-4 border-t border-[#F0F2EE] flex justify-end gap-2.5">
            <Button type="button" variant="secondary" onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createBill.isPending}>
              {createBill.isPending ? 'Saving invoice…' : 'Save invoice'}
            </Button>
          </div>
        </form>
      </Drawer>

      {/* Print-Ready Receipt Modal */}
      <Modal
        open={Boolean(receiptBill)}
        onClose={() => setReceiptBill(null)}
        title="Energy Receipt"
        maxWidth="max-w-md"
      >
        {receiptBill && (
          <div>
            <div id="ampway-printable-receipt" className="bg-white rounded-2xl border border-[#E4E6E1] p-6 space-y-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#101513] flex items-center justify-center">
                    <Zap className="w-4 h-4 text-[#4ADE80]" />
                  </div>
                  <div>
                    <p className="font-bold text-[#111413] tracking-tight">Ampway Grid</p>
                    <p className="text-[11px] text-[#808884]">Tax Invoice & Energy Receipt</p>
                  </div>
                </div>
                <StatusBadge status={receiptBill.paymentStatus} />
              </div>

              <div className="border-y border-dashed border-[#D3D7D0] py-4 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#5C6460]">Invoice No.</span>
                  <span className="font-mono-num font-semibold text-[#111413]">
                    INV-{String(receiptBill.id).padStart(4, '0')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C6460]">Billing Date</span>
                  <span className="font-mono-num text-[#111413]">{formatDate(receiptBill.billingDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C6460]">Driver</span>
                  <span className="font-medium text-[#111413]">
                    {receiptUser?.fullName ?? `Driver #${receiptBill.userId}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C6460]">Station</span>
                  <span className="font-medium text-[#111413] text-right max-w-[200px]">
                    {receiptStation?.stationName ?? `Session #${receiptBill.sessionId}`}
                  </span>
                </div>
                {receiptSession && (
                  <div className="flex justify-between">
                    <span className="text-[#5C6460]">Energy Delivered</span>
                    <span className="font-mono-num text-[#111413]">
                      {safeNum(receiptSession.unitsConsumed).toFixed(1)} kWh ({safeNum(receiptSession.durationMinutes)} min)
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#5C6460]">Payment Mode</span>
                  <span className="font-mono-num text-[#111413]">
                    {(receiptBill.paymentMode ?? 'N/A').replace(/_/g, ' ')}
                  </span>
                </div>
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold text-[#5C6460]">Total Amount</span>
                <span className="text-2xl font-bold font-mono-num text-[#111413]">
                  {formatINR(receiptBill.totalAmount)}
                </span>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2.5 no-print">
              <Button variant="secondary" onClick={() => setReceiptBill(null)}>
                Close
              </Button>
              <Button onClick={() => window.print()}>
                <Printer className="w-4 h-4" />
                Print receipt
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={async () => {
          if (deleteId !== null) await deleteBill.mutateAsync(deleteId)
          setDeleteId(null)
        }}
        title="Delete invoice?"
        description="This removes the billing record permanently from billing-service."
        loading={deleteBill.isPending}
      />
    </PageTransition>
  )
}
