import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import FeedClient from './FeedClient';

export default async function FeedPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect('/login');

  const tweets = await prisma.tweet.findMany({
    include: {
      author: { select: { id: true, username: true, displayName: true } },
      _count: { select: { likes: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  // Plain-Daten für Client-Komponente
  const safeTweets = tweets.map((t) => ({
    id: t.id,
    content: t.content,
    authorId: t.authorId,
    createdAt: t.createdAt.toISOString(),
    author: t.author,
    likeCount: t._count.likes,
  }));

  return (
    <FeedClient
      initialTweets={safeTweets}
      currentUserId={session.user.id}
      currentUsername={session.user.name ?? ''}
    />
  );
}
