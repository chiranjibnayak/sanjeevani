import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useSidebar } from '../contexts/SidebarContext'
import {
  Home, Mic, LayoutDashboard, Siren, ScanLine, CalendarDays, Droplets,
  ListOrdered, LogOut, Stethoscope, Video, FileText,
  CalendarCheck, Menu, X
} from 'lucide-react'

const allNavItems = [
  { path: '/home', label: 'Home', icon: Home, roles: ['patient', 'asha', 'doctor'] },
  { path: '/symptoms', label: 'Symptoms', icon: Mic, roles: ['patient', 'doctor'] },
  { path: '/asha-dashboard', label: 'ASHA Dashboard', icon: LayoutDashboard, roles: ['asha', 'doctor'] },
  { path: '/sos', label: 'SOS', icon: Siren, roles: ['patient', 'asha', 'doctor'], className: 'nav-sos' },
  { path: '/telemedicine', label: 'Consult', icon: Video, roles: ['patient', 'asha', 'doctor'] },
  { path: '/scanner', label: 'Scanner', icon: ScanLine, roles: ['patient', 'doctor'] },
  { path: '/booking', label: 'Booking', icon: CalendarDays, roles: ['patient', 'asha'] },
  { path: '/my-appointments', label: 'Appointments', icon: CalendarCheck, roles: ['patient', 'asha'] },
  { path: '/blood-bank', label: 'Blood Bank', icon: Droplets, roles: ['patient', 'asha'] },
  { path: '/opd', label: 'OPD Monitor', icon: ListOrdered, roles: ['patient', 'doctor'] },
  { path: '/reports', label: 'Reports', icon: FileText, roles: ['patient', 'asha', 'doctor'] },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { collapsed, setCollapsed } = useSidebar()
  const [mobileOpen, setMobileOpen] = useState(false)

  const filteredItems = user
    ? allNavItems.filter(item => item.roles.includes(user.role))
    : []

  const handleLogout = () => {
    logout()
    navigate('/login')
    setMobileOpen(false)
  }

  const handleNavClick = () => {
    setMobileOpen(false)
  }

  // Don't render sidebar on auth pages
  if (!user) return null

  return (
    <>
      {/* Mobile hamburger trigger */}
      <button
        className="sidebar-mobile-trigger"
        onClick={() => setMobileOpen(true)}
        aria-label="Open menu"
      >
        <Menu size={20} />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="sidebar-overlay" onClick={() => setMobileOpen(false)} />
      )}

      <aside
        className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Brand */}
        <div className="sidebar-header">
          <div className="sidebar-brand" onClick={() => navigate('/home')}>
            <Stethoscope size={26} className="brand-icon" />
            <span className="sidebar-brand-text">Digital Sanjeevani</span>
          </div>

          {/* Mobile close */}
          <button
            className="sidebar-close-mobile"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Desktop collapse toggle — below logo */}
        <button
          className="sidebar-toggle"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <Menu size={18} />
          <span className="sidebar-link-text">{collapsed ? 'Expand' : 'Collapse'}</span>
        </button>

        {/* Nav links */}
        <nav className="sidebar-nav">
          {filteredItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${item.className || ''} ${isActive ? 'active' : ''}`
              }
              onClick={handleNavClick}
              title={collapsed ? item.label : undefined}
            >
              <item.icon size={20} className="sidebar-link-icon" />
              <span className="sidebar-link-text">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer: Profile + Logout */}
        <div className="sidebar-footer">
          <NavLink
            to="/profile"
            className={({ isActive }) => `sidebar-link sidebar-profile ${isActive ? 'active' : ''}`}
            onClick={handleNavClick}
            title={collapsed ? user.name : undefined}
          >
            <div className="sidebar-avatar">
              {user.name?.charAt(0)}
            </div>
            <div className="sidebar-user-info">
              <span className="sidebar-user-name">{user.name?.split(' ')[0]}</span>
              <span className="sidebar-user-role">{user.role}</span>
            </div>
          </NavLink>

          <button
            className="sidebar-link sidebar-logout"
            onClick={handleLogout}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut size={20} className="sidebar-link-icon" />
            <span className="sidebar-link-text">Logout</span>
          </button>
        </div>
      </aside>
    </>
  )
}
