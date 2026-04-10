import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Mic, LayoutDashboard, Siren, ScanLine, CalendarDays, Droplets, ListOrdered, MapPin, Users, Building2, HeartPulse, Video, FileText, CalendarCheck } from 'lucide-react'

const tiles = [
  { path: '/symptoms', label: 'Symptom Logging', desc: 'Log & track your symptoms', icon: Mic, color: '#1565C0', roles: ['patient', 'doctor'] },
  { path: '/asha-dashboard', label: 'ASHA Dashboard', desc: 'Manage patient visits', icon: LayoutDashboard, color: '#00897B', roles: ['asha', 'doctor'] },
  { path: '/sos', label: 'Emergency SOS', desc: 'Get immediate help', icon: Siren, color: '#C62828', roles: ['patient', 'asha', 'doctor'] },
  { path: '/scanner', label: 'Disease Scanner', desc: 'AI-powered diagnosis', icon: ScanLine, color: '#6A1B9A', roles: ['patient', 'doctor'] },
  { path: '/booking', label: 'Book Appointment', desc: 'Schedule hospital visit', icon: CalendarDays, color: '#EF6C00', roles: ['patient', 'asha'] },
  { path: '/blood-bank', label: 'Blood Bank', desc: 'Find & donate blood', icon: Droplets, color: '#AD1457', roles: ['patient', 'asha'] },
  { path: '/opd', label: 'OPD Monitor', desc: 'Live queue tracking', icon: ListOrdered, color: '#2E7D32', roles: ['patient', 'doctor'] },
  { path: '/telemedicine', label: 'Telemedicine', desc: 'Video consultation with doctors', icon: Video, color: '#00897B', roles: ['patient', 'asha', 'doctor'] },
  { path: '/my-appointments', label: 'My Appointments', desc: 'View & manage appointments', icon: CalendarCheck, color: '#5C6BC0', roles: ['patient', 'asha'] },
  { path: '/reports', label: 'Health Reports', desc: 'View medical records', icon: FileText, color: '#37474F', roles: ['patient', 'asha', 'doctor'] },
  { path: '/profile', label: 'My Profile', desc: 'View your health profile', icon: MapPin, color: '#546E7A', roles: ['patient', 'asha', 'doctor'] },
]

const stats = [
  { icon: Users, value: '1,000+', label: 'Patients Served' },
  { icon: HeartPulse, value: '50+', label: 'ASHA Workers' },
  { icon: Building2, value: '200+', label: 'Hospitals Connected' },
]

export default function Home() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const filteredTiles = tiles.filter(t => t.roles.includes(user?.role))
  const greeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good Morning'
    if (hour < 17) return 'Good Afternoon'
    return 'Good Evening'
  }

  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">{greeting()}, {user?.name?.split(' ')[0]}! 👋</h1>
          <p className="hero-subtitle">Welcome to <strong>Digital Sanjeevani</strong> — Your Health, Our Priority. Access healthcare services with just a tap.</p>
          <div className="hero-role-badge">
            <span className={`role-badge role-${user?.role}`}>
              {user?.role === 'patient' ? '🏥 Patient' : user?.role === 'asha' ? '👩‍⚕️ ASHA Worker' : '⚕️ Doctor'}
            </span>
          </div>
        </div>
        <div className="hero-illustration">
          <HeartPulse size={120} className="hero-icon-pulse" />
        </div>
      </section>

      <section className="tiles-section">
        <h2 className="section-title">Quick Access</h2>
        <div className="tiles-grid">
          {filteredTiles.map(tile => (
            <button key={tile.path} className="tile-card" onClick={() => navigate(tile.path)} style={{ '--tile-color': tile.color }}>
              <div className="tile-icon-wrap">
                <tile.icon size={32} />
              </div>
              <h3>{tile.label}</h3>
              <p>{tile.desc}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="stats-section">
        {stats.map((s, i) => (
          <div key={i} className="stat-card">
            <s.icon size={28} className="stat-icon" />
            <span className="stat-value">{s.value}</span>
            <span className="stat-label">{s.label}</span>
          </div>
        ))}
      </section>
    </div>
  )
}
