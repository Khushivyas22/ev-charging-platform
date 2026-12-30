import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity,
  BarChart3,
  CalendarClock,
  CarFront,
  ChevronDown,
  MapPin,
  Network,
  ReceiptText,
  RefreshCw,
  Star,
  UserCheck,
  Wifi,
  WifiOff,
  Zap,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useAmpwayData } from '../../hooks/useAmpwayData'
import { cn, getInitials } from '../../lib/format'
import { EASE_OUT_EXPO, ToastViewport } from '../ui/Primitives'

const NAV_ITEMS = [
  { to: '/', label: 'Stations', icon: MapPin },
  { to: '/bookings', label: 'Bookings', icon: CalendarClock },
  { to: '/billing', label: 'Billing', icon: ReceiptText },
  { to: '/garage', label: 'Garage', icon: CarFront },
  { to: '/feedback', label: 'Reviews', icon: Star },
  { to: '/dashboard', label: 'Overview', icon: BarChart3 },
  { to: '/system', label: 'System', icon: Network },
]

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation()
  const { mode, setMode, backendOffline, setActiveUserId, resetDemoData } = useApp()
  const { users, activeUser } = useAmpwayData()
  const [profileOpen, setProfileOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  const isNavActive = (to: string) => {
    if (to === '/') return location.pathname === '/' || location.pathname.startsWith('/stations/')
    return location.pathname === to
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F4] text-[#111413]">
      {/* Non-intrusive offline fallback banner when Live mode cannot reach Spring Boot */}
      <AnimatePresence>
        {mode === 'live' && backendOffline && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
            className="bg-[#101513] text-white border-b border-white/10 overflow-hidden no-print"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <WifiOff className="w-3.5 h-3.5 text-[#FCD34D] shrink-0" />
                <span className="text-white/90">
                  Spring Boot microservices (<code className="font-mono-num text-white">:8081–8087</code>) aren&apos;t reachable right now.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMode('preview')}
                  className="px-3 py-1 rounded-full bg-[#0A7A4B] hover:bg-[#0C9159] text-white font-semibold transition-colors cursor-pointer"
                >
                  Open Demo Preview Mode
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-[#F6F7F4]/88 backdrop-blur-md border-b border-[#E4E6E1] no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-8 h-8 rounded-[9px] bg-[#101513] flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
              <Zap className="w-4 h-4 text-[#4ADE80]" strokeWidth={2.2} />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[17px] font-bold tracking-[-0.03em] text-[#111413]">Ampway</span>
              <span className="hidden sm:inline text-[10px] font-mono-num uppercase tracking-widest text-[#808884]">
                Grid
              </span>
            </div>
          </Link>

          {/* Desktop Center Nav with layoutId pill */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1 bg-white/80 p-1 rounded-full border border-[#E4E6E1]">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.to)
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    'relative px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-colors whitespace-nowrap',
                    active ? 'text-[#111413]' : 'text-[#5C6460] hover:text-[#111413]',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="ampway-active-nav"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 bg-[#F0F2EE] border border-[#DFE2DC] rounded-full shadow-2xs"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              )
            })}
          </nav>

          {/* Right Utilities: Data Mode Pill + Driver Profile Switcher */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMode(mode === 'live' ? 'preview' : 'live')}
              title="Toggle between live Spring Boot APIs and local Preview Mode"
              className={cn(
                'inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer',
                mode === 'preview'
                  ? 'bg-[#FEF3C7]/80 text-[#92400E] border-[#B45309]/25 hover:bg-[#FEF3C7]'
                  : backendOffline
                    ? 'bg-[#FEE2E2]/80 text-[#991B1B] border-[#B91C1C]/20 hover:bg-[#FEE2E2]'
                    : 'bg-[#E9F4EE] text-[#0A7A4B] border-[#0A7A4B]/20 hover:bg-[#D9EFE2]',
              )}
            >
              {mode === 'preview' ? (
                <>
                  <Activity className="w-3 h-3" />
                  <span className="hidden sm:inline">Preview Mode</span>
                  <span className="sm:hidden">Demo</span>
                </>
              ) : (
                <>
                  <Wifi className="w-3 h-3" />
                  <span className="hidden sm:inline">Live API</span>
                  <span className="sm:hidden">Live</span>
                </>
              )}
            </button>

            {/* Profile Switcher */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((o) => !o)}
                className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full bg-white border border-[#E4E6E1] hover:border-[#CDD1C9] transition-colors cursor-pointer"
                aria-expanded={profileOpen}
              >
                <span className="w-7 h-7 rounded-full bg-[#101513] text-white text-[11px] font-semibold flex items-center justify-center">
                  {getInitials(activeUser?.fullName)}
                </span>
                <span className="hidden md:block text-xs font-semibold text-[#111413] max-w-[100px] truncate">
                  {activeUser?.fullName?.split(' ')[0] ?? 'Driver'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#5C6460]" />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.97 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-2 w-64 bg-white border border-[#E4E6E1] rounded-2xl shadow-xl overflow-hidden z-50"
                  >
                    <div className="px-4 py-3 border-b border-[#F0F2EE]">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#808884]">
                        Active Driver Profile
                      </p>
                      <p className="text-sm font-semibold text-[#111413] mt-0.5 truncate">
                        {activeUser?.fullName ?? 'No driver loaded'}
                      </p>
                      <p className="text-xs text-[#5C6460] truncate">{activeUser?.city ?? 'user-service'}</p>
                    </div>

                    <div className="p-1.5 max-h-52 overflow-y-auto">
                      {users.map((u) => {
                        const selected = u.id === activeUser?.id
                        return (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => {
                              setActiveUserId(u.id)
                              setProfileOpen(false)
                            }}
                            className={cn(
                              'w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer',
                              selected
                                ? 'bg-[#E9F4EE] text-[#0A7A4B] font-semibold'
                                : 'text-[#3A423E] hover:bg-[#F6F7F4]',
                            )}
                          >
                            <span
                              className={cn(
                                'w-6 h-6 rounded-full text-[10px] font-semibold flex items-center justify-center shrink-0',
                                selected ? 'bg-[#0A7A4B] text-white' : 'bg-[#ECEFEA] text-[#3A423E]',
                              )}
                            >
                              {getInitials(u.fullName)}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate">{u.fullName}</p>
                              <p className="text-[11px] text-[#808884] truncate">{u.city}</p>
                            </div>
                            {selected && <UserCheck className="w-3.5 h-3.5 shrink-0" />}
                          </button>
                        )
                      })}
                    </div>

                    <div className="p-2 border-t border-[#F0F2EE] flex flex-col gap-1">
                      <Link
                        to="/garage"
                        onClick={() => setProfileOpen(false)}
                        className="px-3 py-2 rounded-xl text-xs font-medium text-[#111413] hover:bg-[#F6F7F4] transition-colors"
                      >
                        Manage Profile & EV Garage
                      </Link>
                      {mode === 'preview' && (
                        <button
                          type="button"
                          onClick={() => {
                            resetDemoData()
                            setProfileOpen(false)
                          }}
                          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-[#5C6460] hover:bg-[#F6F7F4] transition-colors cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          Reset Preview Seed Data
                        </button>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-24 lg:pb-12">{children}</main>

      {/* Minimal Footer */}
      <footer className="hidden lg:block border-t border-[#E4E6E1] bg-white/60 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between gap-4 text-xs text-[#5C6460]">
          <div className="flex items-center gap-2.5">
            <span className="font-semibold text-[#111413]">Ampway</span>
            <span>·</span>
            <span>EV Charging & Slot Booking Platform</span>
            <span>·</span>
            <span className="font-mono-num">8 Spring Boot Microservices</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/dashboard" className="hover:text-[#111413] transition-colors">
              Network Overview
            </Link>
            <Link to="/system" className="hover:text-[#111413] transition-colors">
              Service Topology
            </Link>
            <span
              className={cn(
                'font-medium',
                mode === 'preview'
                  ? 'text-[#B45309]'
                  : backendOffline
                    ? 'text-[#B91C1C]'
                    : 'text-[#0A7A4B]',
              )}
            >
              {mode === 'preview'
                ? 'Demo Preview Data'
                : backendOffline
                  ? 'Backend Unreachable'
                  : 'Live API Connected'}
            </span>
          </div>
        </div>
      </footer>

      {/* Mobile / Tablet Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E4E6E1] px-2 py-1.5 no-print"
      >
        <div className="grid grid-cols-5 gap-1">
          {[
            NAV_ITEMS[0],
            NAV_ITEMS[1],
            NAV_ITEMS[2],
            NAV_ITEMS[3],
            NAV_ITEMS[6],
          ].map((item) => {
            const Icon = item.icon
            const active = isNavActive(item.to)
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  'flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[10px] font-semibold transition-colors',
                  active ? 'text-[#0A7A4B] bg-[#E9F4EE]/70' : 'text-[#5C6460]',
                )}
              >
                <Icon className="w-4 h-4" strokeWidth={active ? 2.2 : 1.75} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>

      <ToastViewport />
    </div>
  )
}
