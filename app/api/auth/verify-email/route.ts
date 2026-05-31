import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyEmailVerificationToken } from '@/lib/tokens';

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token');

  if (!token) {
    return NextResponse.json({ error: 'missing-token' }, { status: 400 });
  }

  const userId = await verifyEmailVerificationToken(token);

  if (!userId) {
    return NextResponse.json({ error: 'invalid-token' }, { status: 400 });
  }

  await prisma.user.update({
    where: { id: userId },
    data: { emailVerified: new Date() },
  });

  return NextResponse.json({ success: true });
}
