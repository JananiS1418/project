import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const cards = {
  parent: [
    { to: '/students', label: 'My Students', desc: 'Create students and give them login', icon: '👥' },
    { to: '/lessons', label: 'Lessons', desc: 'Browse and book lessons for your students', icon: '📚' },
    { to: '/bookings', label: 'Bookings', desc: 'Assign students to lessons', icon: '📅' },
    { to: '/summarize', label: 'Summarize', desc: 'AI-powered text summarization', icon: '✨' },
  ],
  mentor: [
    { to: '/lessons', label: 'My Lessons', desc: 'Create and manage lessons & sessions', icon: '📚' },
    { to: '/bookings', label: 'Bookings', desc: 'See who is enrolled in your lessons', icon: '📅' },
    { to: '/summarize', label: 'Summarize', desc: 'AI-powered text summarization', icon: '✨' },
  ],
  student: [
    { to: '/bookings', label: 'My Lessons', desc: 'Lessons you are enrolled in', icon: '📚' },
    { to: '/assignments', label: 'Assignments', desc: 'View and submit assignments', icon: '📝' },
    { to: '/tests', label: 'Tests', desc: 'Take tests and see scores', icon: '📋' },
    { to: '/summarize', label: 'Summarize', desc: 'AI-powered text summarization', icon: '✨' },
  ],
};

export default function Dashboard() {
  const { user } = useAuth();
  const role = user?.role || 'parent';
  const items = cards[role] || cards.parent;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
          Welcome back, {user?.name}
        </h1>
        <p className="mt-1 text-slate-600">
          {role === 'student' && 'View your lessons, assignments and tests.'}
          {role === 'parent' && 'Manage your students and their lesson bookings.'}
          {role === 'mentor' && 'Manage your lessons and view enrollments.'}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
        {items.map(({ to, label, desc, icon }) => (
          <Link
            key={to}
            to={to}
            className="group block p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md hover:border-indigo-200 transition duration-200"
          >
            <span className="text-3xl">{icon}</span>
            <h2 className="mt-3 font-semibold text-slate-800 group-hover:text-indigo-600 transition">
              {label}
            </h2>
            <p className="mt-1 text-sm text-slate-500">{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
