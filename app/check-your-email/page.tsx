'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

const COOLDOWN = 60;

function CheckYourEmailContent() {
  const params = useSearchParams();
  const email = params.get('email') ?? '';

  const [cooldown, setCooldown] = useState(0);
  const [resendStatus, setResendStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  async function handleResend() {
    if (cooldown > 0 || resendStatus === 'sending') return;
    setResendStatus('sending');
    try {
      const res = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setResendStatus('sent');
        setCooldown(COOLDOWN);
      } else {
        setResendStatus('error');
      }
    } catch {
      setResendStatus('error');
    }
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

        <div className="email-icon-wrap" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
        </div>

        <h1 className="auth-title">Posteingang prüfen</h1>
        <p className="auth-subtitle" style={{ marginBottom: '0.75rem' }}>
          Wir haben einen Bestätigungslink an
        </p>
        {email && (
          <p className="verify-email-highlight" style={{ marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            {email}
          </p>
        )}
        <p className="auth-subtitle" style={{ marginTop: 0 }}>
          gesendet. Klicke auf den Link in der E-Mail, um dein Konto zu aktivieren.
        </p>

        <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <button
            onClick={handleResend}
            disabled={cooldown > 0 || resendStatus === 'sending' || !email}
            className="btn-resend"
            aria-live="polite"
          >
            {resendStatus === 'sending' ? (
              <>
                <span className="btn-submit-spinner" aria-hidden="true" />
                Wird gesendet…
              </>
            ) : resendStatus === 'sent' ? (
              <>
                <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" style={{ width: 16, height: 16, color: '#00ba7c' }}>
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 00-1.414 0L8 12.586 4.707 9.293a1 1 0 00-1.414 1.414l4 4a1 1 0 001.414 0l8-8a1 1 0 000-1.414z" clipRule="evenodd" />
                </svg>
                E-Mail gesendet
              </>
            ) : (
              'E-Mail erneut senden'
            )}
          </button>

          {cooldown > 0 && (
            <p className="resend-timer" aria-live="polite">
              Erneut senden in {cooldown}s möglich
            </p>
          )}

          {resendStatus === 'error' && (
            <p className="resend-timer" style={{ color: 'var(--error)' }} role="alert">
              Fehler beim Senden. Bitte versuche es erneut.
            </p>
          )}
        </div>

        <div className="verify-divider">oder</div>

        <p className="auth-footer" style={{ marginTop: 0 }}>
          <Link href="/login">Zurück zur Anmeldung</Link>
        </p>
      </div>
    </div>
  );
}

export default function CheckYourEmailPage() {
  return (
    <Suspense>
      <CheckYourEmailContent />
    </Suspense>
  );
}
