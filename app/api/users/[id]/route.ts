import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const DISPLAY_NAME_MAX = 50;
const BIO_MAX = 160;

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Nicht angemeldet' }, { status: 401 });
  }
  if (session.user.id !== params.id) {
    return NextResponse.json({ error: 'Keine Berechtigung' }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Ungültige Anfrage' }, { status: 400 });
  }

  const { displayName, bio } = body as Record<string, unknown>;

  if (typeof displayName !== 'string' || typeof bio !== 'string') {
    return NextResponse.json({ error: 'Ungültige Eingabe' }, { status: 400 });
  }
  if (displayName.length > DISPLAY_NAME_MAX) {
    return NextResponse.json({ error: `Anzeigename darf maximal ${DISPLAY_NAME_MAX} Zeichen lang sein.` }, { status: 400 });
  }
  if (bio.length > BIO_MAX) {
    return NextResponse.json({ error: `Bio darf maximal ${BIO_MAX} Zeichen lang sein.` }, { status: 400 });
  }

  const updated = await prisma.user.update({
    where: { id: params.id },
    data: {
      displayName: displayName.trim() || null,
      bio: bio.trim() || null,
    },
    select: { id: true, displayName: true, bio: true },
  });

  return NextResponse.json(updated);
}

// OWASP A01: passwordHash NIE im select! Nur Eigenes Profil bekommt email.
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);

  const user = await prisma.user.findUnique({
    where: { id: params.id },
    select: {
      id: true,
      username: true,
      displayName: true,
      bio: true,
      createdAt: true,
      _count: { select: { tweets: true, followers: true, following: true } },
    },
  });
  if (!user) {
    return NextResponse.json({ error: 'User nicht gefunden' }, { status: 404 });
  }

  const isOwnProfile = session?.user?.id === params.id;

  const tweets = await prisma.tweet.findMany({
    where: { authorId: params.id },
    include: { _count: { select: { likes: true } } },
    orderBy: { createdAt: 'desc' },
  });

  let email: string | undefined;
  if (isOwnProfile) {
    const self = await prisma.user.findUnique({
      where: { id: params.id },
      select: { email: true },
    });
    email = self?.email;
  }

  return NextResponse.json({
    ...user,
    tweets,
    ...(isOwnProfile ? { email } : {}),
  });
}
