import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';

import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import AdmissionsPage from './pages/AdmissionsPage';
import LeadsPage from './pages/LeadsPage';
import CoursesPage from './pages/CoursesPage';
import StudentsPage from './pages/StudentsPage';
import StudentDashboardPage from './pages/StudentDashboardPage';
import ProReportPage from './pages/ProReportPage';
import FieldOfficerReportPage from './pages/FieldOfficerReportPage';
import ExecutiveReportPage from './pages/ExecutiveReportPage';

// Wraps routes that require authentication
function PrivateRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Layout>{children}</Layout>;
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />

      <Route path="/" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
      <Route path="/admissions" element={<PrivateRoute><AdmissionsPage /></PrivateRoute>} />
      <Route path="/leads" element={<PrivateRoute><LeadsPage /></PrivateRoute>} />
      <Route path="/students" element={<PrivateRoute><StudentsPage /></PrivateRoute>} />
      <Route path="/students/dashboard" element={<PrivateRoute><StudentDashboardPage /></PrivateRoute>} />
      <Route path="/courses" element={<PrivateRoute><CoursesPage /></PrivateRoute>} />
      <Route path="/report/pro" element={<PrivateRoute><ProReportPage /></PrivateRoute>} />

      <Route
        path="/report/field-officer"
        element={
          <PrivateRoute allowedRoles={['FIELD_OFFICER', 'ADMISSION_HEAD', 'DIRECTOR']}>
            <FieldOfficerReportPage />
          </PrivateRoute>
        }
      />

      <Route
        path="/report/executive"
        element={
          <PrivateRoute allowedRoles={['ADMISSION_HEAD', 'DIRECTOR']}>
            <ExecutiveReportPage />
          </PrivateRoute>
        }
      />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
