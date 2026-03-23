import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <div className="text-8xl font-bold text-brand-red mb-4">404</div>
      <h2 className="text-2xl font-bold text-white mb-3">Page Not Found</h2>
      <p className="text-gray-400 mb-8 max-w-sm">
        Oops! The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Link
        to="/"
        className="bg-brand-red text-white px-8 py-3 rounded-xl font-semibold hover:bg-red-700 transition-colors"
      >
        Go Home
      </Link>
    </div>
  )
}
