import crypto from 'crypto';
import { prisma } from './prisma';

function generateOtpCode(): string {
  return String(Math.floor(100_000 + crypto.randomInt(900_000)));
}

function hashCode(code: string): string {
  return crypto.createHash('sha256').update(code).digest('hex');
}

function generateToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

// ── Email Verification ────────────────────────────────────────────────────────

export async function createEmailVerificationToken(userId: string): Promise<string> {
  await prisma.emailVerificationToken.deleteMany({ where: { userId } });
  const token = generateToken();
  await prisma.emailVerificationToken.create({
    data: { userId, token, expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) },
  });
  return token;
}

/** Validates token, deletes it (single-use), returns userId or null. */
export async function verifyEmailVerificationToken(token: string): Promise<string | null> {
  const record = await prisma.emailVerificationToken.findUnique({ where: { token } });
  if (!record) return null;
  await prisma.emailVerificationToken.delete({ where: { token } });
  if (record.expiresAt < new Date()) return null;
  return record.userId;
}

// ── Password Reset ────────────────────────────────────────────────────────────

export async function createPasswordResetToken(userId: string): Promise<string> {
  await prisma.passwordResetToken.deleteMany({ where: { userId } });
  const token = generateToken();
  await prisma.passwordResetToken.create({
    data: { userId, token, expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
  });
  return token;
}

/** Validates token, deletes it (single-use), returns userId or null. */
export async function verifyPasswordResetToken(token: string): Promise<string | null> {
  const record = await prisma.passwordResetToken.findUnique({ where: { token } });
  if (!record) return null;
  await prisma.passwordResetToken.delete({ where: { token } });
  if (record.expiresAt < new Date()) return null;
  return record.userId;
}

// ── Email Change ──────────────────────────────────────────────────────────────

export async function createEmailChangeToken(userId: string, newEmail: string): Promise<string> {
  await prisma.emailChangeToken.deleteMany({ where: { userId } });
  const token = generateToken();
  await prisma.emailChangeToken.create({
    data: { userId, newEmail, token, expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) },
  });
  return token;
}

/** Validates token, deletes it (single-use), returns payload or null. */
export async function verifyEmailChangeToken(
  token: string
): Promise<{ userId: string; newEmail: string } | null> {
  const record = await prisma.emailChangeToken.findUnique({ where: { token } });
  if (!record) return null;
  await prisma.emailChangeToken.delete({ where: { token } });
  if (record.expiresAt < new Date()) return null;
  return { userId: record.userId, newEmail: record.newEmail };
}

// ── Two-Factor Auth ───────────────────────────────────────────────────────────

/** Creates a new 6-digit OTP code for the user (replaces any existing one). Returns the plaintext code. */
export async function createTwoFactorCode(userId: string): Promise<string> {
  await prisma.twoFactorCode.deleteMany({ where: { userId } });
  const code = generateOtpCode();
  await prisma.twoFactorCode.create({
    data: {
      userId,
      codeHash: hashCode(code),
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    },
  });
  return code;
}

/** Verifies a code for the user. Deletes it on any attempt (single-use). Returns true if valid. */
export async function verifyTwoFactorCode(userId: string, code: string): Promise<boolean> {
  const record = await prisma.twoFactorCode.findFirst({ where: { userId } });
  if (!record) return false;
  await prisma.twoFactorCode.delete({ where: { id: record.id } });
  if (record.expiresAt < new Date()) return false;
  return record.codeHash === hashCode(code);
}
