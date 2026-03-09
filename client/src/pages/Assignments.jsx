import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { assignments as assignmentsApi, lessons as lessonsApi } from '../lib/api';

export default function Assignments() {
  const { user } = useAuth();
  const { id: lessonId } = useParams();
  const [assignments, setAssignments] = useState([]);
  const [lesson, setLesson] = useState(null);
  const [submitting, setSubmitting] = useState(null);
  const [submitContent, setSubmitContent] = useState({});
  const [error, setError] = useState('');
  const [createTitle, setCreateTitle] = useState('');
  const [createDesc, setCreateDesc] = useState('');
  const [createDue, setCreateDue] = useState('');
  const [createLoading, setCreateLoading] = useState(false);

  const load = async () => {
    try {
      if (user?.role === 'student') {
        const res = await assignmentsApi.my();
        setAssignments(res.assignments || []);
        setLesson(null);
      } else if (lessonId) {
        const res = await lessonsApi.assignments(lessonId);
        setAssignments(res.assignments || []);
        setLesson(res.lesson);
      } else {
        setAssignments([]);
        setLesson(null);
      }
    } catch (e) {
      setError(e.error || 'Failed to load');
    }
  };

  useEffect(() => {
    load();
  }, [user?.role, lessonId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!createTitle.trim() || !createDue || !lessonId) return;
    setError('');
    setCreateLoading(true);
    try {
      await assignmentsApi.create({ lessonId, title: createTitle.trim(), description: createDesc.trim(), dueDate: createDue });
      setCreateTitle('');
      setCreateDesc('');
      setCreateDue('');
      load();
    } catch (e) {
      setError(e.error || 'Failed to create');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleSubmit = async (e, assignmentId) => {
    e.preventDefault();
    const content = submitContent[assignmentId] ?? '';
    setError('');
    setSubmitting(assignmentId);
    try {
      await assignmentsApi.submit(assignmentId, { content });
      setSubmitContent((c) => ({ ...c, [assignmentId]: '' }));
      setSubmitting(null);
      load();
    } catch (e) {
      setError(e.error || 'Failed to submit');
      setSubmitting(null);
    }
  };

  if ((user?.role === 'mentor') && !lessonId) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-slate-800">Assignments</h1>
        <p className="text-slate-600">Open a lesson and go to its Assignments tab, or use the link from the lesson detail page.</p>
        <Link to="/lessons" className="text-indigo-600 hover:underline">Go to Lessons</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
        {user?.role === 'student' ? 'My Assignments' : lesson ? `${lesson.title} – Assignments` : 'Assignments'}
      </h1>
      {lessonId && <Link to={`/lessons/${lessonId}`} className="text-indigo-600 hover:underline text-sm">← Back to lesson</Link>}
      {error && <div className="p-4 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>}
      {user?.role === 'mentor' && lessonId && (
        <form onSubmit={handleCreate} className="p-4 sm:p-6 rounded-xl bg-white border border-slate-200 space-y-3">
          <h2 className="font-semibold text-slate-800">Create assignment</h2>
          <input type="text" value={createTitle} onChange={(e) => setCreateTitle(e.target.value)} placeholder="Title" className="w-full px-4 py-2 rounded-lg border border-slate-300" required />
          <textarea value={createDesc} onChange={(e) => setCreateDesc(e.target.value)} placeholder="Description" className="w-full px-4 py-2 rounded-lg border border-slate-300" rows={2} />
          <input type="datetime-local" value={createDue} onChange={(e) => setCreateDue(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-300" required />
          <button type="submit" disabled={createLoading} className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50">Create</button>
        </form>
      )}
      <ul className="space-y-4">
        {assignments.length === 0 && <li className="py-8 text-slate-500 text-center rounded-xl bg-white border border-slate-200">No assignments yet.</li>}
        {assignments.map((a) => (
          <li key={a._id} className="p-4 sm:p-6 rounded-xl bg-white border border-slate-200 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-semibold text-slate-800">{a.title}</h2>
                {a.lessonId?.title && <p className="text-sm text-slate-500">Lesson: {a.lessonId.title}</p>}
                {a.description && <p className="mt-1 text-sm text-slate-600">{a.description}</p>}
                <p className="text-xs text-slate-400 mt-1">Due: {new Date(a.dueDate).toLocaleDateString()}</p>
              </div>
              {a.submission ? (
                <span className="text-sm text-green-600 font-medium">Submitted</span>
              ) : user?.role === 'student' && (
                <form onSubmit={(e) => handleSubmit(e, a._id)} className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                  <input
                    type="text"
                    value={submitContent[a._id] ?? ''}
                    onChange={(e) => setSubmitContent((c) => ({ ...c, [a._id]: e.target.value }))}
                    placeholder="Your response"
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <button type="submit" disabled={submitting === a._id} className="px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-50">
                    Submit
                  </button>
                </form>
              )}
            </div>
            {a.submission?.marks != null && <p className="mt-2 text-sm text-slate-600">Marks: {a.submission.marks}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
