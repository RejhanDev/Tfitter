import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { prisma } from './prisma';
import { verifyTwoFactorCode } from './tokens';
import { rateLimit } from './rateLimit';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: { email: {}, password: {}, twoFactorCode: {} },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        // OWASP A07: Rate Limiting auf Login – max. 10 Versuche pro Email pro Minute
        if (!rateLimit(`login:${credentials.email}`, 10, 60_000)) {
          throw new Error('RATE_LIMITED');
        }
        const user = await prisma.user.findUnique({ where: { email: credentials.email } });
        if (!user) return null;
        const valid = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!valid) return null;
        if (!user.emailVerified) throw new Error('EMAIL_NOT_VERIFIED');
        if (user.twoFactorEnabled) {
          if (!credentials.twoFactorCode) throw new Error('2FA_REQUIRED');
          const codeValid = await verifyTwoFactorCode(user.id, credentials.twoFactorCode);
          if (!codeValid) throw new Error('2FA_INVALID');
        }
        return { id: user.id, email: user.email, name: user.username };
      },
    }),
  ],
  session: { strategy: 'jwt' },
  callbacks: {
    async session({ session, token }) {
      if (token && session.user) session.user.id = token.sub!;
      return session;
    },
  },
  cookies: {
    sessionToken: {
      name:
        process.env.NODE_ENV === 'production'
          ? '__Secure-next-auth.session-token'
          : 'next-auth.session-token',
      options: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/',
      },
    },
  },
  pages: { signIn: '/login' },
};
