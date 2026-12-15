import nodemailer from 'nodemailer';

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
};

export const sendEmail = async ({ to, subject, html, text }) => {
  const mailer = getTransporter();
  const from = process.env.SMTP_FROM || 'Portify <noreply@portify.app>';

  if (!mailer) {
    console.log(`[Email Service - Dev Fallback] To: ${to} | Subject: ${subject}`);
    if (text) console.log(`[Email Body]: ${text}`);
    return { delivered: false, fallback: true };
  }

  const info = await mailer.sendMail({ from, to, subject, html, text });
  return { delivered: true, messageId: info.messageId };
};

export const sendVerificationEmail = async (user, token) => {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const verifyUrl = `${clientUrl}/verify-email?token=${token}`;
  return sendEmail({
    to: user.email,
    subject: 'Verify your Portify email address',
    text: `Welcome to Portify, ${user.name}! Verify your email by visiting: ${verifyUrl}`,
    html: `
      <div style="font-family: Inter, Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #5b21b6;">Welcome to Portify</h2>
        <p>Hi ${user.name},</p>
        <p>Thanks for joining Portify. Please verify your email address to unlock all publishing features.</p>
        <a href="${verifyUrl}" style="display:inline-block;padding:12px 24px;background:#5b21b6;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;margin:16px 0;">Verify Email</a>
        <p style="color:#6b7280;font-size:13px;">Or copy this link: ${verifyUrl}</p>
      </div>
    `,
  });
};

export const sendPasswordResetEmail = async (user, token) => {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const resetUrl = `${clientUrl}/reset-password?token=${token}`;
  return sendEmail({
    to: user.email,
    subject: 'Reset your Portify password',
    text: `Reset your Portify password using this link (valid for 1 hour): ${resetUrl}`,
    html: `
      <div style="font-family: Inter, Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #5b21b6;">Password Reset Request</h2>
        <p>Hi ${user.name},</p>
        <p>We received a request to reset your Portify password. Click the button below within 1 hour:</p>
        <a href="${resetUrl}" style="display:inline-block;padding:12px 24px;background:#5b21b6;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;margin:16px 0;">Reset Password</a>
        <p style="color:#6b7280;font-size:13px;">If you did not request this, you can safely ignore this email.</p>
      </div>
    `,
  });
};
