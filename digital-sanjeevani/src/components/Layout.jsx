import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import { useAuth } from '../contexts/AuthContext'
import { useSidebar } from '../contexts/SidebarContext'

export default function Layout() {
  const { user } = useAuth()
  const { collapsed } = useSidebar()

  return (
    <div className={`app-layout ${user ? 'with-sidebar' : ''} ${user && collapsed ? 'sidebar-collapsed' : ''}`}>
      <Navbar />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}
