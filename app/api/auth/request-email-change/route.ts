import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { rateLimit } from '@/lib/rateLimit';
import { createEmailChangeToken } from '@/lib/tokens';
import { sendEmailChangeConfirmEmail } from '@/lib/email';

const schema = z.object({ newEmail: z.string().email('Ungültige E-Mail') });

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Nicht eingeloggt' }, { status: 401 });
  }

  const ip = req.headers.get('x-forwarded-for') ?? 'unknown';
  if (!rateLimit(ip, 3, 60_000)) {
    return NextResponse.json({ error: 'Zu viele Anfragen' }, { status: 429 });
  }

  const body = await req.json();
  const result = schema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }

  const { newEmail } = result.data;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { email: true, username: true },
  });
  if (!user) return NextResponse.json({ error: 'Benutzer nicht gefunden' }, { status: 404 });

  if (user.email === newEmail) {
    return NextResponse.json({ error: 'Neue E-Mail ist identisch mit der aktuellen.' }, { status: 400 });
  }

  const taken = await prisma.user.findUnique({ where: { email: newEmail } });
  if (taken) {
    return NextResponse.json({ error: 'Diese E-Mail-Adresse ist bereits vergeben.' }, { status: 409 });
  }

  const token = await createEmailChangeToken(session.user.id, newEmail);
  // Confirmation goes to the CURRENT email (so the owner must approve the change)
  await sendEmailChangeConfirmEmail(user.email, token, user.username, newEmail).catch(() => {});

  return NextResponse.json({ message: 'Bestätigungslink wurde an deine aktuelle E-Mail gesendet.' });
}
