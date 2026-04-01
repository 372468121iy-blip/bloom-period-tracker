import { NavLink } from 'react-router-dom'

const tabs = [
  { to: '/calendar', icon: '🗓️', label: 'Calendar' },
  { to: '/log',      icon: '📝', label: 'Log' },
  { to: '/chat',     icon: '💬', label: 'Ask AI' },
  { to: '/stats',    icon: '📊', label: 'Stats' },
  { to: '/settings', icon: '⚙️', label: 'Settings' },
]

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-brand-100 flex justify-around items-center h-16 z-50 max-w-lg mx-auto">
      {tabs.map(tab => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-colors ${
              isActive ? 'text-brand-500' : 'text-gray-400 hover:text-brand-400'
            }`
          }
        >
          <span className="text-xl">{tab.icon}</span>
          <span className="text-xs font-medium">{tab.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
