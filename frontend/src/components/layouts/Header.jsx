import { ShoppingCart, Sun, Moon, User, LogOut } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { useThemeStore } from '../../store/themeStore'
import { useCartStore } from '../../store/cartStore'
import { Button } from '../ui/Button'
import { useState } from 'react'

export const Header = () => {
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuthStore()
  const { isDark, toggleTheme } = useThemeStore()
  const itemCount = useCartStore((state) => state.getItemCount())
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="border-b border-border bg-card sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <ShoppingCart className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold">E-Store</span>
          </Link>

          {isAuthenticated && user?.role === 'seller' && (
            <nav className="hidden md:flex items-center gap-4 ml-6">
              <Link to="/seller" className="text-sm font-medium hover:text-primary transition-colors">
                Dashboard
              </Link>
              <Link to="/seller/products" className="text-sm font-medium hover:text-primary transition-colors">
                My Products
              </Link>
              <Link to="/seller/orders" className="text-sm font-medium hover:text-primary transition-colors">
                Orders
              </Link>
            </nav>
          )}

          <div className="flex items-center gap-4 ml-auto">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            {/* Cart */}
            {isAuthenticated && (
              <Link
                to="/cart"
                className="relative p-2 hover:bg-muted rounded-lg transition-colors"
              >
                <ShoppingCart className="h-5 w-5" />
                {itemCount > 0 && (
                  <span className="absolute top-0 right-0 bg-destructive text-destructive-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </Link>
            )}

            {/* Auth buttons */}
            <div className="relative">
              {isAuthenticated ? (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="p-2 hover:bg-muted rounded-lg transition-colors"
                  >
                    <User className="h-5 w-5" />
                  </button>
                  {menuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-48 bg-card border border-border rounded-lg shadow-lg">
                      <div className="p-4 border-b border-border">
                        <p className="text-sm font-medium">{user?.name}</p>
                        <p className="text-xs text-muted-foreground">{user?.email}</p>
                      </div>
                      <div className="p-2 space-y-1">
                        <Link
                          to="/profile"
                          className="block px-4 py-2 text-sm hover:bg-muted rounded transition-colors"
                          onClick={() => setMenuOpen(false)}
                        >
                          Profile
                        </Link>
                        {user?.role === 'admin' && (
                          <Link
                            to="/admin"
                            className="block px-4 py-2 text-sm hover:bg-muted rounded transition-colors"
                            onClick={() => setMenuOpen(false)}
                          >
                            Admin Dashboard
                          </Link>
                        )}
                        {user?.role === 'seller' && (
                          <Link
                            to="/seller"
                            className="block px-4 py-2 text-sm hover:bg-muted rounded transition-colors"
                            onClick={() => setMenuOpen(false)}
                          >
                            Seller Dashboard
                          </Link>
                        )}
                        <button
                          onClick={() => {
                            handleLogout()
                            setMenuOpen(false)
                          }}
                          className="w-full text-left px-4 py-2 text-sm hover:bg-muted rounded transition-colors flex items-center gap-2 text-destructive"
                        >
                          <LogOut className="h-4 w-4" />
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => navigate('/login')}>
                    Login
                  </Button>
                  <Button size="sm" onClick={() => navigate('/register')}>
                    Register
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
