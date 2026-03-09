import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { bookings as bookingsApi, students as studentsApi, lessons as lessonsApi } from '../lib/api';

export default function Bookings() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [students, setStudents] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [studentId, setStudentId] = useState('');
  const [lessonId, setLessonId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadBookings = async () => {
    try {
      const { bookings } = await bookingsApi.list();
      setList(bookings || []);
    } catch (e) {
      setError(e.error || 'Failed to load bookings');
    }
  };

  useEffect(() => {
    loadBookings();
    if (user?.role === 'parent') {
      studentsApi.list().then((r) => setStudents(r.students || []));
      lessonsApi.list().then((r) => setLessons(r.lessons || []));
    } else if (user?.role === 'mentor') {
      lessonsApi.list().then((r) => setLessons(r.lessons || []));
    }
  }, [user?.role]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!studentId || !lessonId) return;
    setError('');
    setLoading(true);
    try {
      await bookingsApi.create({ studentId, lessonId });
      setStudentId('');
      setLessonId('');
      loadBookings();
    } catch (e) {
      setError(e.error || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  const isStudent = user?.role === 'student';
  const isParent = user?.role === 'parent';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
          {isStudent ? 'My Lessons' : 'Bookings'}
        </h1>
        <p className="mt-1 text-slate-600 text-sm sm:text-base">
          {isStudent
            ? 'Lessons you are enrolled in. Open a lesson to see sessions, assignments and tests.'
            : 'Bookings assign a student to a lesson so they can attend sessions, see assignments and take tests.'}
        </p>
      </div>
      {error && (
        <div className="p-4 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>
      )}

      {/* Parent only: form to book a student into a lesson */}
      {isParent && students.length > 0 && (
        <form onSubmit={handleCreate} className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm space-y-4">
          <h2 className="font-semibold text-slate-800">Book a lesson for a student</h2>
          <div>
            <label className="block text-sm text-slate-600 mb-1">Student</label>
            <select
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
              required
            >
              <option value="">Select student</option>
              {students.map((s) => (
                <option key={s._id} value={s._id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1">Lesson</label>
            <select
              value={lessonId}
              onChange={(e) => setLessonId(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
              required
            >
              <option value="">Select lesson</option>
              {lessons.map((l) => (
                <option key={l._id} value={l._id}>{l.title}</option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            Create Booking
          </button>
        </form>
      )}

      {/* Student: lesson cards with Assignments, Tests, View lesson */}
      {isStudent && (
        <div className="space-y-4">
          {list.length === 0 && (
            <p className="py-8 text-center text-slate-500 rounded-xl bg-white border border-slate-200">
              You are not enrolled in any lessons yet. Ask your parent to book you into a lesson.
            </p>
          )}
          {list.map((b) => {
            const lesson = b.lessonId;
            if (!lesson) return null;
            const id = lesson._id;
            return (
              <div
                key={b._id}
                className="p-5 sm:p-6 rounded-xl bg-white border border-slate-200 shadow-sm"
              >
                <h2 className="text-lg font-semibold text-slate-800">{lesson.title}</h2>
                {lesson.description && (
                  <p className="mt-1 text-slate-600 text-sm">{lesson.description}</p>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    to={`/lessons/${id}`}
                    className="inline-flex items-center px-3 py-2 rounded-lg bg-slate-100 text-slate-700 text-sm font-medium hover:bg-slate-200"
                  >
                    View lesson & sessions
                  </Link>
                  <Link
                    to={`/lessons/${id}/assignments`}
                    className="inline-flex items-center px-3 py-2 rounded-lg bg-indigo-100 text-indigo-700 text-sm font-medium hover:bg-indigo-200"
                  >
                    Assignments (tasks)
                  </Link>
                  <Link
                    to={`/lessons/${id}/tests`}
                    className="inline-flex items-center px-3 py-2 rounded-lg bg-indigo-100 text-indigo-700 text-sm font-medium hover:bg-indigo-200"
                  >
                    Tests
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Parent: list of bookings (Student → Lesson) */}
      {isParent && (
        <div>
          <h2 className="font-semibold text-slate-800 mb-3">All bookings</h2>
          <ul className="space-y-2">
            {list.length === 0 && (
              <li className="py-6 text-slate-500 text-center rounded-xl bg-white border border-slate-200">
                No bookings yet. Create one above.
              </li>
            )}
            {list.map((b) => (
              <li
                key={b._id}
                className="p-4 rounded-xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-2"
              >
                <span className="text-slate-800">
                  <strong>{b.studentId?.name}</strong> → {b.lessonId?.title}
                </span>
                {b.lessonId?._id && (
                  <Link
                    to={`/lessons/${b.lessonId._id}`}
                    className="text-sm text-indigo-600 hover:underline"
                  >
                    View lesson
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Mentor: list of bookings for their lessons */}
      {user?.role === 'mentor' && (
        <ul className="space-y-2">
          {list.length === 0 && (
            <li className="py-6 text-slate-500 text-center rounded-xl bg-white border border-slate-200">
              No bookings for your lessons yet.
            </li>
          )}
          {list.map((b) => (
            <li
              key={b._id}
              className="p-4 rounded-xl bg-white border border-slate-200 flex items-center justify-between"
            >
              <span className="text-slate-800">
                {b.studentId?.name} → {b.lessonId?.title}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
