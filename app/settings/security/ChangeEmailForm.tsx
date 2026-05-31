'use client';

import { useState } from 'react';

export function ChangeEmailForm() {
  const [open, setOpen] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail);
  const canSubmit = !saving && isValidEmail;

  function handleOpen() {
    setOpen(true);
    setError('');
    setSuccess(false);
  }

  function handleCancel() {
    setOpen(false);
    setNewEmail('');
    setError('');
  }

  async function handleSave() {
    if (!isValidEmail) return;
    setError('');
    setSaving(true);
    try {
      const res = await fetch('/api/auth/request-email-change', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newEmail }),
      });

      if (res.ok) {
        handleCancel();
        setSuccess(true);
        setTimeout(() => setSuccess(false), 10_000);
      } else {
        const data = await res.json();
        setError(data.error ?? 'Fehler beim Senden des Bestätigungslinks.');
      }
    } catch {
      setError('Netzwerkfehler. Bitte erneut versuchen.');
    } finally {
      setSaving(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && canSubmit) handleSave();
  }

  return (
    <>
      {success && (
        <div className="cheml-success-banner" role="status" aria-live="polite">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 6L9 17l-5-5" />
          </svg>
          <span>
            Bestätigungslink wurde an deine <strong>aktuelle</strong> E-Mail-Adresse gesendet.
            Klicke auf den Link darin, um die Änderung zu bestätigen.
          </span>
        </div>
      )}

      <div className="settings-card">
        {!open ? (
          <div className="settings-row">
            <div>
              <span className="settings-row-label">E-Mail-Adresse ändern</span>
              <span className="settings-row-hint">
                Ein Bestätigungslink wird an deine aktuelle Adresse geschickt.
              </span>
            </div>
            <button
              className="settings-edit-btn"
              onClick={handleOpen}
              aria-label="E-Mail-Adresse ändern"
            >
              Ändern
            </button>
          </div>
        ) : (
          <div className="chpw-form">
            {error && (
              <p className="settings-feedback settings-feedback-error" role="alert">
                {error}
              </p>
            )}

            <div className="chpw-field">
              <label htmlFor="newEmail" className="chpw-label">
                Neue E-Mail-Adresse
              </label>
              <input
                id="newEmail"
                type="email"
                value={newEmail}
                onChange={e => setNewEmail(e.target.value)}
                onKeyDown={handleKeyDown}
                className="settings-input chpw-input"
                placeholder="neue@email.com"
                autoComplete="email"
                disabled={saving}
                aria-describedby="cheml-hint"
              />
              <p id="cheml-hint" className="cheml-hint">
                Ein Bestätigungslink wird an deine <strong>aktuelle</strong> E-Mail geschickt.
                Erst nach Klick auf den Link wird die Adresse geändert.
              </p>
            </div>

            <div className="chpw-actions">
              <button
                className="settings-cancel-btn"
                onClick={handleCancel}
                disabled={saving}
              >
                Abbrechen
              </button>
              <button
                className="settings-save-btn"
                onClick={handleSave}
                disabled={!canSubmit}
                aria-busy={saving}
              >
                {saving ? 'Wird gesendet…' : 'Bestätigungslink senden'}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
