'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { usePasswordStrength } from '@/hooks/usePasswordStrength';
import { PasswordStrengthMeter } from '@/components/PasswordStrengthMeter';

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { checks, score, isPwned, isCheckingPwned } = usePasswordStrength(password);

  const isPasswordReady = score === 5 && isPwned === false;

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
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, username, password }),
      });

      if (res.status === 201) {
        router.push(`/check-your-email?email=${encodeURIComponent(email)}`);
        return;
      }

      const data = await res.json();
      if (res.status === 409) {
        setError(data.error ?? 'E-Mail oder Benutzername bereits vergeben.');
      } else if (res.status === 400) {
        const firstField = data.error?.fieldErrors
          ? (Object.values(data.error.fieldErrors).flat()[0] as string)
          : null;
        setError(firstField ?? data.error ?? 'Bitte Eingaben prüfen.');
      } else {
        setError('Unbekannter Fehler. Bitte später erneut versuchen.');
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
            <img src="/logo.svg" alt="Tfitter Logo" style={{ width: '100%', height: '100%' }} />
          </div>
          <span className="auth-brand-name">Tfitter</span>
        </div>

        <h1 className="auth-title">Account erstellen</h1>
        <p className="auth-subtitle">Werde Teil von Tfitter – kostenlos und sicher.</p>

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

          <div className="form-field">
            <label htmlFor="username" className="form-label">Benutzername</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              minLength={3}
              maxLength={20}
              autoComplete="username"
              className="form-input"
              placeholder="max_mustermann"
            />
          </div>

          <div className="form-field">
            <label htmlFor="password" className="form-label">Passwort</label>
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
                Wird erstellt…
              </>
            ) : (
              'Account erstellen'
            )}
          </button>
        </form>

        {error && (
          <div className="form-error" role="alert">
            <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        )}

        <p className="auth-footer">
          Bereits ein Konto?{' '}
          <Link href="/login">Anmelden</Link>
        </p>
      </div>
    </div>
  );
}
