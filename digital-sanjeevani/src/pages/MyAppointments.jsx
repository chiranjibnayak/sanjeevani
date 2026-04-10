import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarDays, Clock, Stethoscope, Building2, CheckCircle, XCircle, RotateCcw, Plus, FileText } from 'lucide-react'
import ConfirmModal from '../components/ConfirmModal'

const mockAppointments = [
  { id: 1, hospital: 'AIIMS Delhi', doctor: 'Dr. Ananya Patel', department: 'General Medicine', date: '2026-04-15', time: '10:00 AM', status: 'confirmed', tab: 'upcoming' },
  { id: 2, hospital: 'Max Super Specialty', doctor: 'Dr. Rajesh Kumar', department: 'Orthopedics', date: '2026-04-18', time: '2:30 PM', status: 'pending', tab: 'upcoming' },
  { id: 3, hospital: 'Safdarjung Hospital', doctor: 'Dr. Sneha Gupta', department: 'Pediatrics', date: '2026-04-22', time: '11:00 AM', status: 'confirmed', tab: 'upcoming' },
  { id: 4, hospital: 'AIIMS Delhi', doctor: 'Dr. Vikram Singh', department: 'ENT', date: '2026-04-02', time: '9:30 AM', status: 'completed', tab: 'past' },
  { id: 5, hospital: 'Apollo Hospital', doctor: 'Dr. Priya Sharma', department: 'Dermatology', date: '2026-03-28', time: '3:00 PM', status: 'completed', tab: 'past' },
  { id: 6, hospital: 'Max Super Specialty', doctor: 'Dr. Ananya Patel', department: 'General Medicine', date: '2026-03-15', time: '10:00 AM', status: 'cancelled', tab: 'cancelled' },
]

const statusConfig = {
  confirmed: { color: '#2E7D32', bg: '#E8F5E9', label: 'Confirmed', icon: CheckCircle },
  pending: { color: '#EF6C00', bg: '#FFF3E0', label: 'Pending', icon: Clock },
  completed: { color: '#1565C0', bg: '#E3F2FD', label: 'Completed', icon: CheckCircle },
  cancelled: { color: '#C62828', bg: '#FFEBEE', label: 'Cancelled', icon: XCircle },
}

export default function MyAppointments() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('upcoming')
  const [appointments, setAppointments] = useState(mockAppointments)
  const [cancelModal, setCancelModal] = useState({ open: false, id: null })

  const filtered = appointments.filter(a => a.tab === activeTab)

  const handleCancel = () => {
    setAppointments(prev =>
      prev.map(a => a.id === cancelModal.id ? { ...a, status: 'cancelled', tab: 'cancelled' } : a)
    )
    setCancelModal({ open: false, id: null })
  }

  const tabs = [
    { key: 'upcoming', label: 'Upcoming', count: appointments.filter(a => a.tab === 'upcoming').length },
    { key: 'past', label: 'Past', count: appointments.filter(a => a.tab === 'past').length },
    { key: 'cancelled', label: 'Cancelled', count: appointments.filter(a => a.tab === 'cancelled').length },
  ]

  return (
    <div className="appointments-page">
      <div className="page-header">
        <h1><CalendarDays size={24} /> My Appointments</h1>
        <button className="btn btn-primary" onClick={() => navigate('/booking')}>
          <Plus size={16} /> Book New
        </button>
      </div>

      <div className="tabs-bar">
        {tabs.map(t => (
          <button
            key={t.key}
            className={`tab-btn ${activeTab === t.key ? 'active' : ''}`}
            onClick={() => setActiveTab(t.key)}
          >
            {t.label} <span className="tab-count">{t.count}</span>
          </button>
        ))}
      </div>

      <div className="appointments-list">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <CalendarDays size={48} className="empty-icon" />
            <h3>No {activeTab} appointments</h3>
            <p>Your {activeTab} appointments will appear here.</p>
            {activeTab === 'upcoming' && (
              <button className="btn btn-primary" onClick={() => navigate('/booking')}>Book Appointment</button>
            )}
          </div>
        ) : (
          filtered.map(appt => {
            const st = statusConfig[appt.status]
            return (
              <div key={appt.id} className="appointment-card">
                <div className="appt-left">
                  <div className="appt-date-badge">
                    <span className="appt-day">{new Date(appt.date).getDate()}</span>
                    <span className="appt-month">{new Date(appt.date).toLocaleString('default', { month: 'short' })}</span>
                  </div>
                </div>
                <div className="appt-details">
                  <h3>{appt.doctor}</h3>
                  <p className="appt-dept"><Stethoscope size={14} /> {appt.department}</p>
                  <p className="appt-hospital"><Building2 size={14} /> {appt.hospital}</p>
                  <p className="appt-time"><Clock size={14} /> {appt.time}</p>
                </div>
                <div className="appt-right">
                  <span className="status-pill" style={{ background: st.bg, color: st.color }}>
                    <st.icon size={14} /> {st.label}
                  </span>
                  <div className="appt-actions">
                    {appt.tab === 'upcoming' && (
                      <>
                        <button className="btn btn-outline btn-sm"><RotateCcw size={12} /> Reschedule</button>
                        <button className="btn btn-sm" style={{ color: '#C62828', borderColor: '#C62828' }} onClick={() => setCancelModal({ open: true, id: appt.id })}>
                          <XCircle size={12} /> Cancel
                        </button>
                      </>
                    )}
                    {appt.tab === 'past' && (
                      <button className="btn btn-outline btn-sm" onClick={() => navigate('/reports')}>
                        <FileText size={12} /> View Report
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>

      <ConfirmModal
        isOpen={cancelModal.open}
        title="Cancel Appointment"
        message="Are you sure you want to cancel this appointment? This action cannot be undone."
        confirmText="Yes, Cancel"
        variant="danger"
        onConfirm={handleCancel}
        onCancel={() => setCancelModal({ open: false, id: null })}
      />
    </div>
  )
}
