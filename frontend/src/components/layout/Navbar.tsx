import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { useLogout } from '@/hooks/useAuth'

export default function Navbar() {
  const { user, isAuthenticated } = useAuthStore()
  const logout = useLogout()
  const navigate = useNavigate()
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [adminMenuOpen, setAdminMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => void navigate('/'),
    })
  }

  const handleSearch = (e: FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      void navigate(`/movies/search?q=${encodeURIComponent(searchQuery)}`)
    }
  }

  return (
    <nav className="bg-brand-dark border-b border-gray-800 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link to="/" className="text-brand-red font-bold text-xl shrink-0">
            BookMyShow
          </Link>

          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1 max-w-md">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search movies..."
              className="w-full bg-gray-800 text-white px-4 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-red placeholder-gray-500"
            />
          </form>

          {/* Nav Links + Auth */}
          <div className="flex items-center gap-4">
            <Link to="/" className="text-gray-300 hover:text-white text-sm transition-colors hidden md:block">
              Home
            </Link>

            {isAuthenticated && (
              <Link to="/bookings" className="text-gray-300 hover:text-white text-sm transition-colors hidden md:block">
                My Bookings
              </Link>
            )}

            {/* Admin menu */}
            {user?.role === 'ADMIN' && (
              <div className="relative">
                <button
                  onClick={() => setAdminMenuOpen(!adminMenuOpen)}
                  className="text-gray-300 hover:text-white text-sm transition-colors flex items-center gap-1"
                >
                  Admin
                  <span className="text-xs">&#9660;</span>
                </button>
                {adminMenuOpen && (
                  <div className="absolute right-0 mt-2 w-40 bg-gray-800 rounded-lg shadow-xl border border-gray-700 overflow-hidden">
                    <Link
                      to="/admin/movies"
                      onClick={() => setAdminMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                    >
                      Movies
                    </Link>
                    <Link
                      to="/admin/theatres"
                      onClick={() => setAdminMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                    >
                      Theatres
                    </Link>
                    <Link
                      to="/admin/showtimes"
                      onClick={() => setAdminMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                    >
                      Showtimes
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Auth buttons */}
            {!isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/auth/login"
                  className="text-gray-300 hover:text-white text-sm transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/auth/register"
                  className="bg-brand-red text-white text-sm px-4 py-1.5 rounded-lg hover:bg-red-700 transition-colors"
                >
                  Register
                </Link>
              </div>
            ) : (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 text-sm text-gray-300 hover:text-white transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-brand-red flex items-center justify-center text-white text-xs font-bold">
                    {user?.name?.[0]?.toUpperCase()}
                  </div>
                  <span className="hidden md:block">{user?.name}</span>
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-44 bg-gray-800 rounded-lg shadow-xl border border-gray-700 overflow-hidden">
                    <Link
                      to="/bookings"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                    >
                      My Bookings
                    </Link>
                    <button
                      onClick={() => { handleLogout(); setUserMenuOpen(false) }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
