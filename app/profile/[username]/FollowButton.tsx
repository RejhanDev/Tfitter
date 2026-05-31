'use client';

import { useState } from 'react';

export default function FollowButton({
  targetUserId,
  initialFollowing,
}: {
  targetUserId: string;
  initialFollowing: boolean;
}) {
  const [following, setFollowing] = useState(initialFollowing);
  const [loading, setLoading] = useState(false);
  const [hovered, setHovered] = useState(false);

  async function toggle() {
    if (loading) return;
    // Optimistic update
    const prev = following;
    setFollowing(!prev);
    setLoading(true);
    try {
      const res = await fetch(`/api/users/${targetUserId}/follow`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setFollowing(data.following);
      } else {
        setFollowing(prev); // revert on error
      }
    } catch {
      setFollowing(prev); // revert on network error
    } finally {
      setLoading(false);
    }
  }

  const label = loading
    ? '…'
    : following
    ? hovered
      ? 'Entfolgen'
      : 'Gefolgt'
    : 'Folgen';

  return (
    <button
      onClick={toggle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      disabled={loading}
      className={`btn-follow ${following ? (hovered ? 'btn-follow-on btn-follow-on-danger' : 'btn-follow-on') : 'btn-follow-off'}`}
      aria-label={following ? 'Entfolgen' : 'Folgen'}
      aria-pressed={following}
    >
      {label}
    </button>
  );
}
