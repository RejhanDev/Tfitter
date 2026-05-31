import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createEmailVerificationToken } from '@/lib/tokens';
import { sendVerificationEmail } from '@/lib/email';
import { rateLimit } from '@/lib/rateLimit';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown';
  if (!rateLimit(ip)) {
    return NextResponse.json({ error: 'Zu viele Anfragen' }, { status: 429 });
  }

  const body = await req.json();
  const { email } = body;

  if (!email || typeof email !== 'string') {
    return NextResponse.json({ error: 'E-Mail fehlt' }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email } });

  // Always return success — don't reveal account existence or verification status
  if (!user || user.emailVerified) {
    return NextResponse.json({ success: true });
  }

  createEmailVerificationToken(user.id)
    .then((token) => sendVerificationEmail(email, token, user.username))
    .catch(() => {});

  return NextResponse.json({ success: true });
}
