import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyEmailChangeToken } from '@/lib/tokens';

const BASE_URL = process.env.NEXTAUTH_URL ?? 'http://localhost:3000';

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token');

  if (!token) {
    return NextResponse.redirect(new URL('/login?error=missing-token', BASE_URL));
  }

  const payload = await verifyEmailChangeToken(token);

  if (!payload) {
    return NextResponse.redirect(new URL('/login?error=invalid-token', BASE_URL));
  }

  const taken = await prisma.user.findUnique({ where: { email: payload.newEmail } });
  if (taken) {
    return NextResponse.redirect(new URL('/feed?error=email-taken', BASE_URL));
  }

  await prisma.user.update({
    where: { id: payload.userId },
    data: { email: payload.newEmail },
  });

  return NextResponse.redirect(new URL('/feed?email-changed=1', BASE_URL));
}
