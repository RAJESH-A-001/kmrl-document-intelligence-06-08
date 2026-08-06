import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, LogOut, UserCircle2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

interface TopNavProps {
  title: string
  subtitle?: string
}

export default function TopNav({ title, subtitle }: TopNavProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="flex items-center justify-between border-b border-kmrl-border bg-white px-6 py-4">
      <div>
        <h1 className="text-xl font-semibold text-kmrl-navy">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-kmrl-slate">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-4">
        <button
          type="button"
          className="rounded-lg p-2 text-kmrl-slate transition hover:bg-slate-100"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex items-center gap-2 rounded-lg border border-kmrl-border px-3 py-1.5 transition hover:bg-slate-50"
          >
            <UserCircle2 className="h-5 w-5 text-kmrl-teal" />
            <span className="text-sm font-medium text-kmrl-navy">
              {user?.full_name || user?.email || 'Account'}
            </span>
            {user?.role === 'admin' && (
              <span className="rounded-full bg-kmrl-teal/10 px-2 py-0.5 text-xs font-medium text-kmrl-teal">
                Admin
              </span>
            )}
          </button>

          {menuOpen && (
            <div className="absolute right-0 z-10 mt-2 w-48 rounded-lg border border-kmrl-border bg-white py-1 shadow-lg">
              <div className="border-b border-kmrl-border px-3 py-2">
                <p className="truncate text-sm font-medium text-kmrl-navy">{user?.email}</p>
                {user?.department && <p className="text-xs text-kmrl-slate">{user.department}</p>}
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 transition hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
