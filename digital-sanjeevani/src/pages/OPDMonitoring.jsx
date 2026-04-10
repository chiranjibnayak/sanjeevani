import { useState, useEffect } from 'react'
import { ListOrdered, Clock, Stethoscope, DoorOpen, RefreshCcw, Bell, BellOff, Activity } from 'lucide-react'
import { opdDepartments as initialDepts } from '../utils/mockData'

const statusConfig = { active: { color: '#2E7D32', label: 'Active' }, break: { color: '#EF6C00', label: 'On Break' }, closed: { color: '#C62828', label: 'Closed' } }

export default function OPDMonitoring() {
  const [departments, setDepartments] = useState(initialDepts)
  const [currentToken, setCurrentToken] = useState(47)
  const [userToken] = useState(52)
  const [alertEnabled, setAlertEnabled] = useState(false)
  const [hospital, setHospital] = useState('City General Hospital')

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentToken(prev => {
        const next = prev + 1
        if (alertEnabled && next >= userToken - 2) {
          alert('🔔 Your turn is approaching! Only 2 tokens away.')
          setAlertEnabled(false)
        }
        return next > 60 ? 40 : next
      })
      setDepartments(prev => prev.map(d => ({
        ...d,
        currentToken: d.status === 'active' ? d.currentToken + 1 : d.currentToken,
        totalWaiting: d.status === 'active' ? Math.max(0, d.totalWaiting - 1) : d.totalWaiting,
      })))
    }, 5000)
    return () => clearInterval(interval)
  }, [alertEnabled, userToken])

  const waitTime = Math.max(0, (userToken - currentToken) * 3)
  const totalInQueue = departments.reduce((sum, d) => sum + d.totalWaiting, 0)

  const stats = [
    { icon: ListOrdered, label: 'Total in Queue', value: totalInQueue },
    { icon: Clock, label: 'Avg Wait', value: '12 min' },
    { icon: Stethoscope, label: 'Active Doctors', value: departments.filter(d => d.status === 'active').length },
    { icon: DoorOpen, label: 'Open OPDs', value: departments.filter(d => d.status !== 'closed').length },
  ]

  const tokenRange = Array.from({ length: 21 }, (_, i) => currentToken - 5 + i)

  return (
    <div className="opd-page">
      <div className="page-header">
        <div className="opd-title-row">
          <h1><Activity size={24} /> Live OPD Monitoring</h1>
          <span className="live-badge"><span className="live-dot"></span> LIVE</span>
        </div>
        <select className="hospital-select" value={hospital} onChange={(e) => setHospital(e.target.value)}>
          <option>City General Hospital</option>
          <option>AIIMS Delhi</option>
          <option>Safdarjung Hospital</option>
        </select>
      </div>

      <div className="token-display">
        <div className="current-token-card">
          <span className="token-label">Now Serving</span>
          <div className="token-circle">
            <span className="token-number">{currentToken}</span>
          </div>
        </div>
        <div className="your-token-card">
          <span className="token-label">Your Token</span>
          <div className="token-circle your-token">
            <span className="token-number">{userToken}</span>
          </div>
          <span className="wait-estimate">~{waitTime} min wait</span>
        </div>
      </div>

      <div className="token-progress">
        <div className="token-bar">
          {tokenRange.map(t => (
            <div key={t} className={`token-pip ${t < currentToken ? 'done' : ''} ${t === currentToken ? 'current' : ''} ${t === userToken ? 'yours' : ''}`}>
              {t}
            </div>
          ))}
        </div>
      </div>

      <div className="stats-row">
        {stats.map((s, i) => (
          <div key={i} className="summary-card">
            <s.icon size={22} className="summary-icon" />
            <span className="summary-value">{s.value}</span>
            <span className="summary-label">{s.label}</span>
          </div>
        ))}
      </div>

      <div className="opd-table-section">
        <div className="list-header">
          <h2>Department-wise OPD Status</h2>
          <div className="opd-actions">
            <button className="btn btn-outline btn-sm" onClick={() => setAlertEnabled(!alertEnabled)}>
              {alertEnabled ? <BellOff size={14} /> : <Bell size={14} />}
              {alertEnabled ? 'Alerts On' : 'Alert Me'}
            </button>
            <button className="btn btn-outline btn-sm" onClick={() => setDepartments(initialDepts)}>
              <RefreshCcw size={14} /> Refresh
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>Department</th><th>Doctor</th><th>Current Token</th><th>Waiting</th><th>Status</th></tr>
            </thead>
            <tbody>
              {departments.map(d => (
                <tr key={d.id}>
                  <td className="td-name">{d.department}</td>
                  <td>{d.doctor}</td>
                  <td><span className="token-badge">{d.currentToken}</span></td>
                  <td>{d.totalWaiting}</td>
                  <td><span className="status-badge" style={{ background: statusConfig[d.status].color }}>{statusConfig[d.status].label}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
