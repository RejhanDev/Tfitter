import { resend } from './resend';
import { env } from './env';
import VerifyEmail from '@/emails/VerifyEmail';
import ResetPassword from '@/emails/ResetPassword';
import PasswordChanged from '@/emails/PasswordChanged';
import EmailChangeConfirm from '@/emails/EmailChangeConfirm';

const FROM = env.EMAIL_FROM;
const BASE_URL = env.NEXTAUTH_URL;

export async function sendVerificationEmail(to: string, token: string, username?: string) {
  const url = `${BASE_URL}/api/auth/verify-email?token=${token}`;
  await resend.emails.send({
    from: FROM,
    to,
    subject: 'Bestätige deine E-Mail-Adresse – Tfitter',
    react: VerifyEmail({ verificationUrl: url, username }),
  });
}

export async function sendPasswordResetEmail(to: string, token: string, username: string) {
  const url = `${BASE_URL}/reset-password?token=${token}`;
  const { data, error } = await resend.emails.send({
    from: FROM,
    to,
    subject: 'Passwort zurücksetzen – Tfitter',
    react: ResetPassword({ resetUrl: url, username }),
  });
  if (error) {
    console.error('[sendPasswordResetEmail] Resend error:', error);
    throw new Error(`Failed to send password reset email: ${error.message}`);
  }
  console.log('[sendPasswordResetEmail] Email sent successfully, id:', data?.id);
}

export async function sendPasswordChangedEmail(to: string, username: string) {
  await resend.emails.send({
    from: FROM,
    to,
    subject: 'Dein Passwort wurde geändert – Tfitter',
    react: PasswordChanged({ username }),
  });
}

export async function sendEmailChangeConfirmEmail(
  to: string,
  token: string,
  username: string,
  newEmail: string
) {
  const url = `${BASE_URL}/api/auth/confirm-email-change?token=${token}`;
  await resend.emails.send({
    from: FROM,
    to,
    subject: 'E-Mail-Adresse ändern – Tfitter',
    react: EmailChangeConfirm({ confirmUrl: url, username, newEmail }),
  });
}
