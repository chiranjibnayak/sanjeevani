import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { User, Mail, Phone, Lock, Stethoscope, ShieldCheck } from 'lucide-react'

export default function SignUp() {
  const { signup, loginWithGoogle } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '', role: 'patient' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const errs = {}
    if (!form.name.trim()) errs.name = 'Name is required'
    if (!form.email.includes('@')) errs.email = 'Valid email is required'
    if (form.phone.length < 10) errs.phone = 'Valid phone number required'
    if (form.password.length < 6) errs.password = 'Password must be 6+ characters'
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    setTimeout(() => {
      const result = signup(form)
      if (result.success) {
        navigate('/home')
      }
      setLoading(false)
    }, 800)
  }

  const handleGoogleSignIn = async () => {
    setLoading(true)
    const result = await loginWithGoogle()
    if (result.success) {
      navigate('/home')
    } else {
      setErrors({ ...errors, general: result.error })
    }
    setLoading(false)
  }

  const updateField = (field, value) => {
    setForm({ ...form, [field]: value })
    if (errors[field]) setErrors({ ...errors, [field]: '' })
  }

  const roles = [
    { value: 'patient', label: 'Patient', icon: '🏥', desc: 'Book appointments & log symptoms' },
    { value: 'asha', label: 'ASHA Worker', icon: '👩‍⚕️', desc: 'Manage patients & slots' },
    { value: 'doctor', label: 'Doctor', icon: '⚕️', desc: 'View patients & monitor OPD' },
  ]

  return (
    <div className="auth-page">
      <div className="auth-bg-pattern"></div>
      <div className="auth-card auth-card-wide">
        <div className="auth-header">
          <Stethoscope size={40} className="auth-logo" />
          <h1>Create Account</h1>
          <p className="auth-subtitle">Join Digital Sanjeevani</p>
        </div>

        {errors.general && <div className="auth-error" role="alert">{errors.general}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="role-selector">
            {roles.map(r => (
              <label key={r.value} className={`role-option ${form.role === r.value ? 'selected' : ''}`}>
                <input type="radio" name="role" value={r.value} checked={form.role === r.value} onChange={(e) => updateField('role', e.target.value)} />
                <span className="role-icon">{r.icon}</span>
                <span className="role-label">{r.label}</span>
                <span className="role-desc">{r.desc}</span>
              </label>
            ))}
          </div>

          <div className="input-group">
            <User size={18} className="input-icon" />
            <input type="text" placeholder="Full Name" value={form.name} onChange={(e) => updateField('name', e.target.value)} aria-label="Full name" />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          <div className="form-row">
            <div className="input-group">
              <Mail size={18} className="input-icon" />
              <input type="email" placeholder="Email Address" value={form.email} onChange={(e) => updateField('email', e.target.value)} aria-label="Email" />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>
            <div className="input-group">
              <Phone size={18} className="input-icon" />
              <input type="tel" placeholder="Phone Number" value={form.phone} onChange={(e) => updateField('phone', e.target.value)} aria-label="Phone" />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="input-group">
              <Lock size={18} className="input-icon" />
              <input type="password" placeholder="Password" value={form.password} onChange={(e) => updateField('password', e.target.value)} aria-label="Password" />
              {errors.password && <span className="field-error">{errors.password}</span>}
            </div>
            <div className="input-group">
              <ShieldCheck size={18} className="input-icon" />
              <input type="password" placeholder="Confirm Password" value={form.confirmPassword} onChange={(e) => updateField('confirmPassword', e.target.value)} aria-label="Confirm password" />
              {errors.confirmPassword && <span className="field-error">{errors.confirmPassword}</span>}
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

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
          Sign Up with Google
        </button>

        <div className="auth-footer" style={{ marginTop: '16px' }}>
          <p>Already have an account? <Link to="/login">Login</Link></p>
        </div>
      </div>
    </div>
  )
}
