import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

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
