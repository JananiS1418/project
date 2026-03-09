import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { lessons as lessonsApi } from '../lib/api';
import { sessions as sessionsApi } from '../lib/api';

export default function LessonDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [lesson, setLesson] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [topic, setTopic] = useState('');
  const [date, setDate] = useState('');
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [lessonRes, sessionsRes] = await Promise.all([
        lessonsApi.get(id),
        lessonsApi.sessions(id),
      ]);
      setLesson(lessonRes.lesson);
      setSessions(sessionsRes.sessions || []);
    } catch (e) {
      setError(e.error || 'Failed to load');
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleCreateSession = async (e) => {
    e.preventDefault();
    if (!topic.trim() || !date) return;
    setError('');
    setLoading(true);
    try {
      await sessionsApi.create({ lessonId: id, date, topic: topic.trim(), summary: summary.trim() });
      setTopic('');
      setDate('');
      setSummary('');
      load();
    } catch (e) {
      setError(e.error || 'Failed to create session');
    } finally {
      setLoading(false);
    }
  };

  if (!lesson) return <div className="text-slate-500">Loading…</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">{lesson.title}</h1>
      {lesson.description && (
        <p className="text-slate-600">{lesson.description}</p>
      )}
      <div className="flex flex-wrap gap-3">
        <Link to={`/lessons/${id}/assignments`} className="px-3 py-1.5 rounded-lg bg-indigo-100 text-indigo-700 text-sm font-medium hover:bg-indigo-200">Assignments</Link>
        <Link to={`/lessons/${id}/tests`} className="px-3 py-1.5 rounded-lg bg-indigo-100 text-indigo-700 text-sm font-medium hover:bg-indigo-200">Tests</Link>
      </div>
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>
      )}
      {user?.role === 'mentor' && (
        <form onSubmit={handleCreateSession} className="mb-8 p-6 rounded-xl bg-white border border-slate-200 space-y-4">
          <h2 className="font-semibold text-slate-800">Add session</h2>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Topic"
            className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
            required
          />
          <input
            type="datetime-local"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
            required
          />
          <textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Summary"
            className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
            rows={2}
          />
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            Add Session
          </button>
        </form>
      )}
      <h2 className="font-semibold text-slate-800 mb-3">Sessions</h2>
      <ul className="space-y-2">
        {sessions.length === 0 && (
          <li className="text-slate-500 py-4">No sessions yet.</li>
        )}
        {sessions.map((s) => (
          <li key={s._id} className="p-4 rounded-lg bg-white border border-slate-200">
            <span className="font-medium text-slate-800">{s.topic}</span>
            <p className="text-sm text-slate-500">
              {new Date(s.date).toLocaleString()}
            </p>
            {s.summary && <p className="text-sm text-slate-600 mt-1">{s.summary}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
