import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const role = user?.role && ['parent', 'mentor', 'student'].includes(user.role) ? user.role : 'parent';
  const navLinks = [];
  if (role === 'parent') {
    navLinks.push({ to: '/', label: 'Dashboard' });
    navLinks.push({ to: '/students', label: 'Students' });
  } else if (role === 'mentor') {
    navLinks.push({ to: '/', label: 'Dashboard' });
  } else if (role === 'student') {
    navLinks.push({ to: '/', label: 'Dashboard' });
    navLinks.push({ to: '/bookings', label: 'My Lessons' });
    navLinks.push({ to: '/assignments', label: 'Assignments' });
    navLinks.push({ to: '/tests', label: 'Tests' });
  }
  if (role === 'parent' || role === 'mentor') {
    navLinks.push({ to: '/lessons', label: 'Lessons' });
    navLinks.push({ to: '/bookings', label: 'Bookings' });
    navLinks.push({ to: '/summarize', label: 'Summarize' });
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 text-slate-800">
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            <Link to="/" className="flex items-center gap-2 text-xl font-bold text-indigo-600 hover:text-indigo-700">
              <span className="hidden sm:inline">Mentora</span>
              <span className="sm:hidden">M</span>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-indigo-600 hover:bg-indigo-50/80 transition"
                >
                  {label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              <span className="hidden sm:inline text-sm text-slate-500">
                {user?.name} <span className="text-indigo-600 font-medium">({user?.role})</span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-2 rounded-lg text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
              >
                Logout
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen((o) => !o)}
                className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                aria-label="Menu"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {mobileOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
            </div>
          </div>

          {mobileOpen && (
            <nav className="md:hidden py-4 border-t border-slate-200 space-y-1">
              {navLinks.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className="block px-4 py-3 rounded-lg text-slate-700 hover:bg-indigo-50 font-medium"
                >
                  {label}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
