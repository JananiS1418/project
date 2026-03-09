Mentora is a backend service for a mentorship platform where parents, students, and mentors interact.

Parents can create student profiles and enroll them in lessons.
Mentors can create lessons and sessions.
Students can view the lessons they are enrolled in and access the sessions.

The backend exposes REST APIs to manage authentication, students, lessons, bookings, sessions, and a simple AI summarization feature.

User Roles

The system supports three roles.

Parent

Can register and login

Can create student accounts

Can book lessons for students

Student

Created by parents

Can view lessons they are enrolled in

Can view sessions of those lessons

Mentor

Can register and login

Can create lessons

Can create sessions inside lessons

Features
Authentication

Authentication is implemented using JWT.

Parents and mentors can sign up and log in.
Students do not register directly; their accounts are created by parents.

Passwords are hashed using bcrypt before storing in the database.

Student Management

Parents can create and manage students under their account.

Each student record is associated with the parent who created it.

Parents can:

Add new students

View the list of their students

Lesson Management

Mentors can create lessons that students can join.

A lesson contains:

Title

Description

Mentor reference

Lessons act as the main learning modules in the platform.

Booking System

Parents can enroll their students into lessons.

This creates a booking that links a student with a lesson.

Once a booking is created:

The student is enrolled in that lesson

The student can access sessions related to that lesson

Session System

Mentors can create sessions for lessons.

Each session contains:

Lesson ID

Date

Topic

Summary

Students enrolled in the lesson can view these sessions.

LLM Text Summarization

The backend includes a simple AI feature to summarize text.

Endpoint: POST /llm/summarize

The API accepts a block of text and returns a short summary.

Validation rules:

Text must not be empty

Text must be at least 50 characters

Text must not exceed the maximum allowed length

Basic error handling and request limits are added to prevent misuse.

The API key for the LLM provider is stored in environment variables.

Tech Stack

Backend technologies used:

Node.js

Express.js

MongoDB

Mongoose

JWT Authentication

bcrypt

For the summarization feature, the project supports external LLM APIs such as Gemini, Groq, or OpenAI.

API Modules

The backend APIs are organized into the following modules:

Auth

Signup

Login

Get current user

Students

Create student

Get students

Lessons

Create lesson

Get lessons

Bookings

Assign student to lesson

Sessions

Create session

Get sessions for a lesson

LLM

Summarize text

Environment Configuration

The project uses environment variables for configuration such as:

Database connection

JWT secret

Email configuration

LLM API keys

Sensitive values like API keys and database credentials are not stored in the source code.