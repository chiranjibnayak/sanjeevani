import { Routes, Route, Navigate } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import { useAuth } from './contexts/AuthContext'
import { useOnlineStatus } from './hooks/useOnlineStatus'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'

// Lazy load pages for code splitting
const Login = lazy(() => import('./pages/Login'))
const SignUp = lazy(() => import('./pages/SignUp'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'))
const Home = lazy(() => import('./pages/Home'))
const SymptomLogging = lazy(() => import('./pages/SymptomLogging'))
const AshaDashboard = lazy(() => import('./pages/AshaDashboard'))
const PatientDetail = lazy(() => import('./pages/PatientDetail'))
const EmergencySOS = lazy(() => import('./pages/EmergencySOS'))
const DiseaseScanner = lazy(() => import('./pages/DiseaseScanner'))
const Booking = lazy(() => import('./pages/Booking'))
const MyAppointments = lazy(() => import('./pages/MyAppointments'))
const BloodBank = lazy(() => import('./pages/BloodBank'))
const OPDMonitoring = lazy(() => import('./pages/OPDMonitoring'))
const Telemedicine = lazy(() => import('./pages/Telemedicine'))
const HealthReports = lazy(() => import('./pages/HealthReports'))
const Profile = lazy(() => import('./pages/Profile'))
const NotFound = lazy(() => import('./pages/NotFound'))
const NoInternet = lazy(() => import('./pages/NoInternet'))

function LoadingFallback() {
  return (
    <div className="loading-screen">
      <div className="loader-pulse"></div>
      <p>Loading...</p>
    </div>
  )
}

function App() {
  const { user } = useAuth()
  const isOnline = useOnlineStatus()

  if (!isOnline) {
    return (
      <Suspense fallback={<LoadingFallback />}>
        <NoInternet />
      </Suspense>
    )
  }

  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        <Route element={<Layout />}>
          {/* Public routes */}
          <Route path="/login" element={user ? <Navigate to="/home" /> : <Login />} />
          <Route path="/signup" element={user ? <Navigate to="/home" /> : <SignUp />} />
          <Route path="/forgot-password" element={user ? <Navigate to="/home" /> : <ForgotPassword />} />

          {/* Protected routes — All roles */}
          <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/sos" element={<ProtectedRoute><EmergencySOS /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/telemedicine" element={<ProtectedRoute><Telemedicine /></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute><HealthReports /></ProtectedRoute>} />

          {/* Role-based routes */}
          <Route path="/symptoms" element={<ProtectedRoute allowedRoles={['patient', 'doctor']}><SymptomLogging /></ProtectedRoute>} />
          <Route path="/asha-dashboard" element={<ProtectedRoute allowedRoles={['asha', 'doctor']}><AshaDashboard /></ProtectedRoute>} />
          <Route path="/patient/:id" element={<ProtectedRoute allowedRoles={['asha', 'doctor']}><PatientDetail /></ProtectedRoute>} />
          <Route path="/scanner" element={<ProtectedRoute allowedRoles={['patient', 'doctor']}><DiseaseScanner /></ProtectedRoute>} />
          <Route path="/booking" element={<ProtectedRoute allowedRoles={['patient', 'asha']}><Booking /></ProtectedRoute>} />
          <Route path="/my-appointments" element={<ProtectedRoute allowedRoles={['patient', 'asha']}><MyAppointments /></ProtectedRoute>} />
          <Route path="/blood-bank" element={<ProtectedRoute allowedRoles={['patient', 'asha']}><BloodBank /></ProtectedRoute>} />
          <Route path="/opd" element={<ProtectedRoute allowedRoles={['patient', 'doctor']}><OPDMonitoring /></ProtectedRoute>} />

          {/* Redirects & fallbacks */}
          <Route path="/" element={<Navigate to={user ? '/home' : '/login'} />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}

export default App
