import { useState, useRef } from 'react'
import { Mic, MicOff, Send, AlertCircle, CheckCircle } from 'lucide-react'
import { symptoms as initialSymptoms } from '../utils/mockData'

const severityColors = { mild: '#2E7D32', moderate: '#EF6C00', high: '#C62828' }

export default function SymptomLogging() {
  const [symptoms, setSymptoms] = useState(initialSymptoms)
  const [input, setInput] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [savedMsg, setSavedMsg] = useState('')
  const recognitionRef = useRef(null)

  const startVoice = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Speech recognition not supported in this browser. Please use Chrome.')
      return
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    recognitionRef.current = new SpeechRecognition()
    recognitionRef.current.continuous = false
    recognitionRef.current.interimResults = false
    recognitionRef.current.lang = 'en-IN'

    recognitionRef.current.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      setInput(prev => prev ? prev + ' ' + transcript : transcript)
      setIsListening(false)
    }
    recognitionRef.current.onerror = () => setIsListening(false)
    recognitionRef.current.onend = () => setIsListening(false)

    recognitionRef.current.start()
    setIsListening(true)
  }

  const stopVoice = () => {
    recognitionRef.current?.stop()
    setIsListening(false)
  }

  const submitSymptom = () => {
    if (!input.trim()) return
    const newSymptom = {
      id: Date.now(),
      name: input.split(' ').slice(0, 3).join(' '),
      severity: ['mild', 'moderate', 'high'][Math.floor(Math.random() * 3)],
      date: new Date().toISOString().split('T')[0],
      description: input,
    }
    setSymptoms([newSymptom, ...symptoms])
    setInput('')
    setSavedMsg('Symptom logged successfully!')
    setTimeout(() => setSavedMsg(''), 3000)
  }

  return (
    <div className="symptom-page">
      <div className="page-header">
        <h1>🩺 Log Your Symptoms</h1>
        <p>Use voice or text to describe what you're feeling</p>
      </div>

      <div className="voice-section">
        <button
          className={`voice-btn ${isListening ? 'listening' : ''}`}
          onClick={isListening ? stopVoice : startVoice}
          aria-label={isListening ? 'Stop listening' : 'Start voice input'}
        >
          {isListening ? <MicOff size={40} /> : <Mic size={40} />}
          <span className="voice-ring"></span>
          <span className="voice-ring delay"></span>
        </button>
        <p className="voice-status">{isListening ? '🔴 Listening...' : 'Tap to Speak'}</p>
      </div>

      <div className="symptom-input-section">
        <div className="input-group">
          <input
            type="text"
            placeholder="Type your symptoms here..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submitSymptom()}
            aria-label="Symptom description"
          />
          <button className="btn btn-primary btn-icon" onClick={submitSymptom} disabled={!input.trim()}>
            <Send size={18} /> Submit
          </button>
        </div>
      </div>

      {savedMsg && (
        <div className="success-toast">
          <CheckCircle size={18} /> {savedMsg}
        </div>
      )}

      <div className="symptoms-history">
        <h2>Logged Symptoms</h2>
        <div className="symptom-cards">
          {symptoms.map(s => (
            <div key={s.id} className="symptom-card">
              <div className="symptom-card-header">
                <h3>{s.name}</h3>
                <span className="severity-badge" style={{ background: severityColors[s.severity] }}>
                  {s.severity}
                </span>
              </div>
              <p className="symptom-desc">{s.description}</p>
              <span className="symptom-date">📅 {s.date}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
