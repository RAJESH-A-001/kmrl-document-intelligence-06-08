import { NavLink } from 'react-router-dom'
import {
  AlertTriangle,
  Brain,
  Calendar,
  FileText,
  LayoutDashboard,
  MessageSquare,
  Network,
  Search,
  Settings,
  Train,
} from 'lucide-react'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/documents', label: 'Documents', icon: FileText },
  { to: '/chat', label: 'AI Chat', icon: MessageSquare },
  { to: '/search', label: 'AI Search', icon: Search },
  { to: '/deadlines', label: 'Deadlines', icon: Calendar },
  { to: '/conflicts', label: 'Conflict Detector', icon: AlertTriangle },
  { to: '/graph', label: 'Knowledge Graph', icon: Network },
  { to: '/executive-brief', label: 'Executive Brief', icon: Brain },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function Sidebar() {
  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-kmrl-border bg-kmrl-navy text-white">
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-kmrl-teal">
          <Train className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold leading-tight">KMRL</p>
          <p className="text-xs text-white/70">Document Intelligence</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                isActive
                  ? 'bg-kmrl-teal text-white'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 px-5 py-4 text-xs text-white/50">
        SIH25080 · Kochi Metro Rail Limited
      </div>
    </aside>
  )
}
