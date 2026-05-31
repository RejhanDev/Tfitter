import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { rateLimit } from '@/lib/rateLimit';
import { sendPasswordChangedEmail } from '@/lib/email';
import { isPasswordPwned } from '@/lib/password';
import { passwordSchema } from '@/lib/validations';

const schema = z.object({
  currentPassword: z.string().min(1, 'Aktuelles Passwort erforderlich'),
  newPassword: passwordSchema,
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown';
  if (!rateLimit(ip, 5, 60_000)) {
    return NextResponse.json({ error: 'Zu viele Anfragen' }, { status: 429 });
  }

  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Nicht angemeldet' }, { status: 401 });
  }

  const body = await req.json();
  const result = schema.safeParse(body);
  if (!result.success) {
    const firstError = Object.values(result.error.flatten().fieldErrors).flat()[0];
    return NextResponse.json({ error: firstError ?? 'Ungültige Eingabe' }, { status: 400 });
  }

  const { currentPassword, newPassword } = result.data;

  const pwned = await isPasswordPwned(newPassword);
  if (pwned) {
    return NextResponse.json(
      { error: 'Dieses Passwort wurde in bekannten Datenlecks gefunden. Bitte wähle ein anderes.' },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, email: true, username: true, passwordHash: true },
  });

  if (!user) {
    return NextResponse.json({ error: 'Benutzer nicht gefunden' }, { status: 404 });
  }

  const isCurrentValid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isCurrentValid) {
    return NextResponse.json({ error: 'Aktuelles Passwort ist falsch.' }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  await sendPasswordChangedEmail(user.email, user.username).catch(() => {});

  return NextResponse.json({ message: 'Passwort erfolgreich geändert.' });
}
