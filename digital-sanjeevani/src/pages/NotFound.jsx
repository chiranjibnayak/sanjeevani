import { Link } from 'react-router-dom'
import { Home, Mic, CalendarDays, Siren, Droplets, Search, Stethoscope } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="notfound-page">
      <div className="notfound-bg-pattern"></div>
      <div className="notfound-content">
        <div className="notfound-illustration">
          <span className="four">4</span>
          <Stethoscope size={80} className="stethoscope-zero" />
          <span className="four">4</span>
        </div>

        <h1>Oops! Page Not Found</h1>
        <p className="notfound-desc">
          The page you're looking for seems to have wandered off. Don't worry — your health journey is still on track. Let's get you back home.
        </p>

        <Link to="/home" className="btn btn-primary btn-lg">
          <Home size={18} /> Return to Home
        </Link>

        <div className="notfound-links">
          <p>Or explore:</p>
          <div className="quick-links">
            <Link to="/symptoms"><Mic size={14} /> Symptom Logging</Link>
            <Link to="/booking"><CalendarDays size={14} /> Book Appointment</Link>
            <Link to="/sos"><Siren size={14} /> Emergency SOS</Link>
            <Link to="/blood-bank"><Droplets size={14} /> Blood Bank</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
