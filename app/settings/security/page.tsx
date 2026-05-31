import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ChangePasswordForm } from './ChangePasswordForm';
import { ChangeEmailForm } from './ChangeEmailForm';
import { TwoFactorForm } from './TwoFactorForm';

export const metadata = { title: 'Sicherheit · Einstellungen · Tfitter' };

export default async function SecuritySettingsPage() {
  const session = await getServerSession(authOptions);
  const user = session?.user?.id
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { twoFactorEnabled: true },
      })
    : null;

  return (
    <div className="settings-section">
      <div className="settings-section-header">
        <h1 className="settings-section-title">Sicherheit</h1>
        <p className="settings-section-desc">
          Schütze dein Konto mit einem starken Passwort und verwalte deine aktiven Sitzungen.
        </p>
      </div>

      <div className="settings-group">
        <p className="settings-group-label">E-Mail-Adresse</p>
        <ChangeEmailForm />
      </div>

      <div className="settings-group">
        <p className="settings-group-label">Passwort</p>
        <ChangePasswordForm />
      </div>

      <div className="settings-group">
        <p className="settings-group-label">Zwei-Faktor-Authentifizierung</p>
        <TwoFactorForm initialEnabled={user?.twoFactorEnabled ?? false} />
      </div>

      <div className="settings-group">
        <p className="settings-group-label">Sitzungen</p>
        <div className="settings-card">
          <div className="settings-row">
            <div>
              <span className="settings-row-label">Aktive Sitzungen</span>
              <span className="settings-row-hint">Überblick über alle aktiven Anmeldungen.</span>
            </div>
            <span className="settings-row-value">—</span>
          </div>
          <div className="settings-row">
            <div>
              <span className="settings-row-label">Alle abmelden</span>
              <span className="settings-row-hint">Alle anderen Geräte abmelden.</span>
            </div>
            <span className="settings-row-value">—</span>
          </div>
        </div>
      </div>
    </div>
  );
}
