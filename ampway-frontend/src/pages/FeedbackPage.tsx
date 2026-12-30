import { useMemo, useState } from 'react'
import { MessageSquarePlus, Star, Trash2 } from 'lucide-react'
import { useAmpwayData, useAmpwayMutations } from '../hooks/useAmpwayData'
import { cn, formatDate, getInitials, todayIso } from '../lib/format'
import {
  Button,
  ConfirmDialog,
  Drawer,
  EmptyState,
  Field,
  PageTransition,
  Select,
  Textarea,
} from '../components/ui/Primitives'

export function FeedbackPage() {
  const { feedbacks, sessions, users, maps, activeUser } = useAmpwayData()
  const { createFeedback, deleteFeedback } = useAmpwayMutations()

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedSessionId, setSelectedSessionId] = useState('')
  const [selectedUserId, setSelectedUserId] = useState('')
  const [rating, setRating] = useState(5)
  const [comments, setComments] = useState('')
  const [deleteId, setDeleteId] = useState<number | null>(null)

  const stats = useMemo(() => {
    const total = feedbacks.length
    const avg = total > 0 ? feedbacks.reduce((sum, f) => sum + f.rating, 0) / total : 0
    const buckets = [5, 4, 3, 2, 1].map((stars) => {
      const count = feedbacks.filter((f) => f.rating === stars).length
      return { stars, count, pct: total > 0 ? (count / total) * 100 : 0 }
    })
    return { total, avg, buckets }
  }, [feedbacks])

  const openDrawer = () => {
    const defaultSession = sessions[0]
    setSelectedSessionId(defaultSession ? String(defaultSession.id) : '')
    setSelectedUserId(activeUser ? String(activeUser.id) : users[0] ? String(users[0].id) : '')
    setRating(5)
    setComments('')
    setDrawerOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const sess = maps.sessionById.get(Number(selectedSessionId))
    if (!sess || !selectedUserId || !comments.trim()) return

    await createFeedback.mutateAsync({
      userId: Number(selectedUserId),
      stationId: sess.stationId,
      sessionId: sess.id,
      rating,
      comments: comments.trim(),
    })
    setDrawerOpen(false)
  }

  return (
    <PageTransition className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono-num uppercase tracking-[0.16em] text-[#0A7A4B] font-semibold">
            Verified Community
          </p>
          <h1 className="text-3xl font-bold tracking-[-0.025em] text-[#111413] mt-1">
            Station Reviews & Feedback
          </h1>
          <p className="text-sm text-[#5C6460] mt-1">
            Ratings tied to completed charging sessions via <code className="font-mono-num">feedback-service</code>.
          </p>
        </div>
        <Button onClick={openDrawer} disabled={sessions.length === 0 || users.length === 0}>
          <MessageSquarePlus className="w-4 h-4" />
          Leave a review
        </Button>
      </div>

      {/* Rating Summary */}
      <div className="bg-white border border-[#E4E6E1] rounded-3xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-4 text-center md:text-left md:border-r md:border-[#F0F2EE] md:pr-6">
          <p className="text-5xl font-bold font-mono-num text-[#111413]">
            {stats.avg > 0 ? stats.avg.toFixed(1) : '—'}
          </p>
          <div className="flex items-center justify-center md:justify-start gap-1 mt-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star
                key={i}
                className={cn(
                  'w-4 h-4',
                  i <= Math.round(stats.avg)
                    ? 'text-[#0A7A4B] fill-[#0A7A4B]'
                    : 'text-[#D3D7D0]',
                )}
              />
            ))}
          </div>
          <p className="text-xs text-[#5C6460] mt-2">
            Based on {stats.total} verified session review{stats.total === 1 ? '' : 's'}
          </p>
        </div>

        <div className="md:col-span-8 space-y-2.5">
          {stats.buckets.map((bucket) => (
            <div key={bucket.stars} className="flex items-center gap-3 text-xs">
              <span className="w-12 font-mono-num font-medium text-[#3A423E] flex items-center gap-1">
                {bucket.stars} <Star className="w-3 h-3 text-[#808884]" />
              </span>
              <div className="flex-1 h-2 bg-[#F0F2EE] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0A7A4B] rounded-full transition-all duration-500"
                  style={{ width: `${bucket.pct}%` }}
                />
              </div>
              <span className="w-8 text-right font-mono-num text-[#808884]">{bucket.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Review Feed */}
      {feedbacks.length === 0 ? (
        <EmptyState
          icon={<Star className="w-5 h-5" />}
          title="No reviews submitted yet"
          description="Share charging speed, bay cleanliness, and reliability notes after a session."
          action={
            <Button onClick={openDrawer} disabled={sessions.length === 0}>
              Write first review
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {feedbacks.map((fb) => {
            const author = maps.userById.get(fb.userId)
            const station = maps.stationById.get(fb.stationId)
            return (
              <article
                key={fb.id}
                className="bg-white border border-[#E4E6E1] rounded-2xl p-6 flex flex-col justify-between gap-4 hover:border-[#CDD1C9] transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#F0F2EE] text-[#111413] text-xs font-bold flex items-center justify-center shrink-0">
                        {getInitials(author?.fullName)}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#111413]">
                          {author?.fullName ?? `Driver #${fb.userId}`}
                        </p>
                        <p className="text-xs text-[#5C6460]">
                          {station?.stationName ?? `Station #${fb.stationId}`}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-label={`Delete review ${fb.id}`}
                      onClick={() => setDeleteId(fb.id)}
                      className="p-1.5 rounded-lg text-[#808884] hover:text-[#B91C1C] hover:bg-[#FEE2E2]/60 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star
                        key={i}
                        className={cn(
                          'w-3.5 h-3.5',
                          i <= fb.rating ? 'text-[#0A7A4B] fill-[#0A7A4B]' : 'text-[#D3D7D0]',
                        )}
                      />
                    ))}
                  </div>

                  <p className="text-sm text-[#3A423E] leading-relaxed">{fb.comments}</p>
                </div>

                <div className="pt-3 border-t border-[#F0F2EE] flex items-center justify-between text-xs text-[#808884] font-mono-num">
                  <span>Verified Session #{fb.sessionId}</span>
                  <span>{formatDate(fb.feedbackDate)}</span>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* Leave Review Drawer */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Leave a station review"
        subtitle={`Feedback date auto-sets to ${formatDate(todayIso())}`}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <Field label="Charging session">
            <Select
              value={selectedSessionId}
              onChange={(e) => setSelectedSessionId(e.target.value)}
              required
            >
              <option value="">Select session…</option>
              {sessions.map((s) => {
                const st = maps.stationById.get(s.stationId)
                return (
                  <option key={s.id} value={s.id}>
                    Session #{s.id} — {st?.stationName ?? `Station #${s.stationId}`}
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
                  {u.fullName}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Rating">
            <div className="flex items-center gap-2 pt-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  className={cn(
                    'w-10 h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer',
                    value <= rating
                      ? 'bg-[#E9F4EE] border-[#0A7A4B] text-[#0A7A4B]'
                      : 'bg-white border-[#E4E6E1] text-[#808884]',
                  )}
                  aria-label={`Rate ${value} stars`}
                >
                  <Star className={cn('w-4 h-4', value <= rating && 'fill-[#0A7A4B]')} />
                </button>
              ))}
              <span className="ml-2 text-sm font-mono-num font-semibold text-[#111413]">
                {rating}/5
              </span>
            </div>
          </Field>

          <Field label="Comments">
            <Textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="How was charging speed, cable access, and bay upkeep?"
              required
            />
          </Field>

          <div className="pt-4 border-t border-[#F0F2EE] flex justify-end gap-2.5">
            <Button type="button" variant="secondary" onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createFeedback.isPending}>
              {createFeedback.isPending ? 'Submitting…' : 'Submit review'}
            </Button>
          </div>
        </form>
      </Drawer>

      <ConfirmDialog
        open={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={async () => {
          if (deleteId !== null) await deleteFeedback.mutateAsync(deleteId)
          setDeleteId(null)
        }}
        title="Delete review?"
        description="This permanently removes the review from feedback-service."
        loading={deleteFeedback.isPending}
      />
    </PageTransition>
  )
}
