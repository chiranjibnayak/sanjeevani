import { useState } from 'react'
import { Droplets, Search, MapPin, Phone, Heart, Gift } from 'lucide-react'
import { bloodBanks, donationCamps } from '../utils/mockData'
import ConfirmModal from '../components/ConfirmModal'

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']

export default function BloodBank() {
  const [selectedGroup, setSelectedGroup] = useState('')
  const [viewMode, setViewMode] = useState('list')
  const [showModal, setShowModal] = useState(false)
  const [modalAction, setModalAction] = useState({ title: '', message: '' })

  const filteredBanks = selectedGroup
    ? bloodBanks.filter(b => b.groups.includes(selectedGroup))
    : bloodBanks

  const openRequestModal = (bankName) => {
    setModalAction({ title: 'Request Blood', message: `Send blood request to ${bankName}?` })
    setShowModal(true)
  }

  const openDonateModal = () => {
    setModalAction({ title: 'Register as Donor', message: 'Would you like to register as a blood donor? You will be notified when your blood type is needed.' })
    setShowModal(true)
  }

  return (
    <div className="bloodbank-page">
      <div className="page-header bloodbank-header">
        <h1><Droplets size={28} className="blood-icon" /> Blood Bank & Donation Hub</h1>
        <button className="btn btn-danger" onClick={openDonateModal}>
          <Heart size={16} /> Become a Donor
        </button>
      </div>

      <div className="blood-search-section">
        <h3>Search by Blood Group</h3>
        <div className="blood-group-selector">
          {bloodGroups.map(g => (
            <button
              key={g}
              className={`blood-group-btn ${selectedGroup === g ? 'selected' : ''}`}
              onClick={() => setSelectedGroup(selectedGroup === g ? '' : g)}
            >
              <Droplets size={14} /> {g}
            </button>
          ))}
        </div>

        <div className="view-toggle">
          <button className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')}>📋 List View</button>
          <button className={`toggle-btn ${viewMode === 'map' ? 'active' : ''}`} onClick={() => setViewMode('map')}>🗺️ Map View</button>
        </div>
      </div>

      {viewMode === 'list' ? (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>Hospital / Blood Bank</th><th>Address</th><th>Available Groups</th><th>Distance</th><th>Contact</th><th>Action</th></tr>
            </thead>
            <tbody>
              {filteredBanks.map(b => (
                <tr key={b.id}>
                  <td className="td-name">{b.name}</td>
                  <td>{b.address}</td>
                  <td>
                    <div className="group-badges">
                      {b.groups.map(g => <span key={g} className="group-badge">{g}</span>)}
                    </div>
                  </td>
                  <td>{b.distance}</td>
                  <td><a href={`tel:${b.phone}`}><Phone size={14} /> Call</a></td>
                  <td><button className="btn btn-danger btn-sm" onClick={() => openRequestModal(b.name)}>Request</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="map-placeholder">
          <div className="map-visual bloodbank-map">
            {filteredBanks.map((b, i) => (
              <div key={b.id} className="map-marker" style={{ left: `${15 + i * 22}%`, top: `${25 + i * 12}%` }}>
                🩸 {b.name}<br /><small>{b.distance}</small>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="donation-section">
        <h2><Gift size={20} /> Upcoming Donation Camps</h2>
        <div className="camp-cards">
          {donationCamps.map(c => (
            <div key={c.id} className="camp-card">
              <div className="camp-date">{c.date}</div>
              <h4>{c.name}</h4>
              <p><MapPin size={14} /> {c.venue}</p>
              <p className="camp-org">Organized by: {c.organizer}</p>
              <button className="btn btn-primary btn-sm">Register Now</button>
            </div>
          ))}
        </div>
      </div>

      <div className="stats-section blood-stats">
        <div className="stat-card"><span className="stat-value">500+</span><span className="stat-label">Donors</span></div>
        <div className="stat-card"><span className="stat-value">20+</span><span className="stat-label">Blood Banks</span></div>
        <div className="stat-card"><span className="stat-value">100+</span><span className="stat-label">Lives Saved</span></div>
      </div>

      <ConfirmModal
        isOpen={showModal}
        title={modalAction.title}
        message={modalAction.message}
        confirmText="✅ Confirm"
        variant="primary"
        onConfirm={() => setShowModal(false)}
        onCancel={() => setShowModal(false)}
      />
    </div>
  )
}
