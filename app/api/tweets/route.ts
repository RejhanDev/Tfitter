import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { tweetSchema } from '@/lib/validations';

export async function GET() {
  const tweets = await prisma.tweet.findMany({
    include: {
      author: { select: { id: true, username: true, displayName: true } },
      _count: { select: { likes: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(tweets);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Nicht eingeloggt' }, { status: 401 });
  }

  const body = await req.json();
  const result = tweetSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten() }, { status: 400 });
  }

  const tweet = await prisma.tweet.create({
    data: { content: result.data.content, authorId: session.user.id },
  });
  return NextResponse.json(tweet, { status: 201 });
}
