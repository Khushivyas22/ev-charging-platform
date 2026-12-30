import { useEffect, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { cn } from '../../lib/format'
import { useApp } from '../../context/AppContext'

// ---- Motion presets ----
export const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function PageTransition({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// ---- Button ----
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'dark'
  size?: 'sm' | 'md' | 'lg'
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-[10px] transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A7A4B]/40 focus-visible:ring-offset-1 whitespace-nowrap'

  const variants = {
    primary: 'bg-[#0A7A4B] text-white hover:bg-[#08633D] active:scale-[0.985] shadow-xs',
    secondary:
      'bg-white text-[#111413] border border-[#E4E6E1] hover:border-[#CDD1C9] hover:bg-[#F6F7F4] active:scale-[0.985]',
    ghost: 'bg-transparent text-[#5C6460] hover:text-[#111413] hover:bg-[#E4E6E1]/50',
    danger: 'bg-[#FEE2E2] text-[#B91C1C] hover:bg-[#FECACA] active:scale-[0.985]',
    dark: 'bg-[#101513] text-white hover:bg-[#1E2723] active:scale-[0.985]',
  }

  const sizes = {
    sm: 'text-xs px-3 py-1.5 h-8',
    md: 'text-sm px-4 py-2 h-10',
    lg: 'text-sm px-5 py-2.5 h-11',
  }

  return (
    <button className={cn(base, variants[variant], sizes[size], className)} {...props}>
      {children}
    </button>
  )
}

// ---- Status Badge ----
export function StatusBadge({ status, showPulse = false }: { status?: string | null; showPulse?: boolean }) {
  const norm = (status ?? 'UNKNOWN').toUpperCase()
  let style = 'bg-[#F0F2EE] text-[#5C6460] border-[#E4E6E1]'
  let dot = 'bg-[#5C6460]'

  if (['AVAILABLE', 'PAID', 'CONFIRMED', 'UP'].includes(norm)) {
    style = 'bg-[#E9F4EE] text-[#0A7A4B] border-[#0A7A4B]/20'
    dot = 'bg-[#0A7A4B]'
  } else if (['IN_PROGRESS', 'CHARGING'].includes(norm)) {
    style = 'bg-[#0A7A4B] text-white border-[#0A7A4B]'
    dot = 'bg-[#86EFAC]'
  } else if (['BUSY', 'PENDING'].includes(norm)) {
    style = 'bg-[#FEF3C7] text-[#B45309] border-[#B45309]/20'
    dot = 'bg-[#B45309]'
  } else if (['MAINTENANCE', 'CANCELLED', 'DOWN', 'UNREACHABLE'].includes(norm)) {
    style = 'bg-[#FEE2E2] text-[#B91C1C] border-[#B91C1C]/20'
    dot = 'bg-[#B91C1C]'
  } else if (['COMPLETED'].includes(norm)) {
    style = 'bg-[#ECEFEA] text-[#3F4743] border-[#D9DDD7]'
    dot = 'bg-[#5C6460]'
  }

  const label = norm.replace(/_/g, ' ')
  const shouldPulse = showPulse && ['AVAILABLE', 'IN_PROGRESS', 'CHARGING'].includes(norm)

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border uppercase whitespace-nowrap',
        style,
      )}
    >
      <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', dot, shouldPulse && 'amp-live-dot')} />
      {label}
    </span>
  )
}

// ---- Form controls ----
export function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string
  error?: string
  hint?: string
  children: ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-[#3A423E] tracking-wide">{label}</label>
      {children}
      {error ? (
        <p className="text-xs text-[#B91C1C] font-medium">{error}</p>
      ) : hint ? (
        <p className="text-xs text-[#808884]">{hint}</p>
      ) : null}
    </div>
  )
}

const inputBase =
  'w-full rounded-[10px] border border-[#E4E6E1] bg-white px-3.5 py-2.5 text-sm text-[#111413] placeholder:text-[#8C9490] transition-colors focus:outline-none focus:border-[#0A7A4B] focus:ring-2 focus:ring-[#0A7A4B]/12 disabled:bg-[#F6F7F4] disabled:text-[#808884]'

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(inputBase, 'h-10', className)} {...props} />
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(inputBase, 'h-10 pr-8 cursor-pointer', className)} {...props}>
      {children}
    </select>
  )
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(inputBase, 'min-h-[88px] resize-y', className)} {...props} />
}

// ---- Modal ----
export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: ReactNode
  maxWidth?: string
}) {
  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#101513]/45 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            className={cn(
              'relative z-10 w-full bg-white rounded-2xl border border-[#E4E6E1] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col',
              maxWidth,
            )}
          >
            <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#E4E6E1]">
              <div>
                <h3 className="text-lg font-semibold text-[#111413] tracking-tight">{title}</h3>
                {subtitle && <p className="text-sm text-[#5C6460] mt-0.5">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[#5C6460] hover:text-[#111413] hover:bg-[#F0F2EE] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-6 py-5 overflow-y-auto">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

// ---- Slide-Over Drawer ----
export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: ReactNode
}) {
  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end no-print">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#101513]/40 backdrop-blur-[2px]"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
            className="relative z-10 w-full max-w-md bg-white h-full border-l border-[#E4E6E1] shadow-2xl flex flex-col"
          >
            <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#E4E6E1]">
              <div>
                <h3 className="text-lg font-semibold text-[#111413] tracking-tight">{title}</h3>
                {subtitle && <p className="text-sm text-[#5C6460] mt-0.5">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="p-1.5 rounded-lg text-[#5C6460] hover:text-[#111413] hover:bg-[#F0F2EE] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}

// ---- Confirm Dialog ----
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Delete',
  loading = false,
}: {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: string
  confirmLabel?: string
  loading?: boolean
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-sm">
      <p className="text-sm text-[#5C6460] leading-relaxed">{description}</p>
      <div className="flex items-center justify-end gap-2.5 mt-6">
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} disabled={loading}>
          {loading ? 'Removing…' : confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}

// ---- Empty State ----
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="bg-white border border-dashed border-[#D3D7D0] rounded-2xl p-10 text-center flex flex-col items-center justify-center">
      <div className="w-11 h-11 rounded-xl bg-[#F0F2EE] text-[#5C6460] flex items-center justify-center mb-3.5">
        {icon}
      </div>
      <h4 className="text-base font-semibold text-[#111413]">{title}</h4>
      <p className="text-sm text-[#5C6460] mt-1 max-w-sm">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

// ---- Skeleton ----
export function StationCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-[#E4E6E1] overflow-hidden animate-pulse">
      <div className="aspect-[16/10] bg-[#ECEFEA]" />
      <div className="p-5 space-y-3">
        <div className="h-4 w-2/3 bg-[#ECEFEA] rounded" />
        <div className="h-3 w-1/2 bg-[#F2F4F0] rounded" />
        <div className="flex justify-between pt-3 border-t border-[#F0F2EE]">
          <div className="h-4 w-16 bg-[#ECEFEA] rounded" />
          <div className="h-4 w-20 bg-[#ECEFEA] rounded" />
        </div>
      </div>
    </div>
  )
}

// ---- Toast Container ----
export function ToastViewport() {
  const { toasts, dismissToast } = useApp()

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-[60] flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none no-print">
      <AnimatePresence>
        {toasts.map((toast) => {
          const icon =
            toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-[#B91C1C] shrink-0 mt-0.5" />
            ) : toast.type === 'info' ? (
              <Info className="w-4 h-4 text-[#5C6460] shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#0A7A4B] shrink-0 mt-0.5" />
            )

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="pointer-events-auto bg-white border border-[#E4E6E1] shadow-lg rounded-xl px-4 py-3 flex items-start gap-3"
            >
              {icon}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#111413] leading-snug">{toast.title}</p>
                {toast.description && (
                  <p className="text-xs text-[#5C6460] mt-0.5 leading-snug">{toast.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="text-[#808884] hover:text-[#111413] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
