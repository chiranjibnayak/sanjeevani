import { WifiOff, RefreshCcw, Wifi, Plane, MapPin } from 'lucide-react'

export default function NoInternet() {
  const handleRetry = () => window.location.reload()

  return (
    <div className="nointernet-page">
      <div className="nointernet-content">
        <div className="wifi-off-icon">
          <WifiOff size={64} />
        </div>

        <div className="reception-illustration">
          <div className="reception-desk">
            <span className="nurse-icon">👩‍⚕️</span>
            <span className="welcome-sign">Welcome</span>
            <span className="plant-icon">🌿</span>
          </div>
        </div>

        <h1>No Internet Connection</h1>
        <p className="nointernet-sub">Please check your network and try again.</p>

        <div className="reassurance-card">
          <span>🌿</span>
          <p>We'll be here when you're back online. Your health journey continues once you reconnect. Stay safe!</p>
        </div>

        <button className="btn btn-retry" onClick={handleRetry}>
          <RefreshCcw size={18} /> Retry Connection
        </button>

        <div className="tips-section">
          <h4>Quick Tips</h4>
          <div className="tips-list">
            <div className="tip-item"><Wifi size={16} /> Check your Wi-Fi connection</div>
            <div className="tip-item"><Plane size={16} /> Toggle airplane mode off</div>
            <div className="tip-item"><MapPin size={16} /> Move to a better signal area</div>
          </div>
        </div>

        <div className="nointernet-footer">
          <p>🩺 Digital Sanjeevani — Your Health, Our Priority</p>
        </div>
      </div>
    </div>
  )
}
