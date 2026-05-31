import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { rateLimit } from '@/lib/rateLimit';
import { createTwoFactorCode, verifyTwoFactorCode } from '@/lib/tokens';
import { sendTwoFactorCodeEmail } from '@/lib/email';
import { headers } from 'next/headers';

// GET: send a code to confirm disabling 2FA
export async function GET() {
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
  if (!user.twoFactorEnabled) {
    return NextResponse.json({ error: '2FA ist nicht aktiviert.' }, { status: 400 });
  }

  const code = await createTwoFactorCode(session.user.id);
  await sendTwoFactorCodeEmail(user.email, code, user.username);

  return NextResponse.json({ ok: true });
}

// POST: verify code and disable 2FA
export async function POST(req: NextRequest) {
  const ip = headers().get('x-forwarded-for') ?? 'unknown';
  if (!rateLimit(ip, 5, 60_000)) {
    return NextResponse.json({ error: 'Zu viele Anfragen. Bitte warte eine Minute.' }, { status: 429 });
  }

  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Nicht angemeldet.' }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const code = String(body?.code ?? '').trim();
  if (!code) return NextResponse.json({ error: 'Kein Code angegeben.' }, { status: 400 });

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { twoFactorEnabled: true },
  });
  if (!user) return NextResponse.json({ error: 'Benutzer nicht gefunden.' }, { status: 404 });
  if (!user.twoFactorEnabled) {
    return NextResponse.json({ error: '2FA ist nicht aktiviert.' }, { status: 400 });
  }

  const valid = await verifyTwoFactorCode(session.user.id, code);
  if (!valid) {
    return NextResponse.json({ error: 'Ungültiger oder abgelaufener Code.' }, { status: 400 });
  }

  await prisma.user.update({ where: { id: session.user.id }, data: { twoFactorEnabled: false } });

  return NextResponse.json({ ok: true });
}
