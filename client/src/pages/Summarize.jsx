import { useState } from 'react';
import { llm as llmApi } from '../lib/api';

const MIN_LEN = 50;
const MAX_LEN = 12000;

export default function Summarize() {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    const t = text.trim();
    if (t.length < MIN_LEN) {
      setError(`Text must be at least ${MIN_LEN} characters.`);
      return;
    }
    if (t.length > MAX_LEN) {
      setError(`Text must be at most ${MAX_LEN} characters.`);
      return;
    }
    setLoading(true);
    try {
      const data = await llmApi.summarize({ text: t });
      setResult(data);
    } catch (e) {
      setError(e.error || `Request failed (${e.status || 500})`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Summarize text</h1>
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Text (min {MIN_LEN}, max {MAX_LEN} characters)
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            rows={8}
            placeholder="Paste or type text to summarize…"
          />
          <p className="text-xs text-slate-500 mt-1">{text.length} characters</p>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? 'Summarizing…' : 'Summarize'}
        </button>
      </form>
      {result && (
        <div className="mt-8 p-6 rounded-xl bg-white border border-slate-200">
          <h2 className="font-semibold text-slate-800 mb-2">Summary</h2>
          <p className="text-slate-700 whitespace-pre-wrap">{result.summary}</p>
          <p className="text-xs text-slate-400 mt-2">Model: {result.model}</p>
        </div>
      )}
    </div>
  );
}
