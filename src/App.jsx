import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { ToastProvider } from './context/ToastContext.jsx'
import AdminDashboard from './pages/admin/Dashboard.jsx'
import Auth from './pages/Auth.jsx'
import DoctorDashboard from './pages/doctor/Dashboard.jsx'
import DoctorProfile from './pages/DoctorProfile.jsx'
import Home from './pages/Home.jsx'
import Appointments from './pages/patient/Appointments.jsx'
import Search from './pages/Search.jsx'
import './App.css'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/buscar" element={<Search />} />
              <Route path="/doctor/:id" element={<DoctorProfile />} />
              <Route path="/auth" element={<Auth />} />

              <Route
                path="/paciente/citas"
                element={
                  <ProtectedRoute role="patient">
                    <Appointments />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/medico/dashboard"
                element={
                  <ProtectedRoute role="doctor">
                    <DoctorDashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute role="admin">
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

