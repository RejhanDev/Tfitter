import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { rateLimit } from '@/lib/rateLimit';
import { verifyPasswordResetToken } from '@/lib/tokens';
import { sendPasswordChangedEmail } from '@/lib/email';
import { isPasswordPwned } from '@/lib/password';
import { passwordSchema } from '@/lib/validations';

const schema = z.object({
  token: z.string().min(1),
  password: passwordSchema,
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown';
  if (!rateLimit(ip, 5, 60_000)) {
    return NextResponse.json({ error: 'Zu viele Anfragen' }, { status: 429 });
  }

  const body = await req.json();
  const result = schema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }

  const { token, password } = result.data;

  const pwned = await isPasswordPwned(password);
  if (pwned) {
    return NextResponse.json(
      { error: 'Dieses Passwort wurde in bekannten Datenlecks gefunden. Bitte wähle ein anderes.' },
      { status: 400 }
    );
  }

  const userId = await verifyPasswordResetToken(token);

  if (!userId) {
    return NextResponse.json({ error: 'Ungültiger oder abgelaufener Link.' }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
    select: { email: true, username: true },
  });

  await sendPasswordChangedEmail(user.email, user.username).catch(() => {});

  return NextResponse.json({ message: 'Passwort erfolgreich geändert.' });
}
