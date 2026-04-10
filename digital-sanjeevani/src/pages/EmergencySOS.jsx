import { useState, useEffect } from 'react'
import { Siren, Phone, MapPin, Share2, Shield } from 'lucide-react'
import ConfirmModal from '../components/ConfirmModal'
import { hospitals, emergencyContacts } from '../utils/mockData'

export default function EmergencySOS() {
  const [location, setLocation] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [sosSent, setSosSent] = useState(false)
  const [shareLocation, setShareLocation] = useState(false)

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => setLocation({ lat: 28.6139, lng: 77.2090 }) // Default Delhi
      )
    } else {
      setLocation({ lat: 28.6139, lng: 77.2090 })
    }
  }, [])

  const triggerSOS = () => {
    setSosSent(true)
    setShowModal(false)
    // In production: call emergency API
    setTimeout(() => setSosSent(false), 10000)
  }

  return (
    <div className="sos-page">
      <div className="sos-header">
        <h1>🚨 Emergency SOS</h1>
        <p>Press the button for immediate assistance</p>
      </div>

      <div className="sos-center">
        <button
          className={`sos-button ${sosSent ? 'sos-active' : ''}`}
          onClick={() => setShowModal(true)}
          aria-label="Trigger Emergency SOS"
        >
          <Siren size={60} />
          <span className="sos-ring"></span>
          <span className="sos-ring delay-1"></span>
          <span className="sos-ring delay-2"></span>
        </button>
        <p className="sos-label">{sosSent ? '🚑 Help is on the way!' : 'Press for immediate help'}</p>
      </div>

      {sosSent && (
        <div className="sos-alert-banner">
          <Siren size={20} /> Emergency services have been notified. Stay calm.
        </div>
      )}

      <div className="sos-location-section">
        <h3><MapPin size={18} /> Your Location</h3>
        {location ? (
          <p className="location-coords">📍 Lat: {location.lat.toFixed(4)}, Lng: {location.lng.toFixed(4)}</p>
        ) : (
          <p>Fetching location...</p>
        )}
        <label className="share-toggle">
          <input type="checkbox" checked={shareLocation} onChange={(e) => setShareLocation(e.target.checked)} />
          <span className="toggle-slider"></span>
          <Share2 size={16} /> Share Live Location with Responders
        </label>
      </div>

      <div className="sos-map-section">
        <h3>Nearby Emergency Services</h3>
        <div className="map-placeholder">
          <div className="map-visual">
            {location && <div className="map-user-marker">📍 You</div>}
            {hospitals.map(h => (
              <div key={h.id} className="map-marker" style={{ left: `${20 + h.id * 25}%`, top: `${30 + h.id * 15}%` }}>
                🏥 {h.name}<br /><small>{h.distance}</small>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="emergency-contacts">
        <h3><Phone size={18} /> Emergency Contacts</h3>
        <div className="contacts-grid">
          {emergencyContacts.map((c, i) => (
            <a key={i} href={`tel:${c.number}`} className="contact-card">
              <span className="contact-icon">{c.icon}</span>
              <span className="contact-label">{c.label}</span>
              <span className="contact-number">{c.number}</span>
            </a>
          ))}
        </div>
      </div>

      <ConfirmModal
        isOpen={showModal}
        title="Confirm Emergency"
        message="This will notify emergency services and nearby hospitals. Are you sure?"
        confirmText="🚨 Yes, Send SOS"
        cancelText="Cancel"
        variant="danger"
        onConfirm={triggerSOS}
        onCancel={() => setShowModal(false)}
      />
    </div>
  )
}
