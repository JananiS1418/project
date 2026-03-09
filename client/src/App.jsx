import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import Layout from './components/Layout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Lessons from './pages/Lessons';
import LessonDetail from './pages/LessonDetail';
import Bookings from './pages/Bookings';
import Assignments from './pages/Assignments';
import LessonTests from './pages/LessonTests';
import Tests from './pages/Tests';
import TakeTest from './pages/TakeTest';
import Summarize from './pages/Summarize';
import VerifyEmail from './pages/VerifyEmail';

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-slate-500">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  const role = user.role && ['parent', 'mentor', 'student'].includes(user.role) ? user.role : 'parent';
  if (roles && !roles.includes(role)) return <Navigate to="/" replace />;
  return children;
}

function PublicOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-slate-500">Loading…</div>;
  if (user && typeof user === 'object') return <Navigate to="/" replace />;
  return children;
}

const allRoles = ['parent', 'mentor', 'student'];

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
      <Route path="/signup" element={<PublicOnly><Signup /></PublicOnly>} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/" element={<ProtectedRoute roles={allRoles}><Layout><Dashboard /></Layout></ProtectedRoute>} />
      <Route path="/students" element={<ProtectedRoute roles={['parent']}><Layout><Students /></Layout></ProtectedRoute>} />
      <Route path="/lessons" element={<ProtectedRoute roles={['parent', 'mentor']}><Layout><Lessons /></Layout></ProtectedRoute>} />
      <Route path="/lessons/:id" element={<ProtectedRoute roles={['parent', 'mentor', 'student']}><Layout><LessonDetail /></Layout></ProtectedRoute>} />
      <Route path="/lessons/:id/assignments" element={<ProtectedRoute roles={['parent', 'mentor', 'student']}><Layout><Assignments /></Layout></ProtectedRoute>} />
      <Route path="/lessons/:id/tests" element={<ProtectedRoute roles={['parent', 'mentor', 'student']}><Layout><LessonTests /></Layout></ProtectedRoute>} />
      <Route path="/bookings" element={<ProtectedRoute roles={allRoles}><Layout><Bookings /></Layout></ProtectedRoute>} />
      <Route path="/assignments" element={<ProtectedRoute roles={allRoles}><Layout><Assignments /></Layout></ProtectedRoute>} />
      <Route path="/tests" element={<ProtectedRoute roles={['student']}><Layout><Tests /></Layout></ProtectedRoute>} />
      <Route path="/tests/:id" element={<ProtectedRoute roles={['student']}><Layout><TakeTest /></Layout></ProtectedRoute>} />
      <Route path="/summarize" element={<ProtectedRoute roles={allRoles}><Layout><Summarize /></Layout></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
