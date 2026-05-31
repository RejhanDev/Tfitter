'use client';

import { useState, FormEvent, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { usePasswordStrength } from '@/hooks/usePasswordStrength';
import { PasswordStrengthMeter } from '@/components/PasswordStrengthMeter';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token') ?? '';

  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const { checks, score, isPwned, isCheckingPwned } = usePasswordStrength(password);
  const isPasswordReady = score === 5 && isPwned === false;

  if (!token) {
    return (
      <div className="form-error" role="alert">
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
        Ungültiger oder fehlender Link. Bitte{' '}
        <Link href="/login">hier</Link> eine neue Anfrage stellen.
      </div>
    );
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');

    if (password !== passwordConfirm) {
      setError('Passwörter stimmen nicht überein.');
      return;
    }

    if (score < 5) {
      setError('Passwort erfüllt nicht alle Anforderungen.');
      return;
    }

    if (isPwned === true) {
      setError('Dieses Passwort wurde in bekannten Datenlecks gefunden. Bitte wähle ein anderes.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => router.push('/login'), 3000);
        return;
      }

      const data = await res.json();
      if (res.status === 400) {
        const firstField = data.error?.fieldErrors
          ? (Object.values(data.error.fieldErrors).flat()[0] as string)
          : null;
        setError(firstField ?? data.error ?? 'Ungültiger oder abgelaufener Link.');
      } else {
        setError('Unbekannter Fehler. Bitte später erneut versuchen.');
      }
    } catch {
      setError('Netzwerkfehler. Bitte Verbindung prüfen.');
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="pw-reset-success" role="status">
        <div className="pw-reset-success-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
          </svg>
        </div>
        <h2 className="pw-reset-success-title">Passwort geändert!</h2>
        <p className="pw-reset-success-body">
          Dein Passwort wurde erfolgreich geändert. Du wirst in Kürze zur Anmeldung weitergeleitet.
        </p>
        <Link href="/login" className="btn-cta-primary" style={{ marginTop: '1.25rem', display: 'inline-flex' }}>
          Jetzt anmelden
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-field">
        <label htmlFor="password" className="form-label">Neues Passwort</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="new-password"
          className="form-input"
          placeholder="Min. 10 Zeichen"
          aria-describedby="pw-strength-hint"
        />
        <div id="pw-strength-hint">
          <PasswordStrengthMeter
            password={password}
            checks={checks}
            score={score}
            isPwned={isPwned}
            isCheckingPwned={isCheckingPwned}
          />
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="passwordConfirm" className="form-label">Passwort bestätigen</label>
        <input
          id="passwordConfirm"
          type="password"
          value={passwordConfirm}
          onChange={(e) => setPasswordConfirm(e.target.value)}
          required
          autoComplete="new-password"
          className="form-input"
          placeholder="Passwort wiederholen"
        />
        {passwordConfirm && password !== passwordConfirm && (
          <p className="pw-mismatch" role="alert">Passwörter stimmen nicht überein.</p>
        )}
      </div>

      <button
        type="submit"
        disabled={loading || isCheckingPwned || !isPasswordReady}
        className="btn-submit"
      >
        {loading ? (
          <>
            <span className="btn-submit-spinner" aria-hidden="true" />
            Wird gespeichert…
          </>
        ) : (
          'Passwort speichern'
        )}
      </button>

      {error && (
        <div className="form-error" role="alert" style={{ marginTop: '1rem' }}>
          <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-brand-icon" aria-hidden="true">
            <img src="/logo.svg" alt="Tfitter Logo" style={{ width: '100%', height: '100%' }} />
          </div>
          <span className="auth-brand-name">Tfitter</span>
        </div>

        <h1 className="auth-title">Neues Passwort</h1>
        <p className="auth-subtitle">Wähle ein sicheres Passwort für deinen Account.</p>

        <Suspense fallback={<p className="auth-subtitle">Wird geladen…</p>}>
          <ResetPasswordForm />
        </Suspense>

        <p className="auth-footer">
          <Link href="/login">Zurück zur Anmeldung</Link>
        </p>
      </div>
    </div>
  );
}
