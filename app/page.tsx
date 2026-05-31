import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  if (session) redirect('/feed');

  return (
    <main className="landing-page">
      <div className="landing-icon" aria-hidden="true">
        <img src="/logo.svg" alt="Tfitter Logo" style={{ width: '100%', height: '100%' }} />
      </div>

      <h1 className="landing-title">Tfitter</h1>
      <p className="landing-tagline">Die sichere Social-Media-App. Teile Gedanken, folge anderen und bleib im Gespräch.</p>

      <nav className="landing-actions" aria-label="Einstieg">
        <Link href="/login" className="btn-cta-primary">Anmelden</Link>
        <Link href="/register" className="btn-cta-outline">Registrieren</Link>
      </nav>

      <p className="landing-footer">Kein Spam. Kein Tracking. Nur du und deine Tfeets.</p>
    </main>
  );
}
