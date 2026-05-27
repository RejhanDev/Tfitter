import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Nicht eingeloggt' }, { status: 401 });
  }

  const followerId = session.user.id;
  const followingId = params.id;

  // OWASP A01: Self-Follow verhindern
  if (followerId === followingId) {
    return NextResponse.json(
      { error: 'Kann sich nicht selbst folgen' },
      { status: 400 }
    );
  }

  const existing = await prisma.follow.findUnique({
    where: { followerId_followingId: { followerId, followingId } },
  });

  if (existing) {
    await prisma.follow.delete({
      where: { followerId_followingId: { followerId, followingId } },
    });
  } else {
    await prisma.follow.create({ data: { followerId, followingId } });
  }

  return NextResponse.json({ following: !existing });
}
