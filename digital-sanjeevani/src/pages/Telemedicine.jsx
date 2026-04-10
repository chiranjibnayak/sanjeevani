import { useState } from 'react'
import { Video, Mic, MicOff, Camera, CameraOff, Monitor, PhoneOff, MessageSquare, Send, Star, Circle } from 'lucide-react'

const doctors = [
  { id: 1, name: 'Dr. Ananya Patel', specialty: 'General Medicine', rating: 4.8, online: true },
  { id: 2, name: 'Dr. Rajesh Kumar', specialty: 'Orthopedics', rating: 4.5, online: true },
  { id: 3, name: 'Dr. Sneha Gupta', specialty: 'Pediatrics', rating: 4.9, online: false },
  { id: 4, name: 'Dr. Vikram Singh', specialty: 'ENT', rating: 4.3, online: true },
]

const pastConsultations = [
  { date: '2026-04-05', doctor: 'Dr. Ananya Patel', duration: '15 min', diagnosis: 'Upper respiratory infection', prescription: true },
  { date: '2026-03-28', doctor: 'Dr. Rajesh Kumar', duration: '20 min', diagnosis: 'Mild sprain — left ankle', prescription: true },
  { date: '2026-03-15', doctor: 'Dr. Sneha Gupta', duration: '10 min', diagnosis: 'Routine checkup — all normal', prescription: false },
]

export default function Telemedicine() {
  const [inCall, setInCall] = useState(false)
  const [selectedDoctor, setSelectedDoctor] = useState(null)
  const [micOn, setMicOn] = useState(true)
  const [cameraOn, setCameraOn] = useState(true)
  const [chatOpen, setChatOpen] = useState(false)
  const [messages, setMessages] = useState([
    { from: 'doctor', text: 'Hello! How are you feeling today?', time: '10:01 AM' },
    { from: 'patient', text: 'I have a persistent headache and mild fever since yesterday.', time: '10:02 AM' },
    { from: 'doctor', text: 'I see. How high is the fever? Any other symptoms like body aches or cough?', time: '10:03 AM' },
  ])
  const [newMsg, setNewMsg] = useState('')

  const startCall = (doctor) => {
    setSelectedDoctor(doctor)
    setInCall(true)
  }

  const endCall = () => {
    setInCall(false)
    setSelectedDoctor(null)
    setChatOpen(false)
  }

  const sendMessage = () => {
    if (!newMsg.trim()) return
    setMessages([...messages, { from: 'patient', text: newMsg, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }])
    setNewMsg('')
    // simulate doctor reply
    setTimeout(() => {
      setMessages(prev => [...prev, { from: 'doctor', text: 'Thank you for sharing. Let me check that for you.', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }])
    }, 2000)
  }

  return (
    <div className="telemedicine-page">
      <div className="page-header">
        <h1><Video size={24} /> Telemedicine Consultation</h1>
      </div>

      {!inCall ? (
        <>
          <section className="doctors-section">
            <h2>Available Doctors</h2>
            <div className="doctors-grid">
              {doctors.map(d => (
                <div key={d.id} className="doctor-card">
                  <div className="doctor-avatar">
                    <span className="doctor-initials">{d.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</span>
                    <span className={`online-dot ${d.online ? 'online' : 'offline'}`}></span>
                  </div>
                  <h4>{d.name}</h4>
                  <p className="doctor-specialty">{d.specialty}</p>
                  <div className="doctor-rating">
                    <Star size={14} fill="#FFC107" stroke="#FFC107" /> {d.rating}
                  </div>
                  <span className={`availability-tag ${d.online ? 'available' : 'unavailable'}`}>
                    <Circle size={8} fill={d.online ? '#2E7D32' : '#9E9E9E'} /> {d.online ? 'Online' : 'Offline'}
                  </span>
                  <button
                    className="btn btn-teal btn-full"
                    disabled={!d.online}
                    onClick={() => startCall(d)}
                  >
                    <Video size={16} /> {d.online ? 'Consult Now' : 'Unavailable'}
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="consult-history">
            <h2>Consultation History</h2>
            <div className="table-wrap" style={{ padding: '0 32px' }}>
              <table className="data-table">
                <thead>
                  <tr><th>Date</th><th>Doctor</th><th>Duration</th><th>Diagnosis</th><th>Prescription</th></tr>
                </thead>
                <tbody>
                  {pastConsultations.map((c, i) => (
                    <tr key={i}>
                      <td>{c.date}</td>
                      <td className="td-name">{c.doctor}</td>
                      <td>{c.duration}</td>
                      <td>{c.diagnosis}</td>
                      <td>{c.prescription ? <button className="btn btn-outline btn-sm">📄 View</button> : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : (
        <div className="call-layout">
          <div className={`video-area ${chatOpen ? 'with-chat' : ''}`}>
            <div className="main-video">
              <div className="video-placeholder">
                <Video size={60} />
                <p>{selectedDoctor?.name}</p>
                <span className="call-status">🟢 Connected</span>
              </div>
              <div className="self-video">
                <span>You</span>
                {!cameraOn && <CameraOff size={20} />}
              </div>
            </div>

            <div className="call-controls">
              <button className={`control-btn ${!micOn ? 'off' : ''}`} onClick={() => setMicOn(!micOn)} aria-label="Toggle mic">
                {micOn ? <Mic size={20} /> : <MicOff size={20} />}
              </button>
              <button className={`control-btn ${!cameraOn ? 'off' : ''}`} onClick={() => setCameraOn(!cameraOn)} aria-label="Toggle camera">
                {cameraOn ? <Camera size={20} /> : <CameraOff size={20} />}
              </button>
              <button className="control-btn" aria-label="Share screen"><Monitor size={20} /></button>
              <button className="control-btn end-call" onClick={endCall} aria-label="End call"><PhoneOff size={20} /></button>
              <button className={`control-btn ${chatOpen ? 'active' : ''}`} onClick={() => setChatOpen(!chatOpen)} aria-label="Toggle chat">
                <MessageSquare size={20} />
              </button>
            </div>
          </div>

          {chatOpen && (
            <div className="chat-sidebar">
              <h3>Chat</h3>
              <div className="chat-messages">
                {messages.map((m, i) => (
                  <div key={i} className={`chat-bubble ${m.from}`}>
                    <p>{m.text}</p>
                    <small>{m.time}</small>
                  </div>
                ))}
              </div>
              <div className="chat-input">
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={newMsg}
                  onChange={(e) => setNewMsg(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                />
                <button onClick={sendMessage}><Send size={16} /></button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
