'use client';

import { useState, FormEvent, useRef, KeyboardEvent } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

type Step = 'credentials' | 'twoFactor';

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [error, setError] = useState('');
  const [unverified, setUnverified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const codeInputRef = useRef<HTMLInputElement>(null);

  async function handleCredentialsSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setUnverified(false);
    setLoading(true);

    const result = await signIn('credentials', { email, password, redirect: false });
    setLoading(false);

    if (result?.error === 'EMAIL_NOT_VERIFIED') {
      setUnverified(true);
    } else if (result?.error === '2FA_REQUIRED') {
      await sendLoginCode();
    } else if (result?.error === 'RATE_LIMITED') {
      setError('Zu viele Anmeldeversuche. Bitte warte eine Minute.');
    } else if (result?.error) {
      setError('E-Mail oder Passwort falsch. Bitte erneut versuchen.');
    } else {
      router.push('/feed');
    }
  }

  async function sendLoginCode() {
    try {
      const res = await fetch('/api/auth/2fa/send-login-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (res.ok) {
        setStep('twoFactor');
        setTimeout(() => codeInputRef.current?.focus(), 50);
      } else {
        setError('Code konnte nicht gesendet werden. Bitte erneut versuchen.');
      }
    } catch {
      setError('Netzwerkfehler. Bitte erneut versuchen.');
    }
  }

  async function handleTwoFactorSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await signIn('credentials', { email, password, twoFactorCode, redirect: false });
    setLoading(false);

    if (result?.error === '2FA_INVALID') {
      setError('Ungültiger oder abgelaufener Code. Fordere einen neuen Code an.');
      setTwoFactorCode('');
    } else if (result?.error) {
      setError('Anmeldung fehlgeschlagen. Bitte von vorne beginnen.');
      setStep('credentials');
      setTwoFactorCode('');
    } else {
      router.push('/feed');
    }
  }

  function handleCodeInput(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value.replace(/\D/g, '').slice(0, 6);
    setTwoFactorCode(val);
  }

  async function handleResendCode() {
    setError('');
    setTwoFactorCode('');
    setResendLoading(true);
    try {
      const res = await fetch('/api/auth/2fa/send-login-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        setError('Code konnte nicht gesendet werden. Bitte erneut versuchen.');
      }
    } catch {
      setError('Netzwerkfehler. Bitte erneut versuchen.');
    } finally {
      setResendLoading(false);
      setTimeout(() => codeInputRef.current?.focus(), 50);
    }
  }

  function handleBackToCredentials() {
    setStep('credentials');
    setTwoFactorCode('');
    setError('');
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

        {step === 'credentials' ? (
          <>
            <h1 className="auth-title">Willkommen zurück</h1>
            <p className="auth-subtitle">Melde dich mit deiner E-Mail und deinem Passwort an.</p>

            <form onSubmit={handleCredentialsSubmit} noValidate>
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

              <div className="form-field">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                  <label htmlFor="password" className="form-label" style={{ margin: 0 }}>Passwort</label>
                  <Link href="/forgot-password" style={{ fontSize: '0.8rem', color: 'var(--accent)' }}>
                    Passwort vergessen?
                  </Link>
                </div>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="form-input"
                  placeholder="••••••••"
                />
              </div>

              <button type="submit" disabled={loading} className="btn-submit">
                {loading ? (
                  <>
                    <span className="btn-submit-spinner" aria-hidden="true" />
                    Wird angemeldet…
                  </>
                ) : (
                  'Anmelden'
                )}
              </button>
            </form>
          </>
        ) : (
          <>
            <h1 className="auth-title">Zwei-Faktor-Authentifizierung</h1>
            <p className="auth-subtitle">
              Wir haben einen 6-stelligen Code an deine E-Mail-Adresse geschickt. Gib ihn unten ein.
            </p>

            <div className="tfa-email-hint" aria-live="polite">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
              Code gesendet an <strong>{email}</strong>
            </div>

            <form onSubmit={handleTwoFactorSubmit} noValidate>
              <div className="form-field">
                <label htmlFor="twoFactorCode" className="form-label">Sicherheitscode</label>
                <input
                  ref={codeInputRef}
                  id="twoFactorCode"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="one-time-code"
                  value={twoFactorCode}
                  onChange={handleCodeInput}
                  className="form-input tfa-code-input"
                  placeholder="000000"
                  maxLength={6}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading || twoFactorCode.length !== 6}
                className="btn-submit"
              >
                {loading ? (
                  <>
                    <span className="btn-submit-spinner" aria-hidden="true" />
                    Wird überprüft…
                  </>
                ) : (
                  'Bestätigen'
                )}
              </button>
            </form>

            <button
              type="button"
              className="tfa-resend-btn"
              onClick={handleResendCode}
              disabled={resendLoading || loading}
            >
              {resendLoading ? 'Code wird gesendet…' : 'Neuen Code senden'}
            </button>

            <button
              type="button"
              className="tfa-back-btn"
              onClick={handleBackToCredentials}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="15 18 9 12 15 6" />
              </svg>
              Zurück zur Anmeldung
            </button>
          </>
        )}

        {error && (
          <div className="form-error" role="alert">
            <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        )}

        {unverified && (
          <div className="login-unverified" role="alert">
            <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
              <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
            </svg>
            <span>
              Bitte bestätige zuerst deine E-Mail-Adresse.{' '}
              <Link href={`/check-your-email?email=${encodeURIComponent(email)}`}>
                E-Mail erneut senden
              </Link>
            </span>
          </div>
        )}

        {step === 'credentials' && (
          <p className="auth-footer">
            Noch kein Konto?{' '}
            <Link href="/register">Jetzt registrieren</Link>
          </p>
        )}
      </div>
    </div>
  );
}
