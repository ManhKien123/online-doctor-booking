import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

const transporter = env.enableRealEmail
  ? nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: false,
      auth: env.smtpUser ? { user: env.smtpUser, pass: env.smtpPass } : undefined
    })
  : null;

export async function sendEmail({ to, subject, html }) {
  if (!to) return { delivered: false, reason: 'No recipient' };
  if (!env.enableRealEmail || !transporter) {
    console.log('[MOCK EMAIL]', { to, subject, html });
    return { delivered: true, mocked: true };
  }
  await transporter.sendMail({ from: env.smtpFrom, to, subject, html });
  return { delivered: true };
}
