import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { User, Mail, Phone, Lock, Stethoscope, ShieldCheck } from 'lucide-react'

export default function SignUp() {
  const { signup } = useAuth()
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

        <div className="auth-footer">
          <p>Already have an account? <Link to="/login">Login</Link></p>
        </div>
      </div>
    </div>
  )
}
