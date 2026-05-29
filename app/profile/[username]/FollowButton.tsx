'use client';

import { useState } from 'react';

export default function FollowButton({ targetUserId }: { targetUserId: string }) {
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    try {
      const res = await fetch(`/api/users/${targetUserId}/follow`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setFollowing(data.following);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`btn-follow ${following ? 'btn-follow-on' : 'btn-follow-off'}`}
      aria-label={following ? 'Entfolgen' : 'Folgen'}
    >
      {loading ? '…' : following ? 'Entfolgen' : 'Folgen'}
    </button>
  );
}
