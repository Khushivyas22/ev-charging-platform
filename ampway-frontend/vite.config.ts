import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  const target = (key: string, fallback: string) => env[key] || fallback

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      host: true,
      allowedHosts: true,
      fs: { strict: false },
      proxy: {
        '/api/eureka': {
          target: target('VITE_EUREKA_URL', 'http://localhost:8761'),
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/eureka/, ''),
        },
        '/api/users': {
          target: target('VITE_USER_SERVICE_URL', 'http://localhost:8081'),
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/users/, '/users'),
        },
        '/api/vehicles': {
          target: target('VITE_VEHICLE_SERVICE_URL', 'http://localhost:8082'),
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/vehicles/, '/vehicles'),
        },
        '/api/stations': {
          target: target('VITE_STATION_SERVICE_URL', 'http://localhost:8083'),
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/stations/, '/stations'),
        },
        '/api/slot-bookings': {
          target: target('VITE_BOOKING_SERVICE_URL', 'http://localhost:8084'),
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/slot-bookings/, '/slot-bookings'),
        },
        '/api/sessions': {
          target: target('VITE_SESSION_SERVICE_URL', 'http://localhost:8085'),
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/sessions/, '/sessions'),
        },
        '/api/bills': {
          target: target('VITE_BILLING_SERVICE_URL', 'http://localhost:8086'),
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/bills/, '/bills'),
        },
        '/api/feedbacks': {
          target: target('VITE_FEEDBACK_SERVICE_URL', 'http://localhost:8087'),
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/feedbacks/, '/feedbacks'),
        },
      },
    },
  }
})
