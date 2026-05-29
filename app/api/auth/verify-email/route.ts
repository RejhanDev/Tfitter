import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyEmailVerificationToken } from '@/lib/tokens';
import { env } from '@/lib/env';

const BASE_URL = env.NEXTAUTH_URL;

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token');

  if (!token) {
    return NextResponse.redirect(new URL('/login?error=missing-token', BASE_URL));
  }

  const userId = await verifyEmailVerificationToken(token);

  if (!userId) {
    return NextResponse.redirect(new URL('/login?error=invalid-token', BASE_URL));
  }

  await prisma.user.update({
    where: { id: userId },
    data: { emailVerified: new Date() },
  });

  return NextResponse.redirect(new URL('/feed?verified=1', BASE_URL));
}
