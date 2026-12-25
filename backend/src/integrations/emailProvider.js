/**
 * Email integration.
 *
 * REAL PROVIDER: Nodemailer over SMTP. Works with Gmail (App Password),
 * SendGrid SMTP relay, Mailtrap (sandbox), AWS SES SMTP, etc. Configure
 * SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS in backend/.env.
 *
 * DEVELOPMENT MODE: when SMTP is not configured, emails are logged to the
 * console (clearly labelled) instead of failing the request. This lets the
 * whole registration/OTP flow work end-to-end with zero external
 * dependencies while developing.
 */
const nodemailer = require('nodemailer');
const config = require('../config/env');
const logger = require('../utils/logger');

let transporter = null;
function getTransporter() {
  if (!config.email.isConfigured) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.email.smtpHost,
      port: config.email.smtpPort,
      secure: config.email.smtpPort === 465,
      auth: { user: config.email.smtpUser, pass: config.email.smtpPass },
    });
  }
  return transporter;
}

/**
 * @param {{to: string, subject: string, html: string, text?: string}} opts
 * @returns {Promise<{provider: 'smtp'|'mock', messageId: string}>}
 */
async function sendEmail({ to, subject, html, text }) {
  const t = getTransporter();

  if (!t) {
    logger.warn(`[DEV MODE][Email] To: ${to} | Subject: ${subject}\n${text || html}`);
    return { provider: 'mock', messageId: `mock-${Date.now()}` };
  }

  try {
    const info = await Promise.race([
      t.sendMail({ from: config.email.from, to, subject, html, text }),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Email send timeout')), 10000)),
    ]);
    return { provider: 'smtp', messageId: info.messageId };
  } catch (err) {
    logger.error('Email send failed, falling back to console log:', err.message);
    logger.warn(`[DEV FALLBACK][Email] To: ${to} | Subject: ${subject}\n${text || html}`);
    return { provider: 'mock-fallback', messageId: `fallback-${Date.now()}` };
  }
}

module.exports = { sendEmail, isConfigured: () => config.email.isConfigured };
