import { render } from '@react-email/render';
import { resend } from './resend';
import { env } from './env';
import VerifyEmail from '@/emails/VerifyEmail';
import ResetPassword from '@/emails/ResetPassword';
import PasswordChanged from '@/emails/PasswordChanged';
import EmailChangeConfirm from '@/emails/EmailChangeConfirm';
import TwoFactorCode from '@/emails/TwoFactorCode';

const FROM = env.EMAIL_FROM;
const BASE_URL = env.NEXTAUTH_URL;

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error) {
    return String((error as { message: unknown }).message);
  }
  return String(error);
}

export async function sendVerificationEmail(to: string, token: string, username?: string) {
  const url = `${BASE_URL}/verify-email?token=${token}`;
  const html = await render(VerifyEmail({ verificationUrl: url, username }));
  const { data, error } = await resend.emails.send({
    from: FROM,
    to,
    subject: 'Bestätige deine E-Mail-Adresse – Tfitter',
    html,
  });
  if (error) {
    console.error('[sendVerificationEmail] Resend error:', error);
    throw new Error(`Failed to send verification email: ${getErrorMessage(error)}`);
  }
  console.log('[sendVerificationEmail] Email sent successfully, id:', data?.id);
}

export async function sendPasswordResetEmail(to: string, token: string, username: string) {
  const url = `${BASE_URL}/reset-password?token=${token}`;
  const html = await render(ResetPassword({ resetUrl: url, username }));
  const { data, error } = await resend.emails.send({
    from: FROM,
    to,
    subject: 'Passwort zurücksetzen – Tfitter',
    html,
  });
  if (error) {
    console.error('[sendPasswordResetEmail] Resend error:', error);
    throw new Error(`Failed to send password reset email: ${getErrorMessage(error)}`);
  }
  console.log('[sendPasswordResetEmail] Email sent successfully, id:', data?.id);
}

export async function sendPasswordChangedEmail(to: string, username: string) {
  const html = await render(PasswordChanged({ username }));
  const { data, error } = await resend.emails.send({
    from: FROM,
    to,
    subject: 'Dein Passwort wurde geändert – Tfitter',
    html,
  });
  if (error) {
    console.error('[sendPasswordChangedEmail] Resend error:', error);
    throw new Error(`Failed to send password changed email: ${getErrorMessage(error)}`);
  }
  console.log('[sendPasswordChangedEmail] Email sent successfully, id:', data?.id);
}

export async function sendTwoFactorCodeEmail(to: string, code: string, username?: string) {
  const html = await render(TwoFactorCode({ code, username }));
  const { data, error } = await resend.emails.send({
    from: FROM,
    to,
    subject: `${code} ist dein Tfitter Sicherheitscode`,
    html,
  });
  if (error) {
    console.error('[sendTwoFactorCodeEmail] Resend error:', error);
    throw new Error(`Failed to send 2FA code email: ${getErrorMessage(error)}`);
  }
  console.log('[sendTwoFactorCodeEmail] Email sent successfully, id:', data?.id);
}

export async function sendEmailChangeConfirmEmail(
  to: string,
  token: string,
  username: string,
  newEmail: string
) {
  const url = `${BASE_URL}/api/auth/confirm-email-change?token=${token}`;
  const html = await render(EmailChangeConfirm({ confirmUrl: url, username, newEmail }));
  const { data, error } = await resend.emails.send({
    from: FROM,
    to,
    subject: 'E-Mail-Adresse ändern – Tfitter',
    html,
  });
  if (error) {
    console.error('[sendEmailChangeConfirmEmail] Resend error:', error);
    throw new Error(`Failed to send email change confirmation: ${getErrorMessage(error)}`);
  }
  console.log('[sendEmailChangeConfirmEmail] Email sent successfully, id:', data?.id);
}
