import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import SettingsSidebar from './SettingsSidebar';

export const metadata = { title: 'Einstellungen · Tfitter' };

export default async function SettingsLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect('/login');

  return (
    <div className="settings-page">
      <header className="settings-topbar">
        <div className="settings-topbar-inner">
          <Link href="/feed" className="btn-back" aria-label="Zurück zum Feed">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
          </Link>
          <span className="settings-topbar-title">Einstellungen</span>
        </div>
      </header>

      <div className="settings-body">
        <SettingsSidebar />
        <main className="settings-content" id="settings-main">
          {children}
        </main>
      </div>
    </div>
  );
}
