'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

type Status = 'loading' | 'success' | 'error';

function VerifyEmailContent() {
  const params = useSearchParams();
  const token = params.get('token');
  const [status, setStatus] = useState<Status>('loading');
  const [resendEmail, setResendEmail] = useState('');
  const [resendStatus, setResendStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      return;
    }

    fetch(`/api/auth/verify-email?token=${encodeURIComponent(token)}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setStatus('success');
        } else {
          setStatus('error');
        }
      })
      .catch(() => setStatus('error'));
  }, [token]);

  async function handleResend() {
    if (!resendEmail || resendStatus === 'sending') return;
    setResendStatus('sending');
    await fetch('/api/auth/resend-verification', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: resendEmail }),
    }).catch(() => {});
    setResendStatus('sent');
  }

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ textAlign: 'center' }}>
        <div className="auth-brand" style={{ justifyContent: 'center' }}>
          <div className="auth-brand-icon" aria-hidden="true">
            <img src="/logo.svg" alt="Tfitter Logo" style={{ width: '100%', height: '100%' }} />
          </div>
          <span className="auth-brand-name">Tfitter</span>
        </div>

        {status === 'loading' && (
          <>
            <div className="verify-state-icon verify-state-icon-loading" aria-hidden="true">
              <span className="verify-spinner" />
            </div>
            <h1 className="verify-title">Wird verifiziert…</h1>
            <p className="verify-body">Bitte warten, wir bestätigen deine E-Mail-Adresse.</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="verify-state-icon verify-state-icon-success" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="#00ba7c" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            </div>
            <h1 className="verify-title">E-Mail bestätigt!</h1>
            <p className="verify-body">
              Deine E-Mail-Adresse wurde erfolgreich verifiziert. Du kannst dich jetzt anmelden.
            </p>
            <Link href="/login" className="btn-submit" style={{ textDecoration: 'none', marginTop: '0.25rem' }}>
              Jetzt anmelden
            </Link>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="verify-state-icon verify-state-icon-error" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--error)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </div>
            <h1 className="verify-title">Ungültiger Link</h1>
            <p className="verify-body">
              Dieser Bestätigungslink ist abgelaufen oder ungültig. Fordere unten einen neuen an.
            </p>

            <div className="form-field" style={{ textAlign: 'left' }}>
              <label htmlFor="resend-email" className="form-label">Deine E-Mail-Adresse</label>
              <input
                id="resend-email"
                type="email"
                value={resendEmail}
                onChange={(e) => setResendEmail(e.target.value)}
                className="form-input"
                placeholder="deine@email.de"
                autoComplete="email"
              />
            </div>

            {resendStatus === 'sent' ? (
              <div className="form-field" style={{ marginTop: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#00ba7c', fontSize: '0.875rem', justifyContent: 'center' }} role="status">
                  <svg viewBox="0 0 20 20" fill="currentColor" style={{ width: 16, height: 16, flexShrink: 0 }} aria-hidden="true">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 00-1.414 0L8 12.586 4.707 9.293a1 1 0 00-1.414 1.414l4 4a1 1 0 001.414 0l8-8a1 1 0 000-1.414z" clipRule="evenodd" />
                  </svg>
                  Neuer Link wurde gesendet!
                </div>
              </div>
            ) : (
              <button
                onClick={handleResend}
                disabled={!resendEmail || resendStatus === 'sending'}
                className="btn-resend"
                style={{ marginTop: '0.25rem' }}
              >
                {resendStatus === 'sending' ? (
                  <>
                    <span className="btn-submit-spinner" aria-hidden="true" />
                    Wird gesendet…
                  </>
                ) : (
                  'Neuen Link anfordern'
                )}
              </button>
            )}

            <div className="verify-divider">oder</div>
            <Link href="/login" style={{ fontSize: '0.875rem', color: 'var(--accent)' }}>
              Zurück zur Anmeldung
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyEmailContent />
    </Suspense>
  );
}
