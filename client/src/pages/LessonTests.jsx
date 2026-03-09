import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { tests as testsApi, lessons as lessonsApi } from '../lib/api';

export default function LessonTests() {
  const { id: lessonId } = useParams();
  const { user } = useAuth();
  const [lesson, setLesson] = useState(null);
  const [tests, setTests] = useState([]);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');
  const [questions, setQuestions] = useState([{ question: '', options: ['', ''], correctIndex: 0 }]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    if (!lessonId) return;
    try {
      const [lessonRes, testsRes] = await Promise.all([
        lessonsApi.get(lessonId),
        lessonsApi.tests(lessonId),
      ]);
      setLesson(lessonRes.lesson);
      setTests(testsRes.tests || []);
    } catch (e) {
      setError(e.error || 'Failed to load');
    }
  };

  useEffect(() => {
    load();
  }, [lessonId]);

  const addQuestion = () => {
    setQuestions((q) => [...q, { question: '', options: ['', ''], correctIndex: 0 }]);
  };

  const updateQuestion = (i, field, value) => {
    setQuestions((q) => {
      const next = [...q];
      if (field === 'options') next[i].options = value;
      else if (field === 'correctIndex') next[i].correctIndex = value;
      else next[i].question = value;
      return next;
    });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim() || questions.some((q) => !q.question.trim())) return;
    setError('');
    setLoading(true);
    try {
      await testsApi.create({
        lessonId,
        title: title.trim(),
        questions: questions.map((q) => ({
          question: q.question.trim(),
          options: q.options.filter(Boolean),
          correctIndex: q.correctIndex,
        })),
      });
      setTitle('');
      setQuestions([{ question: '', options: ['', ''], correctIndex: 0 }]);
      load();
    } catch (e) {
      setError(e.error || 'Failed to create test');
    } finally {
      setLoading(false);
    }
  };

  if (!lesson) return <div className="py-8 text-slate-500">Loading…</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">{lesson.title} – Tests</h1>
      <Link to={`/lessons/${lessonId}`} className="text-indigo-600 hover:underline text-sm">← Back to lesson</Link>
      {error && <div className="p-4 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>}
      {user?.role === 'mentor' && (
        <form onSubmit={handleCreate} className="p-6 rounded-xl bg-white border border-slate-200 space-y-4">
          <h2 className="font-semibold text-slate-800">Create test</h2>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Test title" className="w-full px-4 py-2 rounded-lg border border-slate-300" required />
          {questions.map((q, i) => (
            <div key={i} className="p-4 rounded-lg border border-slate-200 space-y-2">
              <input type="text" value={q.question} onChange={(e) => updateQuestion(i, 'question', e.target.value)} placeholder="Question" className="w-full px-3 py-2 rounded border border-slate-300" required />
              {(q.options || []).map((opt, j) => (
                <div key={j} className="flex items-center gap-2">
                  <input type="radio" name={`correct-${i}`} checked={q.correctIndex === j} onChange={() => updateQuestion(i, 'correctIndex', j)} />
                  <input type="text" value={opt} onChange={(e) => updateQuestion(i, 'options', q.options.map((o, k) => (k === j ? e.target.value : o)))} placeholder={`Option ${j + 1}`} className="flex-1 px-3 py-1.5 rounded border border-slate-300" />
                </div>
              ))}
            </div>
          ))}
          <button type="button" onClick={addQuestion} className="text-sm text-indigo-600 hover:underline">+ Add question</button>
          <button type="submit" disabled={loading} className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50">Create test</button>
        </form>
      )}
      <ul className="space-y-3">
        {tests.length === 0 && <li className="py-6 text-slate-500 text-center rounded-xl bg-white border border-slate-200">No tests yet.</li>}
        {tests.map((t) => (
          <li key={t._id} className="p-4 rounded-xl bg-white border border-slate-200">
            <span className="font-medium text-slate-800">{t.title}</span>
            <span className="text-sm text-slate-500 ml-2">({t.questions?.length || 0} questions)</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
