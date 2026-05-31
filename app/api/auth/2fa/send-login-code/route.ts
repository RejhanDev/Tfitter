import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { rateLimit } from '@/lib/rateLimit';
import { createTwoFactorCode } from '@/lib/tokens';
import { sendTwoFactorCodeEmail } from '@/lib/email';
import { headers } from 'next/headers';

// Called by the login page when 2FA_REQUIRED to trigger sending a code.
// Re-verifies credentials so we don't send codes for invalid logins.
export async function POST(req: NextRequest) {
  const ip = headers().get('x-forwarded-for') ?? 'unknown';
  if (!rateLimit(ip, 3, 60_000)) {
    return NextResponse.json({ error: 'Zu viele Anfragen. Bitte warte eine Minute.' }, { status: 429 });
  }

  const body = await req.json().catch(() => ({}));
  const email = String(body?.email ?? '').toLowerCase().trim();
  const password = String(body?.password ?? '');

  if (!email || !password) {
    return NextResponse.json({ error: 'Ungültige Anfrage.' }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, passwordHash: true, emailVerified: true, twoFactorEnabled: true, email: true, username: true },
  });

  // Use a timing-safe path: always compare even for missing users to avoid timing attacks
  const dummyHash = '$2a$10$XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX';
  const passwordHash = user?.passwordHash ?? dummyHash;
  const valid = await bcrypt.compare(password, passwordHash);

  if (!user || !valid || !user.emailVerified || !user.twoFactorEnabled) {
    return NextResponse.json({ error: 'Ungültige Anfrage.' }, { status: 400 });
  }

  const code = await createTwoFactorCode(user.id);
  await sendTwoFactorCodeEmail(user.email, code, user.username);

  return NextResponse.json({ ok: true });
}
