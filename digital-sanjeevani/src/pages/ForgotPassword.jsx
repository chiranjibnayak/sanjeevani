import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, Lock, ShieldCheck, Stethoscope, ArrowLeft, CheckCircle } from 'lucide-react'

export default function ForgotPassword() {
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [passwords, setPasswords] = useState({ new: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSendOTP = (e) => {
    e.preventDefault()
    if (!email.includes('@') && email.length < 10) {
      setError('Enter a valid email or phone number')
      return
    }
    setLoading(true)
    setError('')
    setTimeout(() => {
      setStep(2)
      setLoading(false)
    }, 1000)
  }

  const handleOtpChange = (index, value) => {
    if (value.length > 1) return
    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)
    // Auto-focus next
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus()
    }
  }

  const handleVerifyOTP = (e) => {
    e.preventDefault()
    const code = otp.join('')
    if (code.length !== 6) {
      setError('Please enter the complete 6-digit OTP')
      return
    }
    if (code !== '123456') {
      setError('Invalid OTP. Use 123456 for demo.')
      return
    }
    setError('')
    setStep(3)
  }

  const handleResetPassword = (e) => {
    e.preventDefault()
    if (passwords.new.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    if (passwords.new !== passwords.confirm) {
      setError('Passwords do not match')
      return
    }
    setError('')
    setLoading(true)
    setTimeout(() => {
      setStep(4) // success
      setLoading(false)
    }, 1000)
  }

  return (
    <div className="auth-page">
      <div className="auth-bg-pattern"></div>
      <div className="auth-card">
        <div className="auth-header">
          <Stethoscope size={40} className="auth-logo" />
          <h1>Reset Password</h1>
          <p className="auth-subtitle">Digital Sanjeevani Account Recovery</p>
        </div>

        {/* Step indicators */}
        <div className="step-indicators">
          {[1, 2, 3].map(s => (
            <div key={s} className={`step-dot ${step >= s ? 'active' : ''} ${step > s ? 'done' : ''}`}>
              {step > s ? <CheckCircle size={16} /> : s}
            </div>
          ))}
        </div>

        {error && <div className="auth-error">{error}</div>}

        {/* Step 1: Enter email/phone */}
        {step === 1 && (
          <form onSubmit={handleSendOTP} className="auth-form">
            <p className="step-desc">Enter your registered email or phone number to receive a verification code.</p>
            <div className="input-group">
              <Mail size={18} className="input-icon" />
              <input
                type="text"
                placeholder="Email or Phone Number"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                aria-label="Email or phone"
              />
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Sending...' : 'Send Reset Code'}
            </button>
          </form>
        )}

        {/* Step 2: Verify OTP */}
        {step === 2 && (
          <form onSubmit={handleVerifyOTP} className="auth-form">
            <p className="step-desc">Enter the 6-digit code sent to <strong>{email}</strong></p>
            <div className="otp-inputs">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  id={`otp-${i}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(i, e.target.value)}
                  className="otp-box"
                  aria-label={`OTP digit ${i + 1}`}
                />
              ))}
            </div>
            <button type="submit" className="btn btn-primary btn-full">Verify Code</button>
            <button type="button" className="btn-text" onClick={() => setStep(1)}>Resend Code</button>
          </form>
        )}

        {/* Step 3: New password */}
        {step === 3 && (
          <form onSubmit={handleResetPassword} className="auth-form">
            <p className="step-desc">Create a new password for your account.</p>
            <div className="input-group">
              <Lock size={18} className="input-icon" />
              <input
                type="password"
                placeholder="New Password"
                value={passwords.new}
                onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                required
                aria-label="New password"
              />
            </div>
            <div className="input-group">
              <ShieldCheck size={18} className="input-icon" />
              <input
                type="password"
                placeholder="Confirm New Password"
                value={passwords.confirm}
                onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                required
                aria-label="Confirm new password"
              />
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}

        {/* Step 4: Success */}
        {step === 4 && (
          <div className="reset-success">
            <CheckCircle size={60} className="success-icon" />
            <h2>Password Reset!</h2>
            <p>Your password has been updated successfully. You can now login with your new password.</p>
            <Link to="/login" className="btn btn-primary btn-full">
              Go to Login
            </Link>
          </div>
        )}

        <div className="auth-footer">
          <Link to="/login" className="back-link"><ArrowLeft size={14} /> Back to Login</Link>
        </div>

        <div className="demo-credentials">
          <small>Demo OTP: 123456</small>
        </div>
      </div>
    </div>
  )
}
