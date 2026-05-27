import { withAuth } from 'next-auth/middleware';

// OWASP A01:2025 – zentrale Zugriffskontrolle.
// Geschützte Routen: /feed, /api/tweets (POST/DELETE), /api/likes/*, /api/users/*/follow
export default withAuth({
  pages: { signIn: '/login' },
});

export const config = {
  matcher: [
    '/feed',
    '/profile/:path*',
    '/api/likes/:path*',
    '/api/users/:path*/follow',
  ],
};
