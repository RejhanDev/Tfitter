'use client';

import { useState, FormEvent } from 'react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/request-password-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (res.ok) {
        setSent(true);
        return;
      }

      if (res.status === 404) {
        setError('Kein Konto mit dieser E-Mail-Adresse gefunden.');
      } else if (res.status === 429) {
        setError('Zu viele Anfragen. Bitte warte einen Moment.');
      } else {
        setError('Ein unbekannter Fehler ist aufgetreten. Bitte später erneut versuchen.');
      }
    } catch {
      setError('Netzwerkfehler. Bitte Verbindung prüfen.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-brand-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M23.643 4.937c-.835.37-1.732.62-2.675.733a4.67 4.67 0 0 0 2.048-2.578 9.3 9.3 0 0 1-2.958 1.13 4.66 4.66 0 0 0-7.938 4.25 13.229 13.229 0 0 1-9.602-4.868c-.4.69-.63 1.49-.63 2.342A4.66 4.66 0 0 0 3.96 9.824a4.647 4.647 0 0 1-2.11-.583v.06a4.66 4.66 0 0 0 3.737 4.568 4.692 4.692 0 0 1-2.104.08 4.661 4.661 0 0 0 4.352 3.234 9.348 9.348 0 0 1-5.786 1.995 9.5 9.5 0 0 1-1.112-.065 13.175 13.175 0 0 0 7.14 2.093c8.57 0 13.255-7.098 13.255-13.254 0-.2-.005-.402-.014-.602a9.47 9.47 0 0 0 2.323-2.41z" />
            </svg>
          </div>
          <span className="auth-brand-name">Tfitter</span>
        </div>

        {sent ? (
          <div className="pw-reset-success" role="status">
            <div className="pw-reset-success-icon" style={{ background: 'rgba(29,155,240,0.12)' }} aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" style={{ color: '#1d9bf0', width: 28, height: 28 }}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
              </svg>
            </div>
            <h2 className="pw-reset-success-title">E-Mail gesendet</h2>
            <p className="pw-reset-success-body">
              Falls ein Konto mit dieser E-Mail-Adresse existiert, haben wir dir einen Link zum Zurücksetzen deines Passworts geschickt. Bitte überprüfe auch deinen Spam-Ordner.
            </p>
            <Link href="/login" className="btn-cta-primary" style={{ marginTop: '1.25rem', display: 'inline-flex' }}>
              Zurück zur Anmeldung
            </Link>
          </div>
        ) : (
          <>
            <h1 className="auth-title">Passwort vergessen?</h1>
            <p className="auth-subtitle">
              Gib deine E-Mail-Adresse ein und wir senden dir einen Link zum Zurücksetzen deines Passworts.
            </p>

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-field">
                <label htmlFor="email" className="form-label">E-Mail</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="form-input"
                  placeholder="deine@email.de"
                />
              </div>

              <button type="submit" disabled={loading || !email.trim()} className="btn-submit">
                {loading ? (
                  <>
                    <span className="btn-submit-spinner" aria-hidden="true" />
                    Wird gesendet…
                  </>
                ) : (
                  'Link senden'
                )}
              </button>
            </form>

            {error && (
              <div className="form-error" role="alert" style={{ marginTop: '1rem' }}>
                <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            )}

            <p className="auth-footer">
              <Link href="/login">Zurück zur Anmeldung</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
