import { useState, useEffect } from 'react';
import { students as studentsApi } from '../lib/api';

export default function Students() {
  const [list, setList] = useState([]);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [createLoginFor, setCreateLoginFor] = useState(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const load = async () => {
    try {
      const { students } = await studentsApi.list();
      setList(students || []);
    } catch (e) {
      setError(e.error || 'Failed to load students');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setError('');
    setLoading(true);
    try {
      await studentsApi.create({ name: name.trim() });
      setName('');
      load();
    } catch (e) {
      setError(e.error || 'Failed to create student');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLogin = async (e) => {
    e.preventDefault();
    if (!createLoginFor || !loginEmail.trim() || loginPassword.length < 6) return;
    setError('');
    setLoading(true);
    try {
      await studentsApi.createLogin(createLoginFor._id, { email: loginEmail.trim(), password: loginPassword });
      setCreateLoginFor(null);
      setLoginEmail('');
      setLoginPassword('');
      load();
    } catch (e) {
      setError(e.error || 'Failed to create login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">My Students</h1>
      {error && (
        <div className="p-4 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>
      )}
      <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Student name"
          className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50 transition"
        >
          Add Student
        </button>
      </form>
      <ul className="space-y-3">
        {list.length === 0 && (
          <li className="py-8 text-center text-slate-500 rounded-xl bg-white border border-slate-200">
            No students yet. Add one above.
          </li>
        )}
        {list.map((s) => (
          <li
            key={s._id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-white border border-slate-200 shadow-sm"
          >
            <span className="font-medium text-slate-800">{s.name}</span>
            <div className="flex items-center gap-2">
              {s.userId ? (
                <span className="text-sm text-green-600 font-medium">Has login</span>
              ) : (
                <button
                  type="button"
                  onClick={() => setCreateLoginFor(s)}
                  className="text-sm px-3 py-1.5 rounded-lg bg-indigo-100 text-indigo-700 hover:bg-indigo-200 font-medium"
                >
                  Create login
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>

      {createLoginFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setCreateLoginFor(null)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-slate-800">Create login for {createLoginFor.name}</h2>
            <p className="text-sm text-slate-500">They will be able to sign in and see their lessons, assignments and tests.</p>
            <form onSubmit={handleCreateLogin} className="space-y-4">
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="Email"
                className="w-full px-4 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                required
              />
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Password (min 6)"
                className="w-full px-4 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500"
                required
                minLength={6}
              />
              <div className="flex gap-2">
                <button type="button" onClick={() => setCreateLoginFor(null)} className="flex-1 py-2 rounded-xl border border-slate-300 text-slate-700">
                  Cancel
                </button>
                <button type="submit" disabled={loading} className="flex-1 py-2 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50">
                  Create login
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
