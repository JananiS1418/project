import nodemailer from 'nodemailer';

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) return null;
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  return transporter;
}

export async function sendVerificationEmail(to, token, baseUrl = 'http://localhost:5173') {
  const transport = getTransporter();
  if (!transport) {
    console.warn('SMTP not configured; skipping verification email');
    return;
  }
  const link = `${baseUrl}/verify-email?token=${token}`;
  await transport.sendMail({
    from: process.env.SMTP_USER,
    to,
    subject: 'Verify your email - Mentorship Platform',
    html: `Click to verify: <a href="${link}">${link}</a>. Link expires in 24 hours.`,
  });
}

export async function sendOTPEmail(to, otp) {
  const transport = getTransporter();
  if (!transport) return;
  await transport.sendMail({
    from: process.env.SMTP_USER,
    to,
    subject: 'Your login code - Mentorship Platform',
    html: `Your code is: <strong>${otp}</strong>. Valid for 10 minutes.`,
  });
}
