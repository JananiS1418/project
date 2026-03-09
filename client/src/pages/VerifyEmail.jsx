import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { auth as authApi } from '../lib/api';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const token = searchParams.get('token');
    if (!token) {
      setStatus('error');
      setMessage('Missing verification token');
      return;
    }
    authApi
      .verifyEmail(token)
      .then(() => {
        setStatus('success');
        setMessage('Email verified. You can close this tab or go to dashboard.');
        setTimeout(() => navigate('/'), 2000);
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.error || 'Verification failed');
      });
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8 max-w-md text-center">
        {status === 'loading' && <p className="text-slate-600">Verifying…</p>}
        {status === 'success' && (
          <p className="text-green-700 font-medium">{message}</p>
        )}
        {status === 'error' && (
          <p className="text-red-700">{message}</p>
        )}
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-4 px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
        >
          Go to app
        </button>
      </div>
    </div>
  );
}
