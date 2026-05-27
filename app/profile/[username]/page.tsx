import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import FollowButton from './FollowButton';

export default async function ProfilePage({
  params,
}: {
  params: { username: string };
}) {
  const session = await getServerSession(authOptions);

  const user = await prisma.user.findUnique({
    where: { username: params.username },
    select: {
      id: true,
      username: true,
      displayName: true,
      bio: true,
      createdAt: true,
      _count: { select: { tweets: true, followers: true, following: true } },
      tweets: {
        include: { _count: { select: { likes: true } } },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!user) notFound();

  const isOwnProfile = session?.user?.id === user.id;

  return (
    <div style={{ maxWidth: 600, margin: '2rem auto', padding: '1rem' }}>
      <h1 style={{ marginBottom: 0 }}>{user.displayName ?? user.username}</h1>
      <p style={{ color: '#888', marginTop: 0 }}>@{user.username}</p>
      {user.bio && <p>{user.bio}</p>}
      <p style={{ color: '#555' }}>
        <strong>{user._count.tweets}</strong> Tfeets &nbsp;|&nbsp;{' '}
        <strong>{user._count.followers}</strong> Follower &nbsp;|&nbsp;{' '}
        <strong>{user._count.following}</strong> Following
      </p>

      {!isOwnProfile && session?.user?.id && (
        <FollowButton targetUserId={user.id} />
      )}

      <hr style={{ margin: '1.5rem 0' }} />

      <h2>Tfeets</h2>
      {user.tweets.length === 0 && <p>Noch keine Tfeets.</p>}
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {user.tweets.map((t) => (
          <li
            key={t.id}
            style={{
              border: '1px solid #eee',
              borderRadius: 8,
              padding: '0.75rem',
              marginBottom: '0.5rem',
            }}
          >
            <p style={{ margin: 0 }}>{t.content}</p>
            <small style={{ color: '#888' }}>
              {new Date(t.createdAt).toLocaleString('de-DE')} ·{' '}
              {t._count.likes} Likes
            </small>
          </li>
        ))}
      </ul>
    </div>
  );
}
