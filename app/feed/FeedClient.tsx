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
};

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
        setError('Tfeet konnte nicht gesendet werden');
        return;
      }
      const tweet = await res.json();
      setTweets([
        {
          id: tweet.id,
          content: tweet.content,
          authorId: tweet.authorId,
          createdAt: tweet.createdAt,
          author: {
            id: currentUserId,
            username: currentUsername,
            displayName: null,
          },
          likeCount: 0,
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
    const res = await fetch(`/api/likes/${id}`, { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      setTweets(
        tweets.map((t) => (t.id === id ? { ...t, likeCount: data.count } : t))
      );
    }
  }

  return (
    <div style={{ maxWidth: 600, margin: '2rem auto', padding: '1rem' }}>
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <h1>🐦 Tfitter Feed</h1>
        <div>
          <Link href={`/profile/${currentUsername}`} style={{ marginRight: '1rem' }}>
            Mein Profil
          </Link>
          <button onClick={() => signOut({ callbackUrl: '/login' })}>Logout</button>
        </div>
      </header>

      <form onSubmit={postTweet} style={{ marginTop: '1rem' }}>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={280}
          rows={3}
          placeholder="Was gibt's Neues?"
          style={{ width: '100%', padding: '0.5rem' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
          <small>{content.length}/280</small>
          <button type="submit" disabled={posting || !content.trim()}>
            {posting ? 'Sende...' : 'Tfeeten'}
          </button>
        </div>
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <hr style={{ margin: '1.5rem 0' }} />

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {tweets.map((t) => (
          <li
            key={t.id}
            style={{
              border: '1px solid #eee',
              borderRadius: 8,
              padding: '0.75rem',
              marginBottom: '0.5rem',
            }}
          >
            <p style={{ margin: 0, fontWeight: 'bold' }}>
              <Link href={`/profile/${t.author.username}`}>
                {t.author.displayName ?? t.author.username}
              </Link>{' '}
              <span style={{ color: '#888', fontWeight: 'normal' }}>
                @{t.author.username}
              </span>
            </p>
            {/* React escaped HTML automatisch – XSS Schutz (OWASP A03:2021) */}
            <p style={{ whiteSpace: 'pre-wrap' }}>{t.content}</p>
            <small style={{ color: '#888' }}>
              {new Date(t.createdAt).toLocaleString('de-DE')}
            </small>
            <div style={{ marginTop: '0.5rem' }}>
              <button onClick={() => toggleLike(t.id)} style={{ marginRight: '0.5rem' }}>
                ❤ {t.likeCount}
              </button>
              {t.authorId === currentUserId && (
                <button onClick={() => deleteTweet(t.id)} style={{ color: 'red' }}>
                  Löschen
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
