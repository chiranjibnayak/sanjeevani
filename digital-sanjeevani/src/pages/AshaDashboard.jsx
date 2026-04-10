import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { patients as initialPatients } from '../utils/mockData'
import { Users, Calendar, Clock, CheckCircle, Search, Plus, Eye, Edit } from 'lucide-react'

const statusColors = { active: '#2E7D32', completed: '#1565C0', pending: '#EF6C00' }


export default function AshaDashboard() {
  const navigate = useNavigate()
  const [patients, setPatients] = useState(initialPatients)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [slotForm, setSlotForm] = useState({ date: '', time: '', patientName: '', location: '' })

  const summaryCards = [
    { icon: Users, label: 'Total Patients', value: patients.length, color: '#1565C0' },
    { icon: Clock, label: 'Pending Visits', value: patients.filter(p => p.status === 'pending').length, color: '#EF6C00' },
    { icon: CheckCircle, label: 'Completed Today', value: patients.filter(p => p.status === 'completed').length, color: '#2E7D32' },
    { icon: Calendar, label: 'Upcoming Slots', value: 5, color: '#6A1B9A' },
  ]

  const filteredPatients = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.village.toLowerCase().includes(search.toLowerCase())
  )

  const registerSlot = (e) => {
    e.preventDefault()
    const newPatient = {
      id: Date.now(),
      name: slotForm.patientName,
      age: Math.floor(Math.random() * 50) + 20,
      village: slotForm.location,
      status: 'pending',
      lastVisit: slotForm.date,
    }
    setPatients([newPatient, ...patients])
    setSlotForm({ date: '', time: '', patientName: '', location: '' })
    setShowForm(false)
  }

  return (
    <div className="asha-page">
      <div className="page-header">
        <h1>📋 ASHA Worker Dashboard</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          <Plus size={18} /> Register Slot
        </button>
      </div>

      <div className="summary-row">
        {summaryCards.map((c, i) => (
          <div key={i} className="summary-card" style={{ '--card-color': c.color }}>
            <c.icon size={24} className="summary-icon" />
            <span className="summary-value">{c.value}</span>
            <span className="summary-label">{c.label}</span>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="slot-form-card">
          <h3>Register New Slot</h3>
          <form onSubmit={registerSlot} className="slot-form">
            <div className="form-row">
              <div className="input-group">
                <Calendar size={18} className="input-icon" />
                <input type="date" value={slotForm.date} onChange={(e) => setSlotForm({ ...slotForm, date: e.target.value })} required />
              </div>
              <div className="input-group">
                <Clock size={18} className="input-icon" />
                <select value={slotForm.time} onChange={(e) => setSlotForm({ ...slotForm, time: e.target.value })} required>
                  <option value="">Select Time</option>
                  <option>9:00 AM</option><option>10:00 AM</option><option>11:00 AM</option>
                  <option>2:00 PM</option><option>3:00 PM</option><option>4:00 PM</option>
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="input-group">
                <Users size={18} className="input-icon" />
                <input type="text" placeholder="Patient Name" value={slotForm.patientName} onChange={(e) => setSlotForm({ ...slotForm, patientName: e.target.value })} required />
              </div>
              <div className="input-group">
                <input type="text" placeholder="Village / Location" value={slotForm.location} onChange={(e) => setSlotForm({ ...slotForm, location: e.target.value })} required />
              </div>
            </div>
            <button type="submit" className="btn btn-primary">Register Slot</button>
          </form>
        </div>
      )}

      <div className="patient-list-section">
        <div className="list-header">
          <h2>Patient List</h2>
          <div className="search-bar">
            <Search size={18} />
            <input type="text" placeholder="Search patients..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Patient Name</th><th>Age</th><th>Village</th><th>Status</th><th>Last Visit</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPatients.map(p => (
                <tr key={p.id}>
                  <td className="td-name">{p.name}</td>
                  <td>{p.age}</td>
                  <td>{p.village}</td>
                  <td><span className="status-badge" style={{ background: statusColors[p.status] }}>{p.status}</span></td>
                  <td>{p.lastVisit}</td>
                  <td className="td-actions">
                    <button className="btn-sm" aria-label="View" onClick={() => navigate(`/patient/${p.id}`)}><Eye size={14} /></button>
                    <button className="btn-sm" aria-label="Edit"><Edit size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
