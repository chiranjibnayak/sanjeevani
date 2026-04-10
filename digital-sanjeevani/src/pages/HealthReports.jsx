import { useState } from 'react'
import { FileText, Upload, Download, Share2, Eye, Search, Filter, TrendingUp, TrendingDown, Minus, Heart, Droplets, Activity, Thermometer } from 'lucide-react'

const mockReports = [
  { id: 1, title: 'Complete Blood Count', type: 'Blood Test', icon: '🩸', hospital: 'AIIMS Delhi', doctor: 'Dr. Ananya Patel', date: '2026-04-05' },
  { id: 2, title: 'Chest X-Ray', type: 'Imaging', icon: '📷', hospital: 'Max Hospital', doctor: 'Dr. Rajesh Kumar', date: '2026-03-28' },
  { id: 3, title: 'Blood Sugar (Fasting)', type: 'Blood Test', icon: '🩸', hospital: 'AIIMS Delhi', doctor: 'Dr. Ananya Patel', date: '2026-03-20' },
  { id: 4, title: 'ECG Report', type: 'Cardiology', icon: '❤️', hospital: 'Apollo Hospital', doctor: 'Dr. Sneha Gupta', date: '2026-03-15' },
  { id: 5, title: 'Thyroid Panel (T3, T4, TSH)', type: 'Blood Test', icon: '🩸', hospital: 'Safdarjung Hospital', doctor: 'Dr. Vikram Singh', date: '2026-03-10' },
  { id: 6, title: 'Prescription — General Medicine', type: 'Prescription', icon: '💊', hospital: 'AIIMS Delhi', doctor: 'Dr. Ananya Patel', date: '2026-04-02' },
]

const healthMetrics = [
  { label: 'Blood Pressure', value: '120/80', unit: 'mmHg', trend: 'stable', icon: Heart, color: '#C62828' },
  { label: 'Blood Sugar', value: '95', unit: 'mg/dL', trend: 'down', icon: Droplets, color: '#EF6C00' },
  { label: 'Cholesterol', value: '180', unit: 'mg/dL', trend: 'down', icon: Activity, color: '#6A1B9A' },
  { label: 'Hemoglobin', value: '13.5', unit: 'g/dL', trend: 'up', icon: Thermometer, color: '#2E7D32' },
]

const trendIcons = { up: TrendingUp, down: TrendingDown, stable: Minus }

export default function HealthReports() {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [uploadedFiles, setUploadedFiles] = useState([])

  const filtered = mockReports.filter(r => {
    const matchSearch = r.title.toLowerCase().includes(search.toLowerCase()) || r.doctor.toLowerCase().includes(search.toLowerCase())
    const matchType = !typeFilter || r.type === typeFilter
    return matchSearch && matchType
  })

  const reportTypes = [...new Set(mockReports.map(r => r.type))]

  const handleUpload = (e) => {
    const files = Array.from(e.target.files)
    const newFiles = files.map(f => ({
      id: Date.now() + Math.random(),
      title: f.name.replace(/\.[^/.]+$/, ''),
      type: 'Uploaded',
      icon: '📎',
      hospital: '—',
      doctor: '—',
      date: new Date().toISOString().split('T')[0],
    }))
    setUploadedFiles([...newFiles, ...uploadedFiles])
  }

  const allReports = [...uploadedFiles, ...filtered]

  return (
    <div className="reports-page">
      <div className="page-header">
        <h1><FileText size={24} /> Health Reports & Medical Records</h1>
      </div>

      {/* Health Metrics */}
      <div className="metrics-row">
        {healthMetrics.map((m, i) => {
          const TrendIcon = trendIcons[m.trend]
          return (
            <div key={i} className="metric-card" style={{ '--metric-color': m.color }}>
              <m.icon size={20} className="metric-icon" />
              <span className="metric-value">{m.value}</span>
              <span className="metric-unit">{m.unit}</span>
              <span className="metric-label">{m.label}</span>
              <TrendIcon size={14} className={`metric-trend ${m.trend}`} />
            </div>
          )
        })}
      </div>

      {/* Upload Section */}
      <div className="upload-section">
        <label className="upload-zone">
          <Upload size={32} className="upload-icon" />
          <p><strong>Upload Report</strong></p>
          <p className="upload-hint">Drag & drop or click to upload (PDF, JPG, PNG)</p>
          <input type="file" accept=".pdf,.jpg,.jpeg,.png" multiple onChange={handleUpload} hidden />
        </label>
      </div>

      {/* Filters */}
      <div className="reports-filters">
        <div className="search-bar">
          <Search size={18} />
          <input type="text" placeholder="Search reports..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="filter-select">
          <Filter size={16} />
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="">All Types</option>
            {reportTypes.map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
      </div>

      {/* Reports Grid */}
      <div className="reports-grid">
        {allReports.map(r => (
          <div key={r.id} className="report-card">
            <div className="report-icon-large">{r.icon}</div>
            <div className="report-info">
              <h4>{r.title}</h4>
              <span className="report-type-badge">{r.type}</span>
              <p className="report-meta">📅 {r.date}</p>
              <p className="report-meta">🏥 {r.hospital}</p>
              <p className="report-meta">🩺 {r.doctor}</p>
            </div>
            <div className="report-actions-col">
              <button className="btn-sm" title="View"><Eye size={14} /></button>
              <button className="btn-sm" title="Download"><Download size={14} /></button>
              <button className="btn-sm" title="Share"><Share2 size={14} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
