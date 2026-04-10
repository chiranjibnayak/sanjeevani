import { useState } from 'react'
import { CalendarDays, Building2, User, Clock, BedDouble, RefreshCcw, CheckCircle } from 'lucide-react'
import { bedAvailability, timeSlots } from '../utils/mockData'
import ConfirmModal from '../components/ConfirmModal'

export default function Booking() {
  const [bookForm, setBookForm] = useState({ hospital: '', department: '', doctor: '', date: '', time: '' })
  const [showConfirm, setShowConfirm] = useState(false)
  const [booked, setBooked] = useState(false)
  const [beds, setBeds] = useState(bedAvailability)

  const hospitalsList = ['AIIMS Delhi', 'Safdarjung Hospital', 'Max Super Specialty', 'Apollo Hospital']
  const departments = ['General Medicine', 'Orthopedics', 'Pediatrics', 'ENT', 'Dermatology', 'Cardiology']
  const doctors = ['Dr. Ananya Patel', 'Dr. Rajesh Kumar', 'Dr. Sneha Gupta', 'Dr. Vikram Singh']

  const bedStatusColor = { available: '#2E7D32', warning: '#EF6C00', full: '#C62828' }

  const handleBook = () => {
    setBooked(true)
    setShowConfirm(false)
    setTimeout(() => setBooked(false), 5000)
  }

  const refreshBeds = () => {
    setBeds(beds.map(b => ({
      ...b,
      available: Math.max(0, b.available + Math.floor(Math.random() * 5) - 2),
    })))
  }

  return (
    <div className="booking-page">
      <div className="page-header">
        <h1>📅 Hospital Booking & Bed Availability</h1>
      </div>

      {booked && (
        <div className="success-toast">
          <CheckCircle size={18} /> Appointment booked successfully! Check your profile for details.
        </div>
      )}

      <div className="booking-layout">
        <div className="booking-form-section">
          <h2><CalendarDays size={20} /> Book Appointment</h2>
          <div className="booking-form">
            <div className="input-group">
              <Building2 size={18} className="input-icon" />
              <select value={bookForm.hospital} onChange={(e) => setBookForm({ ...bookForm, hospital: e.target.value })}>
                <option value="">Select Hospital</option>
                {hospitalsList.map(h => <option key={h}>{h}</option>)}
              </select>
            </div>
            <div className="input-group">
              <select value={bookForm.department} onChange={(e) => setBookForm({ ...bookForm, department: e.target.value })}>
                <option value="">Select Department</option>
                {departments.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div className="input-group">
              <User size={18} className="input-icon" />
              <select value={bookForm.doctor} onChange={(e) => setBookForm({ ...bookForm, doctor: e.target.value })}>
                <option value="">Select Doctor</option>
                {doctors.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div className="input-group">
              <CalendarDays size={18} className="input-icon" />
              <input type="date" value={bookForm.date} onChange={(e) => setBookForm({ ...bookForm, date: e.target.value })} />
            </div>
            <div className="time-slots">
              <label>Select Time Slot</label>
              <div className="slots-grid">
                {timeSlots.map(t => (
                  <button
                    key={t}
                    className={`slot-btn ${bookForm.time === t ? 'selected' : ''}`}
                    onClick={() => setBookForm({ ...bookForm, time: t })}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <button
              className="btn btn-primary btn-full"
              onClick={() => setShowConfirm(true)}
              disabled={!bookForm.hospital || !bookForm.date || !bookForm.time}
            >
              Book Appointment
            </button>
          </div>
        </div>

        <div className="bed-section">
          <div className="bed-header">
            <h2><BedDouble size={20} /> Bed Availability</h2>
            <button className="btn btn-outline btn-sm" onClick={refreshBeds}><RefreshCcw size={14} /> Refresh</button>
          </div>
          <div className="bed-cards">
            {beds.map((b, i) => (
              <div key={i} className="bed-card" style={{ '--bed-color': bedStatusColor[b.status] }}>
                <BedDouble size={24} className="bed-icon" />
                <h4>{b.type}</h4>
                <div className="bed-count">
                  <span className="bed-available">{b.available}</span>
                  <span className="bed-total">/ {b.total}</span>
                </div>
                <div className="bed-bar">
                  <div className="bed-fill" style={{ width: `${(b.available / b.total) * 100}%` }}></div>
                </div>
                <span className="bed-status-label">{b.available > 0 ? 'Available' : 'Full'}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={showConfirm}
        title="Confirm Booking"
        message={`Book appointment at ${bookForm.hospital} on ${bookForm.date} at ${bookForm.time}?`}
        confirmText="✅ Confirm Booking"
        variant="success"
        onConfirm={handleBook}
        onCancel={() => setShowConfirm(false)}
      />
    </div>
  )
}
