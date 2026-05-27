import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// DELETE /api/tweets/[id]
// OWASP A01:2025 – Broken Access Control: Ownership-Check
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Nicht eingeloggt' }, { status: 401 });
  }

  const tweet = await prisma.tweet.findUnique({ where: { id: params.id } });
  if (!tweet) {
    return NextResponse.json({ error: 'Tweet nicht gefunden' }, { status: 404 });
  }

  // Hauptbeweis OWASP A01: Nur der Autor darf löschen
  if (tweet.authorId !== session.user.id) {
    return NextResponse.json({ error: 'Kein Zugriff' }, { status: 403 });
  }

  await prisma.tweet.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
