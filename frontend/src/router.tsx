import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import ProtectedRoute from '@/components/auth/ProtectedRoute'
import AdminRoute from '@/components/auth/AdminRoute'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import ErrorBoundary from '@/components/common/ErrorBoundary'

const HomePage = lazy(() => import('@/pages/HomePage'))
const MovieDetailPage = lazy(() => import('@/pages/MovieDetailPage'))
const ShowtimeSelectionPage = lazy(() => import('@/pages/ShowtimeSelectionPage'))
const SeatSelectionPage = lazy(() => import('@/pages/SeatSelectionPage'))
const BookingConfirmPage = lazy(() => import('@/pages/BookingConfirmPage'))
const PaymentPage = lazy(() => import('@/pages/PaymentPage'))
const BookingHistoryPage = lazy(() => import('@/pages/BookingHistoryPage'))
const LoginPage = lazy(() => import('@/pages/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/RegisterPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))
const AdminMoviesPage = lazy(() => import('@/pages/admin/AdminMoviesPage'))
const AdminTheatresPage = lazy(() => import('@/pages/admin/AdminTheatresPage'))
const AdminShowtimesPage = lazy(() => import('@/pages/admin/AdminShowtimesPage'))

const wrap = (element: ReactNode) => (
  <ErrorBoundary>
    <Suspense fallback={<LoadingSpinner size="lg" className="py-20" />}>{element}</Suspense>
  </ErrorBoundary>
)

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: wrap(<HomePage />) },
      { path: '/movies/:id', element: wrap(<MovieDetailPage />) },
      { path: '/movies/:id/book', element: wrap(<ShowtimeSelectionPage />) },
      { path: '/auth/login', element: wrap(<LoginPage />) },
      { path: '/auth/register', element: wrap(<RegisterPage />) },
      {
        element: <ProtectedRoute />,
        children: [
          { path: '/movies/:id/book/:showtimeId/seats', element: wrap(<SeatSelectionPage />) },
          { path: '/booking/confirm', element: wrap(<BookingConfirmPage />) },
          { path: '/booking/payment', element: wrap(<PaymentPage />) },
          { path: '/bookings', element: wrap(<BookingHistoryPage />) },
        ],
      },
      {
        element: <AdminRoute />,
        children: [
          { path: '/admin/movies', element: wrap(<AdminMoviesPage />) },
          { path: '/admin/theatres', element: wrap(<AdminTheatresPage />) },
          { path: '/admin/showtimes', element: wrap(<AdminShowtimesPage />) },
        ],
      },
      { path: '*', element: wrap(<NotFoundPage />) },
    ],
  },
])
