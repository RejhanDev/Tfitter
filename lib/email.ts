import { Resend } from 'resend';
import VerifyEmail from '@/emails/VerifyEmail';
import ResetPassword from '@/emails/ResetPassword';
import PasswordChanged from '@/emails/PasswordChanged';
import EmailChangeConfirm from '@/emails/EmailChangeConfirm';

function getResend(): Resend {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error('Missing RESEND_API_KEY environment variable');
  }
  return new Resend(apiKey);
}

const FROM = process.env.EMAIL_FROM ?? 'Tfitter <noreply@tfitter.app>';
const BASE_URL = process.env.NEXTAUTH_URL ?? 'http://localhost:3000';

export async function sendVerificationEmail(to: string, token: string, username?: string) {
  const url = `${BASE_URL}/api/auth/verify-email?token=${token}`;
  await getResend().emails.send({
    from: FROM,
    to,
    subject: 'Bestätige deine E-Mail-Adresse – Tfitter',
    react: VerifyEmail({ verificationUrl: url, username }),
  });
}

export async function sendPasswordResetEmail(to: string, token: string, username: string) {
  const url = `${BASE_URL}/reset-password?token=${token}`;
  await getResend().emails.send({
    from: FROM,
    to,
    subject: 'Passwort zurücksetzen – Tfitter',
    react: ResetPassword({ resetUrl: url, username }),
  });
}

export async function sendPasswordChangedEmail(to: string, username: string) {
  await getResend().emails.send({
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
  await getResend().emails.send({
    from: FROM,
    to,
    subject: 'E-Mail-Adresse ändern – Tfitter',
    react: EmailChangeConfirm({ confirmUrl: url, username, newEmail }),
  });
}
