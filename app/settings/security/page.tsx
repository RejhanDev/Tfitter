export const metadata = { title: 'Sicherheit · Einstellungen · Tfitter' };

export default function SecuritySettingsPage() {
  return (
    <div className="settings-section">
      <div className="settings-section-header">
        <h1 className="settings-section-title">Sicherheit</h1>
        <p className="settings-section-desc">
          Schütze dein Konto mit einem starken Passwort und verwalte deine aktiven Sitzungen.
        </p>
      </div>

      <div className="settings-group">
        <p className="settings-group-label">Passwort</p>
        <div className="settings-card">
          <div className="settings-row">
            <div>
              <span className="settings-row-label">Passwort ändern</span>
              <span className="settings-row-hint">Wähle ein starkes, einzigartiges Passwort.</span>
            </div>
            <span className="settings-row-value">—</span>
          </div>
        </div>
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
