import { useState } from 'react'
import { ScanLine, Upload, RotateCcw, CalendarDays, AlertTriangle, CheckCircle } from 'lucide-react'

const mockResults = [
  { condition: 'Possible Skin Rash — Eczema', confidence: 85, severity: 'moderate', recommendation: 'Apply moisturizer. Consult a dermatologist if it persists for 7+ days.' },
  { condition: 'Common Cold Symptoms', confidence: 92, severity: 'mild', recommendation: 'Rest, stay hydrated, and take over-the-counter medication. See doctor if symptoms worsen.' },
  { condition: 'Potential Fungal Infection', confidence: 78, severity: 'moderate', recommendation: 'Keep the area clean and dry. Apply antifungal cream. Consult a doctor for prescription.' },
]

export default function DiseaseScanner() {
  const [scanning, setScanning] = useState(false)
  const [result, setResult] = useState(null)
  const [uploadedFile, setUploadedFile] = useState(null)

  const startScan = () => {
    setScanning(true)
    setResult(null)
    setTimeout(() => {
      setResult(mockResults[Math.floor(Math.random() * mockResults.length)])
      setScanning(false)
    }, 3000)
  }

  const handleUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      setUploadedFile(URL.createObjectURL(file))
      startScan()
    }
  }

  const severityColor = { mild: '#2E7D32', moderate: '#EF6C00', high: '#C62828' }

  return (
    <div className="scanner-page">
      <div className="page-header">
        <h1>🔬 Disease Scanner</h1>
        <p>AI-powered preliminary health assessment</p>
      </div>

      <div className="scanner-area">
        <div className={`scan-frame ${scanning ? 'scanning' : ''}`}>
          {uploadedFile ? (
            <img src={uploadedFile} alt="Uploaded scan" className="uploaded-preview" />
          ) : (
            <div className="scan-placeholder">
              <ScanLine size={60} className={scanning ? 'scan-animate' : ''} />
              <p>{scanning ? '' : 'Position affected area or upload image'}</p>
            </div>
          )}
          {scanning && (
            <div className="scan-overlay">
              <div className="scan-line"></div>
              <p className="scanning-text">Scanning<span className="dots">...</span></p>
            </div>
          )}
        </div>

        <div className="scanner-actions">
          <label className="btn btn-primary btn-icon upload-btn">
            <Upload size={18} /> Upload Image
            <input type="file" accept="image/*" onChange={handleUpload} hidden />
          </label>
          <button className="btn btn-outline" onClick={startScan} disabled={scanning}>
            <ScanLine size={18} /> {scanning ? 'Scanning...' : 'Start Scan'}
          </button>
        </div>
      </div>

      {result && (
        <div className="result-card">
          <div className="result-header">
            <CheckCircle size={24} style={{ color: '#2E7D32' }} />
            <h3>Scan Results</h3>
          </div>
          <div className="result-body">
            <div className="result-item">
              <label>Detected Condition</label>
              <p className="result-condition">{result.condition}</p>
            </div>
            <div className="result-item">
              <label>Confidence</label>
              <div className="confidence-bar">
                <div className="confidence-fill" style={{ width: `${result.confidence}%` }}></div>
                <span>{result.confidence}%</span>
              </div>
            </div>
            <div className="result-item">
              <label>Severity</label>
              <span className="severity-badge" style={{ background: severityColor[result.severity] }}>{result.severity}</span>
            </div>
            <div className="result-item">
              <label>Recommendation</label>
              <p>{result.recommendation}</p>
            </div>
          </div>
          <div className="result-actions">
            <button className="btn btn-primary"><CalendarDays size={16} /> Book Appointment</button>
            <button className="btn btn-outline" onClick={() => { setResult(null); setUploadedFile(null) }}>
              <RotateCcw size={16} /> Scan Again
            </button>
          </div>
          <div className="result-disclaimer">
            <AlertTriangle size={14} /> This is an AI-based preliminary assessment. Always consult a qualified doctor for diagnosis.
          </div>
        </div>
      )}
    </div>
  )
}
