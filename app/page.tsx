import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  if (session) redirect('/feed');

  return (
    <div style={{ maxWidth: 600, margin: '4rem auto', padding: '1rem', textAlign: 'center' }}>
      <h1>🐦 Tfitter</h1>
      <p>Die sichere Social-Media-App.</p>
      <p>
        <Link href="/login" style={{ marginRight: '1rem' }}>Login</Link>
        <Link href="/register">Registrieren</Link>
      </p>
    </div>
  );
}
