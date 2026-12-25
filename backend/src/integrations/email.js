const nodemailer = require('nodemailer');
const config = require('../config/env');

let transporter;

/** Sends an email. Throws when delivery fails, so nobody is told a code was sent when it was not. */
async function sendEmail({ to, subject, text, html }) {
  if (!config.email.isConfigured) throw new Error('Email is not configured');
  transporter ??= nodemailer.createTransport({
    host: config.email.host,
    port: config.email.port,
    secure: config.email.port === 465,
    auth: { user: config.email.user, pass: config.email.pass },
    connectionTimeout: 10000,
    socketTimeout: 15000,
  });
  await transporter.sendMail({ from: config.email.from, to, subject, text, html });
}

module.exports = { sendEmail };
