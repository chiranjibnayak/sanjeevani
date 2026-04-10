import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import { User, Mail, Phone, MapPin, Droplets, Calendar, FileText, Pill, LogOut, Edit, Bell, Moon, Globe } from 'lucide-react'
import { useState } from 'react'

export default function Profile() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [notifications, setNotifications] = useState(true)
  const [darkMode, setDarkMode] = useState(false)
  const [language, setLanguage] = useState('en')

  const profileStats = [
    { icon: Calendar, label: 'Appointments', value: 12 },
    { icon: FileText, label: 'Reports', value: 8 },
    { icon: Pill, label: 'Prescriptions', value: 3 },
  ]

  const activities = [
    { text: 'Booked appointment with Dr. Patel', date: 'April 8, 2026', color: '#1565C0' },
    { text: 'Symptom logged: Headache', date: 'April 7, 2026', color: '#EF6C00' },
    { text: 'Blood test report uploaded', date: 'April 5, 2026', color: '#2E7D32' },
    { text: 'OPD visit completed', date: 'April 3, 2026', color: '#6A1B9A' },
  ]

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="profile-page">
      <div className="profile-banner">
        <div className="profile-avatar">
          <User size={48} />
        </div>
        <h2>{user?.name || 'User'}</h2>
        <span className={`role-badge role-${user?.role}`}>
          {user?.role === 'patient' ? '🏥 Patient' : user?.role === 'asha' ? '👩‍⚕️ ASHA Worker' : '⚕️ Doctor'}
        </span>
        <p className="profile-location"><MapPin size={14} /> {user?.location || 'India'}</p>
        <button className="btn btn-outline btn-sm"><Edit size={14} /> Edit Profile</button>
      </div>

      <div className="profile-stats-row">
        {profileStats.map((s, i) => (
          <div key={i} className="summary-card">
            <s.icon size={22} className="summary-icon" />
            <span className="summary-value">{s.value}</span>
            <span className="summary-label">{s.label}</span>
          </div>
        ))}
      </div>

      <div className="profile-info-card">
        <h3>Personal Information</h3>
        <div className="info-grid">
          <div className="info-item"><User size={16} /><label>Full Name</label><span>{user?.name}</span></div>
          <div className="info-item"><Mail size={16} /><label>Email</label><span>{user?.email || 'Not set'}</span></div>
          <div className="info-item"><Phone size={16} /><label>Phone</label><span>{user?.phone || 'Not set'}</span></div>
          <div className="info-item"><Droplets size={16} /><label>Blood Group</label><span>{user?.bloodGroup || 'O+'}</span></div>
        </div>
      </div>

      <div className="profile-medical-card">
        <h3>Medical History</h3>
        <div className="medical-item">
          <label>Allergies</label>
          <div className="chip-list">
            <span className="chip chip-warn">Penicillin</span>
            <span className="chip chip-warn">Dust</span>
          </div>
        </div>
        <div className="medical-item">
          <label>Chronic Conditions</label>
          <div className="chip-list">
            <span className="chip chip-info">Diabetes Type 2</span>
            <span className="chip chip-info">Hypertension</span>
          </div>
        </div>
        <div className="medical-item">
          <label>Current Medications</label>
          <ul className="medication-list">
            <li><Pill size={14} /> Metformin 500mg</li>
            <li><Pill size={14} /> Amlodipine 5mg</li>
            <li><Pill size={14} /> Vitamin D3</li>
          </ul>
        </div>
      </div>

      <div className="profile-activity-card">
        <h3>Recent Activity</h3>
        <div className="activity-timeline">
          {activities.map((a, i) => (
            <div key={i} className="activity-item">
              <div className="activity-dot" style={{ background: a.color }}></div>
              <div>
                <p>{a.text}</p>
                <small>{a.date}</small>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="profile-settings-card">
        <h3>Settings</h3>
        <div className="setting-item">
          <span><Bell size={16} /> Notifications</span>
          <label className="switch">
            <input type="checkbox" checked={notifications} onChange={(e) => setNotifications(e.target.checked)} />
            <span className="toggle-slider"></span>
          </label>
        </div>
        <div className="setting-item">
          <span><Globe size={16} /> Language</span>
          <select value={language} onChange={(e) => setLanguage(e.target.value)}>
            <option value="en">English</option>
            <option value="hi">हिंदी</option>
          </select>
        </div>
        <div className="setting-item">
          <span><Moon size={16} /> Dark Mode</span>
          <label className="switch">
            <input type="checkbox" checked={darkMode} onChange={(e) => setDarkMode(e.target.checked)} />
            <span className="toggle-slider"></span>
          </label>
        </div>
      </div>

      <button className="btn btn-danger btn-full logout-btn" onClick={handleLogout}>
        <LogOut size={18} /> Logout
      </button>
    </div>
  )
}
