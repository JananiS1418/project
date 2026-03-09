import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { tests as testsApi } from '../lib/api';

export default function Tests() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.role === 'student') {
      testsApi.my().then((r) => setList(r.tests || [])).catch((e) => setError(e.error || 'Failed to load'));
    } else {
      setList([]);
    }
  }, [user?.role]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">My Tests</h1>
      {error && <div className="p-4 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>}
      <ul className="space-y-4">
        {list.length === 0 && <li className="py-8 text-slate-500 text-center rounded-xl bg-white border border-slate-200">No tests yet. Get enrolled in a lesson that has tests.</li>}
        {list.map((t) => (
          <li key={t._id} className="p-4 sm:p-6 rounded-xl bg-white border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-slate-800">{t.title}</h2>
              {t.lessonId?.title && <p className="text-sm text-slate-500">Lesson: {t.lessonId.title}</p>}
              {t.submission != null && <p className="text-sm text-slate-600 mt-1">Score: {t.submission.score} / {t.questions?.length || 0}</p>}
            </div>
            {t.submission != null ? (
              <span className="text-sm text-green-600 font-medium">Submitted</span>
            ) : (
              <Link to={`/tests/${t._id}`} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">Take test</Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
