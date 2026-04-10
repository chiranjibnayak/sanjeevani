import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Mail, Lock, Phone, Stethoscope, Smartphone } from 'lucide-react'

export default function Login() {
  const { login, loginWithOTP } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState('email') // email or otp
  const [form, setForm] = useState({ email: '', password: '' })
  const [otpPhone, setOtpPhone] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    setTimeout(() => {
      const result = login(form.email, form.password)
      if (result.success) {
        navigate('/home')
      } else {
        setError(result.error)
      }
      setLoading(false)
    }, 800)
  }

  const handleSendOTP = () => {
    if (otpPhone.length < 10) {
      setError('Please enter a valid phone number')
      return
    }
    setOtpSent(true)
    setError('')
  }

  const handleOTPLogin = (e) => {
    e.preventDefault()
    if (otp === '123456') {
      loginWithOTP(otpPhone)
      navigate('/home')
    } else {
      setError('Invalid OTP. Use 123456 for demo.')
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-bg-pattern"></div>
      <div className="auth-card">
        <div className="auth-header">
          <Stethoscope size={40} className="auth-logo" />
          <h1>Digital Sanjeevani</h1>
          <p className="auth-subtitle">Your Health, Our Priority</p>
        </div>

        <div className="auth-mode-toggle">
          <button className={`toggle-btn ${mode === 'email' ? 'active' : ''}`} onClick={() => { setMode('email'); setError('') }}>
            <Mail size={16} /> Email Login
          </button>
          <button className={`toggle-btn ${mode === 'otp' ? 'active' : ''}`} onClick={() => { setMode('otp'); setError('') }}>
            <Smartphone size={16} /> OTP Login
          </button>
        </div>

        {error && <div className="auth-error" role="alert">{error}</div>}

        {mode === 'email' ? (
          <form onSubmit={handleLogin} className="auth-form">
            <div className="input-group">
              <Mail size={18} className="input-icon" />
              <input
                type="email"
                placeholder="Email Address"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                aria-label="Email address"
              />
            </div>
            <div className="input-group">
              <Lock size={18} className="input-icon" />
              <input
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                aria-label="Password"
              />
            </div>
            <Link to="/forgot-password" className="forgot-link">Forgot Password?</Link>
            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Signing in...' : 'Login'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleOTPLogin} className="auth-form">
            <div className="input-group">
              <Phone size={18} className="input-icon" />
              <input
                type="tel"
                placeholder="Phone Number"
                value={otpPhone}
                onChange={(e) => setOtpPhone(e.target.value)}
                required
                aria-label="Phone number"
              />
              {!otpSent && <button type="button" className="btn-inline" onClick={handleSendOTP}>Send OTP</button>}
            </div>
            {otpSent && (
              <>
                <div className="otp-sent-msg">✅ OTP sent to {otpPhone}</div>
                <div className="input-group">
                  <Lock size={18} className="input-icon" />
                  <input
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    maxLength={6}
                    aria-label="OTP code"
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-full">Verify & Login</button>
              </>
            )}
          </form>
        )}

        <div className="auth-footer">
          <p>Don't have an account? <Link to="/signup">Sign Up</Link></p>
        </div>

        <div className="demo-credentials">
          <p><strong>Demo Accounts:</strong></p>
          <small>patient@demo.com · asha@demo.com · doctor@demo.com</small>
          <small>Password: any | OTP: 123456</small>
        </div>
      </div>
    </div>
  )
}
