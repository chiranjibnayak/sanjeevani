import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Mail, Lock, Phone, Stethoscope, Smartphone } from 'lucide-react'

export default function Login() {
  const { login, loginWithOTP, loginWithGoogle, sendOTP, verifyOTP } = useAuth()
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

  const handleSendOTP = async () => {
    if (otpPhone.length < 10) {
      setError('Please enter a valid phone number')
      return
    }
    setError('')
    setLoading(true)
    const result = await sendOTP(otpPhone, 'send-otp-btn')
    if (result.success) {
      setOtpSent(true)
    } else {
      setError(result.error)
    }
    setLoading(false)
  }

  const handleOTPLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    const result = await verifyOTP(otp)
    if (result.success) {
      navigate('/home')
    } else {
      setError(result.error)
    }
    setLoading(false)
  }

  const handleGoogleSignIn = async () => {
    setLoading(true)
    const result = await loginWithGoogle()
    if (result.success) {
      navigate('/home')
    } else {
      setError(result.error)
    }
    setLoading(false)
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
              {!otpSent && <button type="button" id="send-otp-btn" className="btn-inline" onClick={handleSendOTP} disabled={loading}>
                {loading ? 'Sending...' : 'Send OTP'}
              </button>}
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

        <div className="auth-divider">
          <span>OR</span>
        </div>
        
        <button type="button" className="btn btn-full google-signin-btn" onClick={handleGoogleSignIn} disabled={loading}>
          <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Continue with Google
        </button>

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
