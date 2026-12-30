import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Database,
  GitBranch,
  RefreshCw,
  Server,
  ShieldCheck,
} from 'lucide-react'
import { pingService, SERVICE_TOPOLOGY } from '../api/services'
import type { ServiceHealth } from '../types/models'
import { cn } from '../lib/format'
import { Button, EASE_OUT_EXPO, PageTransition, StatusBadge } from '../components/ui/Primitives'

export function SystemArchitecturePage() {
  const [services, setServices] = useState<ServiceHealth[]>(SERVICE_TOPOLOGY)
  const [checking, setChecking] = useState(false)

  const runHealthCheck = async () => {
    setChecking(true)
    setServices((prev) => prev.map((s) => ({ ...s, status: 'checking' })))
    const results = await Promise.all(SERVICE_TOPOLOGY.map((svc) => pingService(svc)))
    setServices(results)
    setChecking(false)
  }

  const upCount = services.filter((s) => s.status === 'up').length
  const checkedAny = services.some((s) => s.status === 'up' || s.status === 'down')

  return (
    <PageTransition className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono-num uppercase tracking-[0.16em] text-[#0A7A4B] font-semibold">
            Engineering Architecture
          </p>
          <h1 className="text-3xl font-bold tracking-[-0.025em] text-[#111413] mt-1">
            8-Service Microservices Topology
          </h1>
          <p className="text-sm text-[#5C6460] mt-1 max-w-2xl">
            Spring Boot 4.2.1 (Java 21) services registered via Netflix Eureka, communicating through OpenFeign with isolated MySQL databases per service.
          </p>
        </div>

        <Button onClick={runHealthCheck} disabled={checking}>
          <RefreshCw className={cn('w-4 h-4', checking && 'animate-spin')} />
          {checking ? 'Pinging services…' : 'Check services'}
        </Button>
      </div>

      {/* Summary Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Services', value: '8', sub: '1 discovery + 7 domain APIs', icon: Server },
          { label: 'MySQL Databases', value: '7', sub: 'Database-per-service isolation', icon: Database },
          { label: 'Feign Call Links', value: '12', sub: 'Cross-service FK validation', icon: GitBranch },
          {
            label: 'Live Reachability',
            value: checkedAny ? `${upCount} / 8 Up` : 'Not checked',
            sub: checkedAny ? 'Measured via Vite dev proxy' : 'Click Check services to ping',
            icon: ShieldCheck,
          },
        ].map((card) => {
          const Icon = card.icon
          return (
            <div key={card.label} className="bg-white border border-[#E4E6E1] rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#808884] font-medium">
                {card.label}
                <Icon className="w-4 h-4 text-[#0A7A4B]" />
              </div>
              <p className="text-2xl font-bold font-mono-num text-[#111413] mt-2">{card.value}</p>
              <p className="text-xs text-[#5C6460] mt-1">{card.sub}</p>
            </div>
          )
        })}
      </div>

      {/* Clean Architectural Flow Diagram */}
      <section className="bg-white border border-[#E4E6E1] rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#111413]">Service Request & Discovery Flow</h2>
            <p className="text-xs text-[#5C6460]">
              Frontend routes through Vite proxy (CORS-free, gateway-ready via <code className="font-mono-num">VITE_API_BASE_URL</code>)
            </p>
          </div>
          <span className="text-[11px] font-mono-num px-3 py-1 rounded-full bg-[#F0F2EE] text-[#3A423E] w-fit">
            Eureka Registry · :8761
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-stretch">
          {[
            {
              tier: '01 · Core Entities',
              items: ['user-service :8081', 'station-service :8083'],
              note: 'No outbound Feign deps',
            },
            {
              tier: '02 · Assets',
              items: ['vehicle-service :8082'],
              note: 'Validates userId',
            },
            {
              tier: '03 · Booking & Energy',
              items: ['slot-booking-service :8084', 'charging-session-service :8085'],
              note: 'Validates user, vehicle, station, booking',
            },
            {
              tier: '04 · Settlement & Trust',
              items: ['billing-service :8086', 'feedback-service :8087'],
              note: 'Validates user, session, station',
            },
          ].map((col, idx) => (
            <div key={col.tier} className="relative flex flex-col">
              <div className="flex-1 rounded-2xl bg-[#FAFAF8] border border-[#E4E6E1] p-4 flex flex-col gap-3">
                <p className="text-[11px] font-mono-num font-semibold uppercase tracking-wider text-[#0A7A4B]">
                  {col.tier}
                </p>
                <div className="space-y-2 flex-1">
                  {col.items.map((item) => {
                    const [svcName, svcPort] = item.split(' ')
                    return (
                      <div
                        key={item}
                        className="bg-white border border-[#E4E6E1] rounded-xl px-3 py-2.5 text-[11px] font-mono-num font-medium text-[#111413] flex items-center justify-between gap-2 whitespace-nowrap"
                      >
                        <span className="truncate">{svcName}</span>
                        <span className="text-[#0A7A4B] shrink-0">{svcPort}</span>
                      </div>
                    )
                  })}
                </div>
                <p className="text-[11px] text-[#808884]">{col.note}</p>
              </div>
              {idx < 3 && (
                <ArrowRight className="hidden md:block w-4 h-4 text-[#9FA6A1] absolute -right-3 top-1/2 -translate-y-1/2 z-10" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Detailed Service Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {services.map((svc, idx) => (
          <motion.article
            key={svc.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.03, ease: EASE_OUT_EXPO }}
            className="bg-white border border-[#E4E6E1] rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-[#CDD1C9] transition-colors"
          >
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <span className="font-mono-num text-xs font-semibold text-[#111413]">:{svc.port}</span>
                {svc.status === 'idle' ? (
                  <span className="text-[10px] font-mono-num uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F0F2EE] text-[#808884]">
                    Ready
                  </span>
                ) : svc.status === 'checking' ? (
                  <span className="text-[10px] font-mono-num uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309]">
                    Checking
                  </span>
                ) : (
                  <StatusBadge status={svc.status === 'up' ? 'UP' : 'UNREACHABLE'} showPulse />
                )}
              </div>

              <div>
                <h3 className="text-sm font-bold font-mono-num text-[#111413]">{svc.name}</h3>
                <p className="text-xs text-[#5C6460] mt-0.5">{svc.role}</p>
              </div>
            </div>

            <div className="space-y-2 pt-3 border-t border-[#F0F2EE] text-[11px]">
              <div className="flex justify-between gap-2">
                <span className="text-[#808884]">Proxy</span>
                <code className="font-mono-num text-[#111413] truncate">{svc.proxyPath}</code>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#808884]">Database</span>
                <code className="font-mono-num text-[#111413] truncate">{svc.dbName}</code>
              </div>
              {svc.dependencies.length > 0 && (
                <div className="pt-1">
                  <span className="text-[#808884] block mb-1">OpenFeign →</span>
                  <div className="flex flex-wrap gap-1">
                    {svc.dependencies.map((dep) => (
                      <span
                        key={dep}
                        className="font-mono-num text-[10px] bg-[#F0F2EE] text-[#3A423E] px-1.5 py-0.5 rounded"
                      >
                        {dep.replace('-service', '')}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {svc.status !== 'idle' && svc.status !== 'checking' && (
                <div className="flex justify-between gap-2 pt-1 text-[#5C6460] font-mono-num">
                  <span>{svc.detail}</span>
                  {svc.latencyMs !== null && <span>{svc.latencyMs}ms</span>}
                </div>
              )}
            </div>
          </motion.article>
        ))}
      </div>
    </PageTransition>
  )
}
