const nodemailer = require('nodemailer');

let cachedTransporter = null;

function getSmtpConfig() {
  const user = process.env.SMTP_USER || process.env.SMTP_USERNAME;
  const pass = process.env.SMTP_PASS || process.env.SMTP_PASSWORD;
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_USE_SSL === 'true' || port === 465;
  const requireTLS = process.env.SMTP_USE_TLS === 'true' && !secure;
  const timeoutMs = Number(process.env.SMTP_TIMEOUT_SECONDS || 15) * 1000;
  const fromName = process.env.SMTP_FROM_NAME || 'TaskFlow';
  const fromEmail = process.env.SMTP_FROM_EMAIL || user;
  const from = process.env.SMTP_FROM || `${fromName} <${fromEmail}>`;

  return { user, pass, host, port, secure, requireTLS, timeoutMs, from };
}

function getTransporter() {
  const { user, pass, host, port, secure, requireTLS, timeoutMs } = getSmtpConfig();

  if (!user || !pass) {
    const err = new Error(
      'Email verification is not configured. Set SMTP_USER/SMTP_USERNAME and SMTP_PASS/SMTP_PASSWORD in your environment.'
    );
    err.statusCode = 503;
    throw err;
  }

  if (cachedTransporter) {
    return cachedTransporter;
  }

  cachedTransporter = nodemailer.createTransport({
    host,
    port,
    secure,
    requireTLS,
    connectionTimeout: timeoutMs,
    greetingTimeout: timeoutMs,
    socketTimeout: timeoutMs,
    auth: {
      user,
      pass,
    },
  });

  return cachedTransporter;
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildOtpEmailContent({ name, otp, expiresInMinutes, purpose }) {
  const safeName = escapeHtml(name);
  const isReset = purpose === 'reset';

  const heading = isReset ? 'Reset your TaskFlow password' : 'Verify your TaskFlow account';
  const intro = isReset
    ? `Hi ${safeName}, enter the 6-digit verification code below to choose a new password for your account.`
    : `Hi ${safeName}, enter the 6-digit verification code below to finish creating your account.`;
  const subject = isReset
    ? `${otp} is your TaskFlow password reset code`
    : `${otp} is your TaskFlow verification code`;

  const html = `
    <div style="font-family: 'Segoe UI', Roboto, Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #f8fafc; border-radius: 12px;">
      <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 28px;">
        <h2 style="margin: 0 0 8px; color: #0f172a; font-size: 20px;">${heading}</h2>
        <p style="margin: 0 0 20px; color: #475569; font-size: 14px; line-height: 1.5;">
          ${intro}
        </p>
        <div style="background: #eef2ff; border: 1px dashed #6366f1; border-radius: 10px; padding: 16px; text-align: center; margin-bottom: 20px;">
          <span style="font-size: 30px; font-weight: 800; letter-spacing: 8px; color: #4338ca;">${otp}</span>
        </div>
        <p style="margin: 0; color: #64748b; font-size: 12px;">
          This code expires in ${expiresInMinutes} minutes. If you did not request this, you can safely ignore this email.
        </p>
      </div>
    </div>
  `;

  const text = isReset
    ? `Hi ${name},\n\nYour TaskFlow password reset code is: ${otp}\n\nThis code expires in ${expiresInMinutes} minutes.`
    : `Hi ${name},\n\nYour TaskFlow verification code is: ${otp}\n\nThis code expires in ${expiresInMinutes} minutes.`;

  return { subject, html, text };
}

async function sendOtpEmail({ to, name, otp, expiresInMinutes = 10, purpose = 'register' }) {
  const transporter = getTransporter();
  const { from } = getSmtpConfig();
  const { subject, html, text } = buildOtpEmailContent({
    name,
    otp,
    expiresInMinutes,
    purpose,
  });

  try {
    await transporter.sendMail({
      from,
      to,
      subject,
      text,
      html,
    });
  } catch (err) {
    const error = new Error(
      err.code === 'EAUTH'
        ? 'Google SMTP authentication failed. Check SMTP_USER/SMTP_USERNAME and your Gmail App Password.'
        : 'Unable to send verification email right now. Please try again.'
    );
    error.statusCode = 502;
    throw error;
  }
}

module.exports = { sendOtpEmail };
