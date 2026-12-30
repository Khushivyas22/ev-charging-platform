import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AppProvider } from './context/AppContext'
import { AppShell } from './components/layout/AppShell'
import { ErrorBoundary } from './components/ui/ErrorBoundary'
import { ExploreStationsPage } from './pages/ExploreStationsPage'
import { StationDetailPage } from './pages/StationDetailPage'
import { BookingsSessionsPage } from './pages/BookingsSessionsPage'
import { BillingPage } from './pages/BillingPage'
import { GarageProfilePage } from './pages/GarageProfilePage'
import { FeedbackPage } from './pages/FeedbackPage'
import { DashboardPage } from './pages/DashboardPage'
import { SystemArchitecturePage } from './pages/SystemArchitecturePage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      refetchOnWindowFocus: false,
    },
  },
})

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])
  return null
}

function AnimatedRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<ExploreStationsPage />} />
        <Route path="/stations/:id" element={<StationDetailPage />} />
        <Route path="/bookings" element={<BookingsSessionsPage />} />
        <Route path="/billing" element={<BillingPage />} />
        <Route path="/garage" element={<GarageProfilePage />} />
        <Route path="/feedback" element={<FeedbackPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/system" element={<SystemArchitecturePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <AppProvider>
          <BrowserRouter>
            <ScrollToTop />
            <ErrorBoundary>
              <AppShell>
                <AnimatedRoutes />
              </AppShell>
            </ErrorBoundary>
          </BrowserRouter>
        </AppProvider>
      </MotionConfig>
    </QueryClientProvider>
  )
}
