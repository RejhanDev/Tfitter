import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

function generateNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Buffer.from(bytes).toString('base64');
}

function buildCSP(nonce: string): string {
  return [
    "default-src 'self'",
    // 'strict-dynamic' erlaubt Skripte, die von einem nonced Script geladen werden (Next.js chunk loading)
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'unsafe-eval'`,
    `style-src 'self' 'nonce-${nonce}'`,
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self' https://api.pwnedpasswords.com",
  ].join('; ');
}

function requiresAuth(pathname: string): boolean {
  if (pathname === '/feed') return true;
  if (pathname.startsWith('/profile')) return true;
  if (pathname.startsWith('/settings')) return true;
  if (pathname.startsWith('/api/likes/')) return true;
  if (pathname.startsWith('/api/users/') && pathname.endsWith('/follow')) return true;
  if (pathname.startsWith('/api/tweets')) return true;
  return false;
}

// OWASP A01:2025 – zentrale Zugriffskontrolle + A03:2025 – XSS-Schutz via Nonce-CSP
export async function middleware(req: NextRequest) {
  const nonce = generateNonce();

  // Nonce an Server-Komponenten weiterleiten (Next.js 14 injiziert ihn in Bootstrap-Scripts)
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-nonce', nonce);

  if (requiresAuth(req.nextUrl.pathname)) {
    const token = await getToken({ req });
    if (!token) {
      return NextResponse.redirect(new URL('/login', req.url));
    }
  }

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });
  response.headers.set('Content-Security-Policy', buildCSP(nonce));
  return response;
}

export const config = {
  // Alle Routen ausser Next.js-interne statische Assets
  matcher: ['/((?!_next/static|_next/image|favicon\\.ico).*)'],
};
