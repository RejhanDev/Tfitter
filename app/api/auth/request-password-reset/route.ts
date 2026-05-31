import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { rateLimit } from '@/lib/rateLimit';
import { createPasswordResetToken } from '@/lib/tokens';
import { sendPasswordResetEmail } from '@/lib/email';

const schema = z.object({ email: z.string().email() });

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown';
  if (!rateLimit(ip, 3, 60_000)) {
    return NextResponse.json({ error: 'Zu viele Anfragen' }, { status: 429 });
  }

  const body = await req.json();
  const result = schema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: 'Ungültige Anfrage' }, { status: 400 });
  }

  const { email } = result.data;
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, username: true },
  });

  // Always respond with success to prevent email enumeration (OWASP A01)
  if (user) {
    try {
      const token = await createPasswordResetToken(user.id);
      await sendPasswordResetEmail(email, token, user.username);
    } catch (err) {
      console.error('[request-password-reset] Failed to send password reset email:', err);
      return NextResponse.json(
        { error: 'E-Mail konnte nicht gesendet werden. Bitte versuche es später erneut.' },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({ message: 'Falls die E-Mail existiert, wurde ein Link gesendet.' });
}
