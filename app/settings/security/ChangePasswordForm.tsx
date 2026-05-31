'use client';

import { useState } from 'react';
import { usePasswordStrength } from '@/hooks/usePasswordStrength';
import { PasswordStrengthMeter } from '@/components/PasswordStrengthMeter';

export function ChangePasswordForm() {
  const [open, setOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const { checks, score, isPwned, isCheckingPwned } = usePasswordStrength(newPassword);
  const isNewPasswordReady = score === 5 && isPwned === false;

  const passwordsMatch = !confirmPassword || newPassword === confirmPassword;
  const canSubmit =
    !saving &&
    !isCheckingPwned &&
    isNewPasswordReady &&
    !!currentPassword &&
    newPassword === confirmPassword;

  function handleOpen() {
    setOpen(true);
    setError('');
    setSuccess(false);
  }

  function handleCancel() {
    setOpen(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
  }

  async function handleSave() {
    setError('');

    if (!currentPassword) {
      setError('Bitte gib dein aktuelles Passwort ein.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwörter stimmen nicht überein.');
      return;
    }
    if (score < 5) {
      setError('Neues Passwort erfüllt nicht alle Anforderungen.');
      return;
    }
    if (isPwned === true) {
      setError('Dieses Passwort wurde in bekannten Datenlecks gefunden. Bitte wähle ein anderes.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      if (res.ok) {
        handleCancel();
        setSuccess(true);
        setTimeout(() => setSuccess(false), 6000);
      } else {
        const data = await res.json();
        setError(data.error ?? 'Fehler beim Ändern des Passworts.');
      }
    } catch {
      setError('Netzwerkfehler. Bitte erneut versuchen.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      {success && (
        <p className="settings-feedback settings-feedback-success" role="status">
          Passwort erfolgreich geändert. Eine Bestätigungs-E-Mail wurde an deine Adresse geschickt.
        </p>
      )}

      <div className="settings-card">
        {!open ? (
          <div className="settings-row">
            <div>
              <span className="settings-row-label">Passwort ändern</span>
              <span className="settings-row-hint">Wähle ein starkes, einzigartiges Passwort.</span>
            </div>
            <button
              className="settings-edit-btn"
              onClick={handleOpen}
              aria-label="Passwort ändern"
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
              <label htmlFor="currentPassword" className="chpw-label">
                Aktuelles Passwort
              </label>
              <input
                id="currentPassword"
                type="password"
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                className="settings-input chpw-input"
                placeholder="Dein aktuelles Passwort"
                autoComplete="current-password"
                disabled={saving}
              />
            </div>

            <div className="chpw-field">
              <label htmlFor="newPassword" className="chpw-label">
                Neues Passwort
              </label>
              <input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                className="settings-input chpw-input"
                placeholder="Min. 10 Zeichen"
                autoComplete="new-password"
                disabled={saving}
                aria-describedby="chpw-strength-hint"
              />
              <div id="chpw-strength-hint">
                <PasswordStrengthMeter
                  password={newPassword}
                  checks={checks}
                  score={score}
                  isPwned={isPwned}
                  isCheckingPwned={isCheckingPwned}
                />
              </div>
            </div>

            <div className="chpw-field">
              <label htmlFor="confirmPassword" className="chpw-label">
                Passwort bestätigen
              </label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="settings-input chpw-input"
                placeholder="Passwort wiederholen"
                autoComplete="new-password"
                disabled={saving}
              />
              {!passwordsMatch && (
                <p className="chpw-mismatch" role="alert">
                  Passwörter stimmen nicht überein.
                </p>
              )}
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
                {saving ? 'Wird gespeichert…' : 'Passwort speichern'}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
