# API Reference

Base URL: `http://localhost:5000` (or your `VITE_API_URL` in production).

Authentication: JWT in cookie `mentor_token` or header `Authorization: Bearer <token>`.

---

## Auth

### POST /api/auth/signup

Register (parent or mentor only).

**Body:** `{ "email", "password", "name", "role" }` where `role` is `"parent"` or `"mentor"`.

**Response:** `{ "user", "message?" }` and sets JWT cookie.

---

### POST /api/auth/login

**Body:** `{ "email", "password" }`.

**Response:** `{ "user" }` and sets JWT cookie.

---

### GET /api/auth/me

**Response:** `{ "user" }`. 401 if not authenticated.

---

### POST /api/auth/logout

Clears JWT cookie. **Response:** `{ "message" }`.

---

### GET /api/auth/verify-email?token=...

**Response:** `{ "message" }`. 400 if token invalid or expired.

---

## Students (parent only)

### POST /api/students

**Body:** `{ "name" }`.

**Response:** `{ "student" }`. 403 if not parent.

---

### POST /api/students/:id/create-login

Parent creates login for a student so they can sign in (JWT). **Body:** `{ "email", "password" }` (password min 6). Student gets a User with role `student` linked to that Student.

**Response:** `{ "user", "student", "message" }`. 409 if student already has login or email taken.

---

### GET /api/students

**Response:** `{ "students" }`. List of students for current parent.

---

## Lessons

### POST /api/lessons

**Body:** `{ "title", "description?", "mentorId?" }`. Mentor only.

**Response:** `{ "lesson" }`.

---

### GET /api/lessons

**Response:** `{ "lessons" }`. Mentor: own lessons. Parent: all lessons.

---

### GET /api/lessons/:id

**Response:** `{ "lesson" }`. 404 if not found.

---

### GET /api/lessons/:id/sessions

**Response:** `{ "lesson", "sessions" }`.

---

## Sessions (mentor only)

### POST /api/sessions

**Body:** `{ "lessonId", "date", "topic", "summary?" }`. Date in ISO format.

**Response:** `{ "session" }`. 403 if lesson not owned by current user.

---

## Bookings

### POST /api/bookings

**Body:** `{ "studentId", "lessonId" }`. Parent only; student must belong to parent.

**Response:** `{ "booking" }`. 409 if already booked.

---

### GET /api/bookings

**Response:** `{ "bookings" }`. Parent: bookings for their students. Mentor: bookings for their lessons.

---

## LLM

### POST /api/llm/summarize

**Body:** `{ "text": "..." }`.

**Validation:**

- Missing or empty `text` → 400.
- Length &lt; 50 → 400.
- Length &gt; 12,000 (or `LLM_MAX_TEXT_LENGTH`) → 413.
- Rate limit: 20 req/min → 429.
- LLM/API failure → 502 or 500.

**Response:** `{ "summary": "...", "model": "..." }`.

**Environment:** Set `GEMINI_API_KEY` (free at https://aistudio.google.com/apikey) or `OPENAI_API_KEY` in server `.env`.

---

## Assignments

### POST /api/assignments

Mentor only. **Body:** `{ "lessonId", "title", "description?", "dueDate" }`.

**Response:** `{ "assignment" }`.

---

### GET /api/lessons/:id/assignments

**Response:** `{ "lesson", "assignments" }`.

---

### GET /api/assignments/my

Student only. Assignments for lessons the student is booked into. **Response:** `{ "assignments" }` (each may include `submission`).

---

### POST /api/assignments/:id/submit

Student only. **Body:** `{ "content" }`. **Response:** `{ "submission" }`. 409 if already submitted.

---

### GET /api/assignments/:id/submissions

Mentor only. **Response:** `{ "assignment", "submissions" }`.

---

### PATCH /api/assignments/:id/marks

Mentor only. **Body:** `{ "submissionId", "marks?", "feedback?" }`.

---

## Tests

### POST /api/tests

Mentor only. **Body:** `{ "lessonId", "title", "questions": [{ "question", "options", "correctIndex" }], "durationMinutes?" }`.

**Response:** `{ "test" }`.

---

### GET /api/lessons/:id/tests

**Response:** `{ "lesson", "tests" }`.

---

### GET /api/tests/my

Student only. Tests for lessons the student is booked into. **Response:** `{ "tests" }`.

---

### GET /api/tests/:id

**Response:** `{ "test" }`. For non-mentors, `questions` do not include `correctIndex`.

---

### POST /api/tests/:id/submit

Student only. **Body:** `{ "answers": [{ "questionIndex", "selectedIndex" }] }`. **Response:** `{ "submission", "totalQuestions", "score" }`.

---

### GET /api/tests/:id/submissions

Mentor only. **Response:** `{ "test", "submissions" }`.
