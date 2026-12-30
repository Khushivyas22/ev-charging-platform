import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  PlugZap,
  Search,
  SlidersHorizontal,
  Star,
  Zap,
} from 'lucide-react'
import { useAmpwayData } from '../hooks/useAmpwayData'
import { CHARGER_TYPES } from '../data/previewSeed'
import { cn, formatINR, getStationImage } from '../lib/format'
import {
  Button,
  EASE_OUT_EXPO,
  EmptyState,
  PageTransition,
  StationCardSkeleton,
  StatusBadge,
} from '../components/ui/Primitives'
import { useApp } from '../context/AppContext'

type SortOption = 'rating' | 'power' | 'rate'

export function ExploreStationsPage() {
  const { stations, feedbacks, maps, isLoading, anyNetworkError } = useAmpwayData()
  const { mode, setMode } = useApp()

  const [query, setQuery] = useState('')
  const [chargerFilter, setChargerFilter] = useState<string>('ALL')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [sortBy, setSortBy] = useState<SortOption>('power')

  const heroRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const heroImageScale = useTransform(scrollYProgress, [0, 1], [1, 1.08])
  const heroImageY = useTransform(scrollYProgress, [0, 1], ['0%', '8%'])

  const networkStats = useMemo(() => {
    const availableCount = stations.filter((s) => (s.status ?? '').toUpperCase() === 'AVAILABLE').length
    const maxKw = stations.reduce((max, s) => Math.max(max, Number(s.powerRatingKw) || 0), 0)
    const avgRating =
      feedbacks.length > 0
        ? feedbacks.reduce((sum, f) => sum + (Number(f.rating) || 0), 0) / feedbacks.length
        : 0
    return {
      total: stations.length,
      availableCount,
      maxKw,
      avgRating,
    }
  }, [stations, feedbacks])

  const filteredStations = useMemo(() => {
    const q = query.trim().toLowerCase()
    return stations
      .filter((s) => {
        if (q && !`${s.stationName ?? ''} ${s.location ?? ''} ${s.chargerType ?? ''}`.toLowerCase().includes(q)) {
          return false
        }
        if (chargerFilter !== 'ALL' && (s.chargerType ?? '').toLowerCase() !== chargerFilter.toLowerCase()) {
          return false
        }
        if (statusFilter !== 'ALL' && (s.status ?? '').toUpperCase() !== statusFilter) {
          return false
        }
        return true
      })
      .sort((a, b) => {
        if (sortBy === 'power') return b.powerRatingKw - a.powerRatingKw
        if (sortBy === 'rate') return a.ratePerUnit - b.ratePerUnit
        const ra = maps.ratingByStation.get(a.id)?.avg ?? 0
        const rb = maps.ratingByStation.get(b.id)?.avg ?? 0
        return rb - ra
      })
  }, [stations, query, chargerFilter, statusFilter, sortBy, maps.ratingByStation])

  const scrollToStations = () => {
    document.getElementById('station-directory')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <PageTransition>
      {/* Editorial Full-Bleed Hero */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-[#101513] text-white min-h-[540px] lg:min-h-[600px] flex flex-col justify-between"
      >
        <motion.div
          style={{ scale: heroImageScale, y: heroImageY }}
          className="absolute inset-0 will-change-transform"
        >
          <img
            src="/images/hero-hub.jpg"
            alt="Ampway architectural EV fast-charging hub at golden hour dusk"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#101513]/88 via-[#101513]/52 to-[#101513]/18" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101513]/80 via-transparent to-[#101513]/30" />
        </motion.div>

        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 lg:pt-24 pb-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
            className="max-w-2xl"
          >
            <p className="text-xs font-mono-num uppercase tracking-[0.2em] text-[#86EFAC] mb-4">
              Ampway Charging Network
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-[-0.035em] leading-[1.06] text-white">
              Precision fast charging, reserved on your schedule.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-white/78 leading-relaxed max-w-xl">
              Discover high-output DC hubs, lock in a verified bay for your electric vehicle, track session energy, and settle transparent per-kWh invoices.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button size="lg" onClick={scrollToStations} className="rounded-full px-6">
                Find a charger
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Link
                to="/system"
                className="inline-flex items-center gap-2 px-5 h-11 rounded-full text-sm font-medium text-white border border-white/25 hover:bg-white/10 transition-colors"
              >
                Explore architecture
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Calm Floating Telemetry Strip */}
        <div className="relative z-10 border-t border-white/12 bg-[#101513]/58 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-white/60">Available Hubs</p>
              <p className="mt-1 text-xl font-semibold font-mono-num text-white">
                {networkStats.availableCount}
                <span className="text-white/45 text-sm font-normal"> / {networkStats.total}</span>
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-white/60">Peak Output</p>
              <p className="mt-1 text-xl font-semibold font-mono-num text-white">
                {networkStats.maxKw || 0} <span className="text-white/55 text-sm font-normal">kW</span>
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-white/60">Driver Rating</p>
              <p className="mt-1 text-xl font-semibold font-mono-num text-white flex items-center gap-1.5">
                {networkStats.avgRating > 0 ? networkStats.avgRating.toFixed(1) : '—'}
                <Star className="w-4 h-4 text-[#86EFAC] fill-[#86EFAC]" />
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-white/60">Connector Support</p>
              <p className="mt-1 text-sm font-medium text-white/90 pt-1">CCS2 · Type 2 AC · CHAdeMO</p>
            </div>
          </div>
        </div>
      </section>

      {/* Station Directory */}
      <section id="station-directory" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-xs font-mono-num uppercase tracking-[0.16em] text-[#0A7A4B] font-semibold">
              Station Directory
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[#111413] mt-1">
              Find a charging station
            </h2>
          </div>
          <p className="text-sm text-[#5C6460]">
            Showing <span className="font-mono-num font-semibold text-[#111413]">{filteredStations.length}</span> of{' '}
            <span className="font-mono-num">{stations.length}</span> stations
          </p>
        </div>

        {/* Clean Horizontal Filter Bar */}
        <div className="bg-white border border-[#E4E6E1] rounded-2xl p-3 mb-8 flex flex-col lg:flex-row items-stretch lg:items-center gap-3 shadow-2xs">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-[#808884] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by hub name, area, or city…"
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-[#F6F7F4] border border-transparent text-sm text-[#111413] placeholder:text-[#808884] focus:outline-none focus:bg-white focus:border-[#0A7A4B] transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Charger type pills */}
            <div className="flex items-center gap-1 bg-[#F6F7F4] p-1 rounded-xl">
              {['ALL', ...CHARGER_TYPES].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setChargerFilter(type)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                    chargerFilter === type
                      ? 'bg-white text-[#111413] shadow-2xs border border-[#E4E6E1]'
                      : 'text-[#5C6460] hover:text-[#111413]',
                  )}
                >
                  {type === 'ALL' ? 'All plugs' : type}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by availability status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 px-3 rounded-xl border border-[#E4E6E1] bg-white text-xs font-medium text-[#111413] focus:outline-none focus:border-[#0A7A4B] cursor-pointer"
            >
              <option value="ALL">All statuses</option>
              <option value="AVAILABLE">Available</option>
              <option value="BUSY">Busy</option>
              <option value="MAINTENANCE">Maintenance</option>
            </select>

            <div className="relative flex items-center">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#5C6460] absolute left-3 pointer-events-none" />
              <select
                aria-label="Sort stations"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-10 pl-8 pr-3 rounded-xl border border-[#E4E6E1] bg-white text-xs font-medium text-[#111413] focus:outline-none focus:border-[#0A7A4B] cursor-pointer"
              >
                <option value="power">Highest power (kW)</option>
                <option value="rate">Lowest rate (₹/kWh)</option>
                <option value="rating">Top rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Station Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <StationCardSkeleton key={n} />
            ))}
          </div>
        ) : mode === 'live' && anyNetworkError && stations.length === 0 ? (
          <EmptyState
            icon={<Zap className="w-5 h-5" />}
            title="Start your Spring Boot microservices or explore Preview Mode"
            description="No response from station-service on localhost:8083. Switch to Preview Mode to explore the complete interactive EV network with realistic seeded data."
            action={
              <Button onClick={() => setMode('preview')}>
                Switch to Demo Preview Mode
                <ArrowRight className="w-4 h-4" />
              </Button>
            }
          />
        ) : filteredStations.length === 0 ? (
          <EmptyState
            icon={<MapPin className="w-5 h-5" />}
            title="No stations match those filters"
            description="Try clearing your search query or viewing all connector types and availability statuses."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setQuery('')
                  setChargerFilter('ALL')
                  setStatusFilter('ALL')
                }}
              >
                Reset filters
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStations.map((station, index) => {
              const rating = maps.ratingByStation.get(station.id)
              const img = getStationImage(station)

              return (
                <motion.article
                  key={station.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.25), ease: EASE_OUT_EXPO }}
                  className="group bg-white rounded-2xl border border-[#E4E6E1] overflow-hidden flex flex-col hover:border-[#CDD1C9] hover:shadow-[0_14px_34px_-18px_rgba(16,21,19,0.22)] transition-all duration-300"
                >
                  <Link to={`/stations/${station.id}`} className="relative aspect-[16/10] overflow-hidden bg-[#ECEFEA] block">
                    <img
                      src={img}
                      alt={station.stationName}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      loading="eager"
                      onError={(e) => {
                        e.currentTarget.style.opacity = '0'
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#101513]/45 via-transparent to-transparent" />
                    <div className="absolute top-3.5 left-3.5">
                      <StatusBadge status={station.status} showPulse />
                    </div>
                    <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-[#101513]/65 backdrop-blur-sm px-2.5 py-1 rounded-full border border-white/15">
                        <PlugZap className="w-3.5 h-3.5 text-[#86EFAC]" />
                        {station.chargerType}
                      </span>
                      {rating && (
                        <span className="inline-flex items-center gap-1 text-xs font-mono-num font-semibold bg-[#101513]/65 backdrop-blur-sm px-2.5 py-1 rounded-full border border-white/15">
                          <Star className="w-3 h-3 text-[#FCD34D] fill-[#FCD34D]" />
                          {rating.avg.toFixed(1)}
                          <span className="text-white/60 font-normal">({rating.count})</span>
                        </span>
                      )}
                    </div>
                  </Link>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex-1">
                      <Link to={`/stations/${station.id}`}>
                        <h3 className="text-[17px] font-semibold tracking-tight text-[#111413] group-hover:text-[#0A7A4B] transition-colors">
                          {station.stationName}
                        </h3>
                      </Link>
                      <p className="mt-1 text-xs text-[#5C6460] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#808884] shrink-0" />
                        <span className="truncate">{station.location}</span>
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#F0F2EE] flex items-end justify-between gap-3">
                      <div className="flex items-center gap-5">
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-[#808884]">Power</p>
                          <p className="text-sm font-semibold font-mono-num text-[#111413] mt-0.5">
                            {station.powerRatingKw} kW
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-[#808884]">Tariff</p>
                          <p className="text-sm font-semibold font-mono-num text-[#111413] mt-0.5">
                            {formatINR(station.ratePerUnit)}
                            <span className="text-[#808884] font-normal text-xs">/kWh</span>
                          </p>
                        </div>
                      </div>

                      <Link to={`/stations/${station.id}`}>
                        <Button size="sm" variant={station.status === 'MAINTENANCE' ? 'secondary' : 'primary'}>
                          {station.status === 'MAINTENANCE' ? 'Details' : 'Book slot'}
                        </Button>
                      </Link>
                    </div>
                  </div>
                </motion.article>
              )
            })}
          </div>
        )}
      </section>

      {/* Architectural Editorial Feature Band */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 sm:mt-20">
        <div className="bg-white border border-[#E4E6E1] rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-[340px]">
            <img
              src="/images/connector-closeup.jpg"
              alt="Close-up of a CCS2 EV fast-charging connector with soft emerald status ring"
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>
          <div className="lg:col-span-6 p-8 sm:p-10 lg:p-12 flex flex-col justify-center">
            <p className="text-xs font-mono-num uppercase tracking-[0.16em] text-[#0A7A4B] font-semibold">
              Built on Microservices
            </p>
            <h3 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[#111413] mt-2">
              Eight decoupled Spring Boot services, one seamless driver flow.
            </h3>
            <p className="text-sm sm:text-base text-[#5C6460] mt-3 leading-relaxed">
              Every reservation, charging session, invoice, and station rating routes through dedicated Spring Boot services registered in Eureka with cross-service OpenFeign validation and isolated MySQL databases.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/bookings">
                <Button variant="dark">View bookings & sessions</Button>
              </Link>
              <Link to="/system">
                <Button variant="secondary">Inspect 8-service topology</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  )
}
