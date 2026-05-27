import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(
  _req: NextRequest,
  { params }: { params: { tweetId: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Nicht eingeloggt' }, { status: 401 });
  }

  const userId = session.user.id;
  const tweetId = params.tweetId;

  const existing = await prisma.like.findUnique({
    where: { userId_tweetId: { userId, tweetId } },
  });

  if (existing) {
    await prisma.like.delete({
      where: { userId_tweetId: { userId, tweetId } },
    });
  } else {
    await prisma.like.create({ data: { userId, tweetId } });
  }

  const count = await prisma.like.count({ where: { tweetId } });
  return NextResponse.json({ liked: !existing, count });
}
