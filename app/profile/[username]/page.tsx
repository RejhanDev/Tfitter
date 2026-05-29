import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import FollowButton from './FollowButton';

const AVATAR_CLASSES = ['av-blue', 'av-purple', 'av-green', 'av-orange', 'av-pink'];

function avatarClass(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) & 0xffffffff;
  return AVATAR_CLASSES[Math.abs(hash) % AVATAR_CLASSES.length];
}

function initials(displayName: string | null, username: string): string {
  const name = displayName ?? username;
  return name.slice(0, 2).toUpperCase();
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
}

function formatTime(date: Date): string {
  return date.toLocaleDateString('de-DE', { day: 'numeric', month: 'short', year: 'numeric' });
}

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
  const av = avatarClass(user.username);

  const isFollowing = session?.user?.id
    ? !!(await prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: session.user.id,
            followingId: user.id,
          },
        },
      }))
    : false;

  return (
    <div className="profile-outer">
      <div className="profile-page">
        {/* topbar */}
        <header className="profile-topbar">
          <Link href="/feed" className="btn-back" aria-label="Zurück zum Feed">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5" />
              <path d="M12 19l-7-7 7-7" />
            </svg>
          </Link>
          <div className="profile-topbar-info">
            <span className="profile-topbar-name">
              {user.displayName ?? user.username}
            </span>
            <span className="profile-topbar-count">
              {user._count.tweets} Tfeets
            </span>
          </div>
        </header>

        {/* banner */}
        <div className="profile-banner" aria-hidden="true" />

        {/* header */}
        <div className="profile-header">
          <div className="profile-avatar-row">
            <div
              className={`profile-avatar ${av}`}
              aria-label={`Avatar von ${user.displayName ?? user.username}`}
            >
              {initials(user.displayName, user.username)}
            </div>
            {!isOwnProfile && session?.user?.id && (
              <FollowButton targetUserId={user.id} initialFollowing={isFollowing} />
            )}
          </div>

          <p className="profile-display-name">{user.displayName ?? user.username}</p>
          <p className="profile-handle">@{user.username}</p>

          {user.bio && <p className="profile-bio">{user.bio}</p>}

          <div className="profile-join">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            Dabei seit {formatDate(user.createdAt)}
          </div>

          <div className="profile-stats" role="list">
            <div className="stat-item" role="listitem">
              <span className="stat-num">{user._count.tweets}</span>
              <span className="stat-lbl">Tfeets</span>
            </div>
            <div className="stat-item" role="listitem">
              <span className="stat-num">{user._count.followers}</span>
              <span className="stat-lbl">Follower</span>
            </div>
            <div className="stat-item" role="listitem">
              <span className="stat-num">{user._count.following}</span>
              <span className="stat-lbl">Following</span>
            </div>
          </div>
        </div>

        {/* tweets */}
        <p className="profile-section-label">Tfeets</p>

        {user.tweets.length === 0 ? (
          <p className="profile-empty">Noch keine Tfeets.</p>
        ) : (
          <ul className="tweet-list" aria-label={`Tfeets von ${user.username}`}>
            {user.tweets.map((t) => (
              <li key={t.id} className="tweet-card">
                <div
                  className={`tweet-avatar ${av}`}
                  aria-hidden="true"
                >
                  {initials(user.displayName, user.username)}
                </div>
                <div className="tweet-body">
                  <div className="tweet-meta">
                    <span className="tweet-display-name">
                      {user.displayName ?? user.username}
                    </span>
                    <span className="tweet-username-meta">@{user.username}</span>
                    <span className="tweet-dot" aria-hidden="true">·</span>
                    <time className="tweet-time" dateTime={t.createdAt.toISOString()}>
                      {formatTime(t.createdAt)}
                    </time>
                  </div>
                  <p className="tweet-content">{t.content}</p>
                  <div className="tweet-actions">
                    <span className="btn-like" style={{ cursor: 'default' }} aria-label={`${t._count.likes} Likes`}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ width: 16, height: 16 }}>
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                      </svg>
                      {t._count.likes > 0 && <span>{t._count.likes}</span>}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
