'use client';

import { useState, useEffect, useRef } from 'react';

interface TwoFactorFormProps {
  initialEnabled: boolean;
}

type State = 'idle' | 'entering-code' | 'sending';

export function TwoFactorForm({ initialEnabled }: TwoFactorFormProps) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [state, setState] = useState<State>('idle');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state === 'entering-code') codeRef.current?.focus();
  }, [state]);

  function handleCodeInput(e: React.ChangeEvent<HTMLInputElement>) {
    setCode(e.target.value.replace(/\D/g, '').slice(0, 6));
  }

  function handleCancel() {
    setState('idle');
    setCode('');
    setError('');
  }

  async function handleActivate() {
    setError('');
    setBusy(true);
    setState('sending');
    try {
      const res = await fetch('/api/auth/2fa/send', { method: 'POST' });
      if (res.ok) {
        setState('entering-code');
      } else {
        const data = await res.json();
        setError(data.error ?? 'Fehler beim Senden des Codes.');
        setState('idle');
      }
    } catch {
      setError('Netzwerkfehler. Bitte erneut versuchen.');
      setState('idle');
    } finally {
      setBusy(false);
    }
  }

  async function handleEnable() {
    if (code.length !== 6) return;
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/2fa/enable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      if (res.ok) {
        setEnabled(true);
        setState('idle');
        setCode('');
        setSuccessMsg('Zwei-Faktor-Authentifizierung wurde aktiviert.');
        setTimeout(() => setSuccessMsg(''), 6000);
      } else {
        const data = await res.json();
        setError(data.error ?? 'Ungültiger Code.');
        setCode('');
      }
    } catch {
      setError('Netzwerkfehler. Bitte erneut versuchen.');
    } finally {
      setBusy(false);
    }
  }

  async function handleRequestDisable() {
    setError('');
    setBusy(true);
    setState('sending');
    try {
      const res = await fetch('/api/auth/2fa/disable', { method: 'GET' });
      if (res.ok) {
        setState('entering-code');
      } else {
        const data = await res.json();
        setError(data.error ?? 'Fehler beim Senden des Codes.');
        setState('idle');
      }
    } catch {
      setError('Netzwerkfehler. Bitte erneut versuchen.');
      setState('idle');
    } finally {
      setBusy(false);
    }
  }

  async function handleDisable() {
    if (code.length !== 6) return;
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/2fa/disable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      if (res.ok) {
        setEnabled(false);
        setState('idle');
        setCode('');
        setSuccessMsg('Zwei-Faktor-Authentifizierung wurde deaktiviert.');
        setTimeout(() => setSuccessMsg(''), 6000);
      } else {
        const data = await res.json();
        setError(data.error ?? 'Ungültiger Code.');
        setCode('');
      }
    } catch {
      setError('Netzwerkfehler. Bitte erneut versuchen.');
    } finally {
      setBusy(false);
    }
  }

  const isDisabling = enabled && state !== 'idle';

  return (
    <>
      {successMsg && (
        <p className="settings-feedback settings-feedback-success" role="status">
          {successMsg}
        </p>
      )}

      <div className="settings-card">
        {state === 'idle' ? (
          <div className="settings-row">
            <div>
              <span className="settings-row-label">Zwei-Faktor-Authentifizierung</span>
              <span className="settings-row-hint">
                {enabled
                  ? 'Bei jeder Anmeldung wird ein Code an deine E-Mail-Adresse gesendet.'
                  : 'Schütze dein Konto mit einem zusätzlichen Sicherheitscode per E-Mail.'}
              </span>
            </div>
            {enabled ? (
              <div className="tfa-status-row">
                <span className="tfa-badge-enabled" aria-label="2FA aktiv">
                  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                    <circle cx="5" cy="5" r="4" fill="currentColor" />
                  </svg>
                  Aktiv
                </span>
                <button
                  className="settings-edit-btn tfa-deactivate-btn"
                  onClick={handleRequestDisable}
                  disabled={busy}
                  aria-label="2FA deaktivieren"
                >
                  Deaktivieren
                </button>
              </div>
            ) : (
              <button
                className="settings-edit-btn"
                onClick={handleActivate}
                disabled={busy}
                aria-label="2FA aktivieren"
              >
                Aktivieren
              </button>
            )}
          </div>
        ) : (
          <div className="tfa-form">
            {error && (
              <p className="settings-feedback settings-feedback-error" role="alert">
                {error}
              </p>
            )}

            {state === 'sending' ? (
              <div className="tfa-sending">
                <span className="tfa-spinner" aria-hidden="true" />
                <span>Code wird gesendet…</span>
              </div>
            ) : (
              <>
                <div className="tfa-form-header">
                  <span className="tfa-form-icon" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>
                  <div>
                    <p className="tfa-form-title">
                      {isDisabling ? '2FA deaktivieren' : '2FA aktivieren'}
                    </p>
                    <p className="tfa-form-hint">
                      Ein 6-stelliger Code wurde an deine E-Mail-Adresse gesendet. Gültig für 10 Minuten.
                    </p>
                  </div>
                </div>

                <div className="chpw-field">
                  <label htmlFor="tfa-code" className="chpw-label">Sicherheitscode</label>
                  <input
                    ref={codeRef}
                    id="tfa-code"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    autoComplete="one-time-code"
                    value={code}
                    onChange={handleCodeInput}
                    className="settings-input chpw-input tfa-code-input"
                    placeholder="000000"
                    maxLength={6}
                    disabled={busy}
                    aria-describedby="tfa-code-hint"
                  />
                  <p id="tfa-code-hint" className="cheml-hint">
                    Gib den 6-stelligen Code aus deiner E-Mail ein.
                  </p>
                </div>

                <div className="chpw-actions">
                  <button
                    className="settings-cancel-btn"
                    onClick={handleCancel}
                    disabled={busy}
                  >
                    Abbrechen
                  </button>
                  <button
                    className={`settings-save-btn${isDisabling ? ' tfa-save-danger' : ''}`}
                    onClick={isDisabling ? handleDisable : handleEnable}
                    disabled={busy || code.length !== 6}
                    aria-busy={busy}
                  >
                    {busy
                      ? 'Wird verarbeitet…'
                      : isDisabling
                      ? '2FA deaktivieren'
                      : '2FA aktivieren'}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}
