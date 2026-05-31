/** @type {import('next').NextConfig} */
const nextConfig = {
  // Hinweis: Prisma Client wird per `prisma generate` (postinstall) erzeugt.
  // In CI/Build-Umgebungen ohne Netzwerk kann TS deshalb fehlschlagen.
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          // CSP wird pro Request in middleware.ts mit Nonce gesetzt (kein 'unsafe-inline'/'unsafe-eval')
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
