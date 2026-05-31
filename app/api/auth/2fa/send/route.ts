import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { rateLimit } from '@/lib/rateLimit';
import { createTwoFactorCode } from '@/lib/tokens';
import { sendTwoFactorCodeEmail } from '@/lib/email';
import { headers } from 'next/headers';

export async function POST() {
  const ip = headers().get('x-forwarded-for') ?? 'unknown';
  if (!rateLimit(ip, 3, 60_000)) {
    return NextResponse.json({ error: 'Zu viele Anfragen. Bitte warte eine Minute.' }, { status: 429 });
  }

  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Nicht angemeldet.' }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { email: true, username: true, twoFactorEnabled: true },
  });
  if (!user) return NextResponse.json({ error: 'Benutzer nicht gefunden.' }, { status: 404 });
  if (user.twoFactorEnabled) {
    return NextResponse.json({ error: '2FA ist bereits aktiviert.' }, { status: 400 });
  }

  const code = await createTwoFactorCode(session.user.id);
  await sendTwoFactorCodeEmail(user.email, code, user.username);

  return NextResponse.json({ ok: true });
}
