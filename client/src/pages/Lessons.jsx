import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { lessons as lessonsApi } from '../lib/api';

export default function Lessons() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const { lessons } = await lessonsApi.list();
      setList(lessons || []);
    } catch (e) {
      setError(e.error || 'Failed to load lessons');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setError('');
    setLoading(true);
    try {
      await lessonsApi.create({ title: title.trim(), description: description.trim() });
      setTitle('');
      setDescription('');
      load();
    } catch (e) {
      setError(e.error || 'Failed to create lesson');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Lessons</h1>
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>
      )}
      {user?.role === 'mentor' && (
        <form onSubmit={handleCreate} className="mb-8 p-6 rounded-xl bg-white border border-slate-200 space-y-4">
          <h2 className="font-semibold text-slate-800">Create lesson</h2>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
            required
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500"
            rows={2}
          />
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            Create Lesson
          </button>
        </form>
      )}
      <ul className="space-y-3">
        {list.length === 0 && (
          <li className="text-slate-500 py-4">No lessons yet.</li>
        )}
        {list.map((l) => (
          <li
            key={l._id}
            className="p-4 rounded-xl bg-white border border-slate-200 flex items-center justify-between"
          >
            <div>
              <span className="font-medium text-slate-800">{l.title}</span>
              {l.description && (
                <p className="text-sm text-slate-500 mt-1">{l.description}</p>
              )}
              {l.mentorId && (
                <p className="text-xs text-slate-400 mt-1">Mentor: {l.mentorId.name}</p>
              )}
            </div>
            <Link
              to={`/lessons/${l._id}`}
              className="text-indigo-600 hover:underline text-sm"
            >
              View sessions
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
