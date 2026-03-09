import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { tests as testsApi } from '../lib/api';

export default function TakeTest() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [test, setTest] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    testsApi.get(id).then((r) => setTest(r.test)).catch((e) => setError(e.error || 'Failed to load'));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const arr = Object.entries(answers).map(([qIdx, selectedIndex]) => ({ questionIndex: Number(qIdx), selectedIndex: Number(selectedIndex) }));
      await testsApi.submit(id, { answers: arr });
      navigate('/tests');
    } catch (e) {
      setError(e.error || 'Failed to submit');
    } finally {
      setSubmitting(false);
    }
  };

  if (!test) return <div className="py-8 text-slate-500">Loading…</div>;

  const questions = test.questions || [];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">{test.title}</h1>
      {error && <div className="p-4 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-6">
        {questions.map((q, i) => (
          <div key={i} className="p-4 rounded-xl bg-white border border-slate-200">
            <p className="font-medium text-slate-800">{i + 1}. {q.question}</p>
            <ul className="mt-2 space-y-2">
              {(q.options || []).map((opt, j) => (
                <li key={j}>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name={`q-${i}`}
                      checked={answers[i] === j}
                      onChange={() => setAnswers((a) => ({ ...a, [i]: j }))}
                      className="text-indigo-600"
                    />
                    <span>{opt}</span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="flex gap-3">
          <button type="button" onClick={() => navigate('/tests')} className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700">Cancel</button>
          <button type="submit" disabled={submitting} className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50">
            {submitting ? 'Submitting…' : 'Submit test'}
          </button>
        </div>
      </form>
    </div>
  );
}
