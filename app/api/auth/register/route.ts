import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { registerSchema } from '@/lib/validations';
import { rateLimit } from '@/lib/rateLimit';
import { createEmailVerificationToken } from '@/lib/tokens';
import { sendVerificationEmail } from '@/lib/email';
import { isPasswordPwned } from '@/lib/password';

export async function POST(req: NextRequest) {
  // OWASP A07: Brute-Force Schutz – max. 5 Registrierungen pro IP pro Minute
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown';
  if (!rateLimit(ip)) {
    return NextResponse.json({ error: 'Zu viele Anfragen' }, { status: 429 });
  }

  const body = await req.json();
  const result = registerSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }

  const { email, username, password } = result.data;

  const pwned = await isPasswordPwned(password);
  if (pwned) {
    return NextResponse.json(
      { error: 'Dieses Passwort wurde in bekannten Datenlecks gefunden. Bitte wähle ein anderes.' },
      { status: 400 }
    );
  }

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
  });
  if (existing) {
    return NextResponse.json(
      { error: 'Email oder Username bereits vergeben' },
      { status: 409 }
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { email, username, passwordHash },
  });

  // Send verification email (non-blocking — don't fail registration if email fails)
  createEmailVerificationToken(user.id)
    .then((token) => sendVerificationEmail(email, token, username))
    .catch(() => {});

  return NextResponse.json(
    { id: user.id, email: user.email, username: user.username },
    { status: 201 }
  );
}
