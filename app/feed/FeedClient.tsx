'use client';

import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { signOut } from 'next-auth/react';

type Tweet = {
  id: string;
  content: string;
  authorId: string;
  createdAt: string;
  author: { id: string; username: string; displayName: string | null };
  likeCount: number;
  liked: boolean;
};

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

function formatTime(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Gerade eben';
  if (diffMin < 60) return `${diffMin} Min.`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH} Std.`;
  return date.toLocaleDateString('de-DE', { day: 'numeric', month: 'short' });
}

function CharRing({ length, max }: { length: number; max: number }) {
  const CIRCUMFERENCE = 2 * Math.PI * 11;
  const ratio = Math.min(length / max, 1);
  const offset = CIRCUMFERENCE * (1 - ratio);
  const warn = length >= max * 0.8;
  const danger = length >= max;
  const color = danger ? '#f4212e' : warn ? '#ffad1f' : '#1d9bf0';
  const remaining = max - length;

  return (
    <div className="composer-ring" aria-label={`${remaining} Zeichen übrig`}>
      <svg width="28" height="28" viewBox="0 0 28 28">
        <circle className="composer-ring-bg" cx="14" cy="14" r="11" />
        <circle
          className="composer-ring-fill"
          cx="14"
          cy="14"
          r="11"
          style={{
            strokeDasharray: CIRCUMFERENCE,
            strokeDashoffset: offset,
            stroke: color,
          }}
        />
      </svg>
      {warn && (
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.65rem',
            fontWeight: 700,
            color,
          }}
        >
          {remaining}
        </span>
      )}
    </div>
  );
}

export default function FeedClient({
  initialTweets,
  currentUserId,
  currentUsername,
}: {
  initialTweets: Tweet[];
  currentUserId: string;
  currentUsername: string;
}) {
  const [tweets, setTweets] = useState<Tweet[]>(initialTweets);
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [posting, setPosting] = useState(false);

  const MAX = 280;

  async function postTweet(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    if (!content.trim()) return;
    setPosting(true);
    try {
      const res = await fetch('/api/tweets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? 'Tfeet konnte nicht gesendet werden. Bitte erneut versuchen.');
        return;
      }
      const tweet = await res.json();
      setTweets([
        {
          id: tweet.id,
          content: tweet.content,
          authorId: tweet.authorId,
          createdAt: tweet.createdAt,
          author: { id: currentUserId, username: currentUsername, displayName: null },
          likeCount: 0,
          liked: false,
        },
        ...tweets,
      ]);
      setContent('');
    } finally {
      setPosting(false);
    }
  }

  async function deleteTweet(id: string) {
    if (!confirm('Tfeet wirklich löschen?')) return;
    const res = await fetch(`/api/tweets/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setTweets(tweets.filter((t) => t.id !== id));
    } else if (res.status === 403) {
      alert('Kein Zugriff');
    }
  }

  async function toggleLike(id: string) {
    // Optimistic update
    setTweets((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, liked: !t.liked, likeCount: t.liked ? t.likeCount - 1 : t.likeCount + 1 }
          : t
      )
    );
    const res = await fetch(`/api/likes/${id}`, { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      setTweets((prev) =>
        prev.map((t) => (t.id === id ? { ...t, liked: data.liked, likeCount: data.count } : t))
      );
    } else {
      // Revert on error
      setTweets((prev) =>
        prev.map((t) =>
          t.id === id
            ? { ...t, liked: !t.liked, likeCount: t.liked ? t.likeCount - 1 : t.likeCount + 1 }
            : t
        )
      );
    }
  }

  return (
    <div className="feed-page">
      {/* sticky topbar */}
      <header className="feed-topbar">
        <Link href="/feed" className="feed-topbar-brand" aria-label="Tfitter Feed">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M23.643 4.937c-.835.37-1.732.62-2.675.733a4.67 4.67 0 0 0 2.048-2.578 9.3 9.3 0 0 1-2.958 1.13 4.66 4.66 0 0 0-7.938 4.25 13.229 13.229 0 0 1-9.602-4.868c-.4.69-.63 1.49-.63 2.342A4.66 4.66 0 0 0 3.96 9.824a4.647 4.647 0 0 1-2.11-.583v.06a4.66 4.66 0 0 0 3.737 4.568 4.692 4.692 0 0 1-2.104.08 4.661 4.661 0 0 0 4.352 3.234 9.348 9.348 0 0 1-5.786 1.995 9.5 9.5 0 0 1-1.112-.065 13.175 13.175 0 0 0 7.14 2.093c8.57 0 13.255-7.098 13.255-13.254 0-.2-.005-.402-.014-.602a9.47 9.47 0 0 0 2.323-2.41z" />
          </svg>
          <span>Tfitter</span>
        </Link>

        <nav className="feed-topbar-nav" aria-label="Navigation">
          <Link href={`/profile/${currentUsername}`} className="btn-topbar" aria-label="Mein Profil">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <span>Profil</span>
          </Link>
          <Link href="/settings" className="btn-topbar" aria-label="Einstellungen">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
            <span>Einstellungen</span>
          </Link>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="btn-topbar btn-topbar-danger"
            aria-label="Abmelden"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span>Logout</span>
          </button>
        </nav>
      </header>

      <main className="feed-wrapper">
        {/* composer */}
        <form onSubmit={postTweet} aria-label="Neuen Tfeet verfassen">
          <div className="composer">
            <div
              className={`composer-avatar ${avatarClass(currentUsername)}`}
              aria-hidden="true"
            >
              {initials(null, currentUsername)}
            </div>
            <div className="composer-body">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                maxLength={MAX}
                rows={3}
                placeholder="Was gibt's Neues?"
                className="composer-textarea"
                aria-label="Tfeet Inhalt"
              />
              <div className="composer-footer">
                <CharRing length={content.length} max={MAX} />
                <button
                  type="submit"
                  disabled={posting || !content.trim() || content.length > MAX}
                  className="btn-post"
                >
                  {posting ? 'Sendet…' : 'Tfeeten'}
                </button>
              </div>
            </div>
          </div>
        </form>

        {error && (
          <p className="feed-inline-error" role="alert">{error}</p>
        )}

        {/* tweet list */}
        <ul className="tweet-list" aria-label="Tfeet-Feed">
          {tweets.map((t) => (
            <li key={t.id} className="tweet-card">
              <Link
                href={`/profile/${t.author.username}`}
                className={`tweet-avatar ${avatarClass(t.author.username)}`}
                aria-label={`Profil von ${t.author.displayName ?? t.author.username}`}
              >
                {initials(t.author.displayName, t.author.username)}
              </Link>

              <div className="tweet-body">
                <div className="tweet-meta">
                  <Link
                    href={`/profile/${t.author.username}`}
                    className="tweet-display-name"
                  >
                    {t.author.displayName ?? t.author.username}
                  </Link>
                  <span className="tweet-username-meta">@{t.author.username}</span>
                  <span className="tweet-dot" aria-hidden="true">·</span>
                  <time className="tweet-time" dateTime={t.createdAt}>
                    {formatTime(t.createdAt)}
                  </time>
                </div>

                {/* React escapes text — XSS protected (OWASP A03) */}
                <p className="tweet-content">{t.content}</p>

                <div className="tweet-actions">
                  <button
                    onClick={() => toggleLike(t.id)}
                    className={`btn-like${t.liked ? ' btn-like-active' : ''}`}
                    aria-label={`${t.likeCount} Likes`}
                    aria-pressed={t.liked}
                  >
                    <svg viewBox="0 0 24 24" fill={t.liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                    {t.likeCount > 0 && <span>{t.likeCount}</span>}
                  </button>

                  {t.authorId === currentUserId && (
                    <button
                      onClick={() => deleteTweet(t.id)}
                      className="btn-delete"
                      aria-label="Tfeet löschen"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                        <path d="M10 11v6" />
                        <path d="M14 11v6" />
                        <path d="M9 6V4h6v2" />
                      </svg>
                      Löschen
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}

          {tweets.length === 0 && (
            <li style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Noch keine Tfeets. Sei der Erste!
            </li>
          )}
        </ul>
      </main>
    </div>
  );
}
