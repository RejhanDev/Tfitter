export const metadata = { title: 'Konto · Einstellungen · Tfitter' };

export default function AccountSettingsPage() {
  return (
    <div className="settings-section">
      <div className="settings-section-header">
        <h1 className="settings-section-title">Konto</h1>
        <p className="settings-section-desc">
          Verwalte deine Kontoinformationen und dein öffentliches Profil.
        </p>
      </div>

      <div className="settings-group">
        <p className="settings-group-label">Profildetails</p>
        <div className="settings-card">
          <div className="settings-row">
            <div>
              <span className="settings-row-label">Anzeigename</span>
              <span className="settings-row-hint">Wird öffentlich auf deinem Profil angezeigt.</span>
            </div>
            <span className="settings-row-value">—</span>
          </div>
          <div className="settings-row">
            <div>
              <span className="settings-row-label">Benutzername</span>
              <span className="settings-row-hint">Dein einzigartiger @-Handle.</span>
            </div>
            <span className="settings-row-value">—</span>
          </div>
          <div className="settings-row">
            <div>
              <span className="settings-row-label">E-Mail-Adresse</span>
              <span className="settings-row-hint">Für Anmeldung und Benachrichtigungen.</span>
            </div>
            <span className="settings-row-value">—</span>
          </div>
        </div>
      </div>

      <div className="settings-group">
        <p className="settings-group-label">Konto</p>
        <div className="settings-card">
          <div className="settings-row">
            <div>
              <span className="settings-row-label">Konto löschen</span>
              <span className="settings-row-hint">Dein Konto und alle Daten dauerhaft löschen.</span>
            </div>
            <span className="settings-row-value settings-row-value-danger">—</span>
          </div>
        </div>
      </div>
    </div>
  );
}
