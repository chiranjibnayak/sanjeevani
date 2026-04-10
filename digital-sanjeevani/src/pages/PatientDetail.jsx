import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, User, Phone, MapPin, Droplets, Calendar, Pill, AlertCircle, FileText, Stethoscope, Save, Plus, Siren } from 'lucide-react'

const patientData = {
  1: { name: 'Amit Kumar', age: 45, gender: 'Male', village: 'Rampur', phone: '+91 98765 43210', bloodGroup: 'B+', asha: 'Priya Devi' },
  2: { name: 'Sunita Devi', age: 32, gender: 'Female', village: 'Lakshmipur', phone: '+91 87654 32109', bloodGroup: 'O+', asha: 'Priya Devi' },
  3: { name: 'Ravi Shankar', age: 58, gender: 'Male', village: 'Gopalpur', phone: '+91 76543 21098', bloodGroup: 'A+', asha: 'Priya Devi' },
  4: { name: 'Meera Bai', age: 28, gender: 'Female', village: 'Chandrapur', phone: '+91 65432 10987', bloodGroup: 'AB+', asha: 'Priya Devi' },
  5: { name: 'Dinesh Yadav', age: 67, gender: 'Male', village: 'Sunderpur', phone: '+91 54321 09876', bloodGroup: 'O-', asha: 'Priya Devi' },
}

const visitHistory = [
  { date: '2026-04-08', purpose: 'Routine checkup', doctor: 'Dr. Ananya Patel', outcome: 'Medications continued' },
  { date: '2026-03-25', purpose: 'Fever & cough', doctor: 'Dr. Sneha Gupta', outcome: 'Antibiotics prescribed' },
  { date: '2026-03-10', purpose: 'Blood sugar monitoring', doctor: 'Self', outcome: 'Sugar levels normal' },
  { date: '2026-02-20', purpose: 'Blood pressure check', doctor: 'Dr. Ananya Patel', outcome: 'BP slightly elevated' },
  { date: '2026-02-01', purpose: 'Annual health screening', doctor: 'PHC Team', outcome: 'All reports normal' },
]

const medications = [
  { name: 'Metformin 500mg', dose: '1 tablet', freq: 'Twice daily (after meals)' },
  { name: 'Amlodipine 5mg', dose: '1 tablet', freq: 'Once daily (morning)' },
  { name: 'Vitamin D3 60K IU', dose: '1 sachet', freq: 'Once weekly (Sunday)' },
]

const conditions = [
  { name: 'Diabetes Type 2', since: '2020', status: 'Monitoring', color: '#EF6C00' },
  { name: 'Hypertension', since: '2021', status: 'Controlled', color: '#2E7D32' },
]

export default function PatientDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const patient = patientData[id] || patientData[1]
  const [notes, setNotes] = useState('')
  const [savedNote, setSavedNote] = useState(false)

  const summaryCards = [
    { icon: Calendar, label: 'Total Visits', value: 12 },
    { icon: AlertCircle, label: 'Active Conditions', value: conditions.length },
    { icon: Pill, label: 'Medications', value: medications.length },
    { icon: FileText, label: 'Reports', value: 4 },
  ]

  const saveNotes = () => {
    setSavedNote(true)
    setTimeout(() => setSavedNote(false), 3000)
  }

  return (
    <div className="patient-detail-page">
      <div className="page-header">
        <button className="btn btn-outline btn-sm" onClick={() => navigate('/asha-dashboard')}>
          <ArrowLeft size={16} /> Back
        </button>
        <h1>Patient Details</h1>
      </div>

      {/* Patient Info Card */}
      <div className="patient-info-card">
        <div className="patient-avatar-lg">
          <User size={40} />
        </div>
        <div className="patient-primary-info">
          <h2>{patient.name}</h2>
          <div className="patient-tags">
            <span className="info-tag"><User size={12} /> {patient.age}y, {patient.gender}</span>
            <span className="info-tag"><MapPin size={12} /> {patient.village}</span>
            <span className="info-tag"><Phone size={12} /> {patient.phone}</span>
            <span className="info-tag blood-tag"><Droplets size={12} /> {patient.bloodGroup}</span>
            <span className="info-tag asha-tag"><Stethoscope size={12} /> ASHA: {patient.asha}</span>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="summary-row" style={{ padding: '0 32px' }}>
        {summaryCards.map((c, i) => (
          <div key={i} className="summary-card">
            <c.icon size={22} className="summary-icon" />
            <span className="summary-value">{c.value}</span>
            <span className="summary-label">{c.label}</span>
          </div>
        ))}
      </div>

      <div className="patient-detail-grid">
        {/* Visit History */}
        <div className="detail-card">
          <h3><Calendar size={18} /> Visit History</h3>
          <div className="visit-timeline">
            {visitHistory.map((v, i) => (
              <div key={i} className="visit-item">
                <div className="visit-dot-line">
                  <div className="visit-dot"></div>
                  {i < visitHistory.length - 1 && <div className="visit-line"></div>}
                </div>
                <div className="visit-content">
                  <span className="visit-date">{v.date}</span>
                  <h4>{v.purpose}</h4>
                  <p>Doctor: {v.doctor}</p>
                  <p className="visit-outcome">Outcome: {v.outcome}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="detail-side">
          {/* Current Medications */}
          <div className="detail-card">
            <h3><Pill size={18} /> Current Medications</h3>
            <ul className="medication-detail-list">
              {medications.map((m, i) => (
                <li key={i}>
                  <Pill size={14} className="med-icon" />
                  <div>
                    <strong>{m.name}</strong>
                    <span>{m.dose} — {m.freq}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Conditions */}
          <div className="detail-card">
            <h3><AlertCircle size={18} /> Conditions</h3>
            <div className="conditions-list">
              {conditions.map((c, i) => (
                <div key={i} className="condition-item">
                  <span className="condition-name">{c.name}</span>
                  <span className="condition-since">Since {c.since}</span>
                  <span className="condition-status" style={{ background: c.color }}>{c.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ASHA Notes */}
      <div className="notes-section">
        <h3>📝 ASHA Worker Notes</h3>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add observations, follow-up reminders, or patient notes here..."
          rows={4}
        ></textarea>
        <div className="notes-actions">
          <button className="btn btn-primary" onClick={saveNotes}><Save size={16} /> Save Notes</button>
          {savedNote && <span className="saved-msg">✅ Notes saved!</span>}
        </div>
      </div>

      {/* Actions */}
      <div className="patient-action-bar">
        <button className="btn btn-primary"><Calendar size={16} /> Schedule Visit</button>
        <button className="btn btn-outline"><Plus size={16} /> Add Notes</button>
        <button className="btn btn-teal"><FileText size={16} /> Update Records</button>
        <button className="btn btn-danger"><Siren size={16} /> Emergency Contact</button>
      </div>
    </div>
  )
}
