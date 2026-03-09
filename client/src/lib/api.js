const getBaseUrl = () => {
  if (import.meta.env.DEV && typeof window !== 'undefined') {
    return '';
  }
  return import.meta.env.VITE_API_URL || '';
};

export async function api(path, options = {}) {
  const url = `${getBaseUrl()}${path.startsWith('/') ? path : '/' + path}`;
  let res;
  try {
    res = await fetch(url, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
  } catch (err) {
    if (err?.message?.includes('fetch') || err?.code === 'ECONNREFUSED' || err?.name === 'TypeError') {
      throw { status: 0, error: 'Cannot reach server. Is the backend running? Start it with: cd server && npm run dev' };
    }
    throw err;
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw { status: res.status, ...data };
  return data;
}

export const auth = {
  signup: (body) => api('/api/auth/signup', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => api('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => api('/api/auth/logout', { method: 'POST' }),
  me: () => api('/api/auth/me'),
  verifyEmail: (token) => api(`/api/auth/verify-email?token=${encodeURIComponent(token)}`),
};

export const students = {
  list: () => api('/api/students'),
  create: (body) => api('/api/students', { method: 'POST', body: JSON.stringify(body) }),
  createLogin: (id, body) => api(`/api/students/${id}/create-login`, { method: 'POST', body: JSON.stringify(body) }),
};

export const lessons = {
  list: () => api('/api/lessons'),
  get: (id) => api(`/api/lessons/${id}`),
  create: (body) => api('/api/lessons', { method: 'POST', body: JSON.stringify(body) }),
  sessions: (id) => api(`/api/lessons/${id}/sessions`),
  assignments: (id) => api(`/api/lessons/${id}/assignments`),
  tests: (id) => api(`/api/lessons/${id}/tests`),
};

export const bookings = {
  list: () => api('/api/bookings'),
  create: (body) => api('/api/bookings', { method: 'POST', body: JSON.stringify(body) }),
};

export const sessions = {
  create: (body) => api('/api/sessions', { method: 'POST', body: JSON.stringify(body) }),
};

export const assignments = {
  listByLesson: (lessonId) => api(`/api/lessons/${lessonId}/assignments`),
  my: () => api('/api/assignments/my'),
  create: (body) => api('/api/assignments', { method: 'POST', body: JSON.stringify(body) }),
  submit: (id, body) => api(`/api/assignments/${id}/submit`, { method: 'POST', body: JSON.stringify(body) }),
  submissions: (id) => api(`/api/assignments/${id}/submissions`),
  setMarks: (id, body) => api(`/api/assignments/${id}/marks`, { method: 'PATCH', body: JSON.stringify(body) }),
};

export const tests = {
  listByLesson: (lessonId) => api(`/api/lessons/${lessonId}/tests`),
  my: () => api('/api/tests/my'),
  get: (id) => api(`/api/tests/${id}`),
  create: (body) => api('/api/tests', { method: 'POST', body: JSON.stringify(body) }),
  submit: (id, body) => api(`/api/tests/${id}/submit`, { method: 'POST', body: JSON.stringify(body) }),
  submissions: (id) => api(`/api/tests/${id}/submissions`),
};

export const llm = {
  summarize: (body) => api('/api/llm/summarize', { method: 'POST', body: JSON.stringify(body) }),
};
