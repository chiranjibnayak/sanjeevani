import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

const ROLE_ROUTES = {
  patient: ['/home', '/symptoms', '/booking', '/blood-bank', '/opd', '/sos', '/scanner', '/profile'],
  asha: ['/home', '/asha-dashboard', '/booking', '/blood-bank', '/sos', '/profile'],
  doctor: ['/home', '/symptoms', '/opd', '/scanner', '/asha-dashboard', '/profile'],
}

import { authAPI } from '../services/api'
import { auth, googleProvider, signInWithPopup, signInWithPhoneNumber, setupRecaptcha, signOut as fbSignOut } from '../services/firebase'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('sanjeevani_token')
      const storedUser = localStorage.getItem('sanjeevani_user')
      
      if (token && storedUser) {
        try {
          // You could optionally call authAPI.verifyToken() here
          setUser(JSON.parse(storedUser))
        } catch {
          localStorage.removeItem('sanjeevani_token')
          localStorage.removeItem('sanjeevani_user')
        }
      }
      setLoading(false)
    }
    initAuth()
  }, [])

  const login = async (email, password) => {
    try {
      const data = await authAPI.login(email, password)
      if (data.success && data.token) {
        localStorage.setItem('sanjeevani_token', data.token)
        localStorage.setItem('sanjeevani_user', JSON.stringify(data.user))
        setUser(data.user)
        return { success: true, user: data.user }
      }
      return { success: false, error: data.error || 'Login failed' }
    } catch (err) {
      if (err.offline) {
        // Fallback for demo when backend is offline
        console.warn('Backend offline, using fallback mock login')
        const mockUsers = {
          'patient@demo.com': { id: 1, name: 'Rahul Sharma', email: 'patient@demo.com', role: 'patient', phone: '+91 98765 43210', bloodGroup: 'O+', location: 'Delhi, India' },
          'asha@demo.com': { id: 2, name: 'Priya Devi', email: 'asha@demo.com', role: 'asha', phone: '+91 87654 32109', location: 'Patna, Bihar' },
          'doctor@demo.com': { id: 3, name: 'Dr. Ananya Patel', email: 'doctor@demo.com', role: 'doctor', phone: '+91 76543 21098', specialization: 'General Medicine', location: 'Mumbai, India' },
        }
        const foundUser = mockUsers[email]
        if (foundUser) {
          const token = btoa(JSON.stringify({ ...foundUser, exp: Date.now() + 86400000 }))
          localStorage.setItem('sanjeevani_token', token)
          localStorage.setItem('sanjeevani_user', JSON.stringify(foundUser))
          setUser(foundUser)
          return { success: true, user: foundUser }
        }
        return { success: false, error: 'Invalid credentials. Try patient@demo.com' }
      }
      return { success: false, error: err.error || 'An error occurred during login' }
    }
  }

  const signup = async (userData) => {
    try {
      const data = await authAPI.signup(userData)
      if (data.success && data.token) {
        localStorage.setItem('sanjeevani_token', data.token)
        localStorage.setItem('sanjeevani_user', JSON.stringify(data.user))
        setUser(data.user)
        return { success: true, user: data.user }
      }
      return { success: false, error: data.error || 'Signup failed' }
    } catch (err) {
      return { success: false, error: err.error || 'Signup failed' }
    }
  }

  const loginWithOTP = async (phone, otp) => {
    try {
      const data = await authAPI.loginOTP(phone, otp || '123456') // allow passing OTP, use default 123456 if none provided by front
      if (data.success && data.token) {
        localStorage.setItem('sanjeevani_token', data.token)
        localStorage.setItem('sanjeevani_user', JSON.stringify(data.user))
        setUser(data.user)
        return { success: true, user: data.user }
      }
      return { success: false, error: data.error || 'OTP Login failed' }
    } catch (err) {
      if (err.offline) {
        console.warn('Backend offline, using fallback OTP mock')
        const otpUser = { id: Date.now(), name: 'Rural User', phone, role: 'patient', location: 'Rural India' }
        localStorage.setItem('sanjeevani_user', JSON.stringify(otpUser))
        setUser(otpUser)
        return { success: true, user: otpUser }
      }
      return { success: false, error: err.error || 'OTP verification failed' }
    }
  }

  const logout = () => {
    localStorage.removeItem('sanjeevani_token')
    localStorage.removeItem('sanjeevani_user')
    setUser(null)
    fbSignOut(auth).catch(() => {})
  }

  const loginWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider)
      const fbUser = result.user
      const mappedUser = {
        id: fbUser.uid,
        name: fbUser.displayName || 'Google User',
        email: fbUser.email,
        role: 'patient',
        phone: fbUser.phoneNumber || '',
        avatar: fbUser.photoURL
      }
      const token = await fbUser.getIdToken()
      localStorage.setItem('sanjeevani_token', token)
      localStorage.setItem('sanjeevani_user', JSON.stringify(mappedUser))
      setUser(mappedUser)
      return { success: true, user: mappedUser }
    } catch (err) {
      console.error(err)
      return { success: false, error: err.message || 'Google Sign-In failed' }
    }
  }

  const sendOTP = async (phone, btnId) => {
    try {
      const verifier = setupRecaptcha(btnId)
      const formatPhone = phone.startsWith('+') ? phone : '+91' + phone
      const confirmationResult = await signInWithPhoneNumber(auth, formatPhone, verifier)
      window.confirmationResult = confirmationResult
      return { success: true }
    } catch (err) {
      console.error(err)
      return { success: false, error: err.message || 'Failed to send OTP via SMS' }
    }
  }

  const verifyOTP = async (otp) => {
    try {
      const result = await window.confirmationResult.confirm(otp)
      const fbUser = result.user
      const mappedUser = {
        id: fbUser.uid,
        name: 'Mobile User',
        phone: fbUser.phoneNumber,
        role: 'patient'
      }
      const token = await fbUser.getIdToken()
      localStorage.setItem('sanjeevani_token', token)
      localStorage.setItem('sanjeevani_user', JSON.stringify(mappedUser))
      setUser(mappedUser)
      return { success: true, user: mappedUser }
    } catch (err) {
      console.error(err)
      return { success: false, error: err.message || 'Invalid OTP code' }
    }
  }

  const hasAccess = (path) => {
    if (!user) return false
    const allowed = ROLE_ROUTES[user.role] || []
    return allowed.some(r => path.startsWith(r))
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, loginWithOTP, logout, hasAccess, ROLE_ROUTES, loginWithGoogle, sendOTP, verifyOTP }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
