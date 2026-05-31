'use client';

import { useSession } from 'next-auth/react';
import { useState, useEffect } from 'react';

const DISPLAY_NAME_MAX = 50;
const BIO_MAX = 160;

export default function AccountSettingsPage() {
  const { data: session } = useSession();

  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftBio, setDraftBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!session?.user?.id) return;
    fetch(`/api/users/${session.user.id}`)
      .then(r => r.json())
      .then(data => {
        setDisplayName(data.displayName ?? '');
        setBio(data.bio ?? '');
        setUsername(data.username ?? '');
        setEmail(data.email ?? '');
        setLoading(false);
      });
  }, [session?.user?.id]);

  function handleEdit() {
    setDraftName(displayName);
    setDraftBio(bio);
    setEditing(true);
    setError('');
    setSuccess(false);
  }

  function handleCancel() {
    setEditing(false);
    setError('');
  }

  async function handleSave() {
    setError('');
    if (draftName.length > DISPLAY_NAME_MAX) {
      setError(`Anzeigename darf maximal ${DISPLAY_NAME_MAX} Zeichen lang sein.`);
      return;
    }
    if (draftBio.length > BIO_MAX) {
      setError(`Bio darf maximal ${BIO_MAX} Zeichen lang sein.`);
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/users/${session!.user!.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ displayName: draftName, bio: draftBio }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? 'Fehler beim Speichern.');
      } else {
        setDisplayName(draftName);
        setBio(draftBio);
        setEditing(false);
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch {
      setError('Netzwerkfehler. Bitte erneut versuchen.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="settings-section">
        <div className="settings-section-header">
          <h1 className="settings-section-title">Konto</h1>
          <p className="settings-section-desc">
            Verwalte deine Kontoinformationen und dein öffentliches Profil.
          </p>
        </div>
        <div className="settings-skeleton" aria-busy="true" aria-label="Wird geladen…" />
      </div>
    );
  }

  return (
    <div className="settings-section">
      <div className="settings-section-header">
        <h1 className="settings-section-title">Konto</h1>
        <p className="settings-section-desc">
          Verwalte deine Kontoinformationen und dein öffentliches Profil.
        </p>
      </div>

      <div className="settings-group">
        <div className="settings-group-header">
          <p className="settings-group-label">Profildetails</p>
          {!editing && (
            <button
              className="settings-edit-btn"
              onClick={handleEdit}
              aria-label="Profil bearbeiten"
            >
              Bearbeiten
            </button>
          )}
        </div>

        {error && (
          <p className="settings-feedback settings-feedback-error" role="alert">
            {error}
          </p>
        )}
        {success && (
          <p className="settings-feedback settings-feedback-success" role="status">
            Profil gespeichert.
          </p>
        )}

        <div className="settings-card">
          {/* Display Name */}
          <div className={`settings-row${editing ? ' settings-row-editing' : ''}`}>
            <div>
              <label className="settings-row-label" htmlFor="displayName">
                Anzeigename
              </label>
              <span className="settings-row-hint">
                Wird öffentlich auf deinem Profil angezeigt.
              </span>
            </div>
            {editing ? (
              <div className="settings-field">
                <input
                  id="displayName"
                  className="settings-input"
                  value={draftName}
                  onChange={e => setDraftName(e.target.value)}
                  maxLength={DISPLAY_NAME_MAX}
                  placeholder="Dein Anzeigename"
                  autoComplete="off"
                />
                <span className="settings-char-count">
                  {draftName.length}/{DISPLAY_NAME_MAX}
                </span>
              </div>
            ) : (
              <span className="settings-row-value">{displayName || '—'}</span>
            )}
          </div>

          {/* Bio */}
          <div className={`settings-row${editing ? ' settings-row-editing settings-row-top' : ''}`}>
            <div>
              <label className="settings-row-label" htmlFor="bio">
                Bio
              </label>
              <span className="settings-row-hint">
                Kurze Beschreibung für dein öffentliches Profil.
              </span>
            </div>
            {editing ? (
              <div className="settings-field">
                <textarea
                  id="bio"
                  className="settings-textarea"
                  value={draftBio}
                  onChange={e => setDraftBio(e.target.value)}
                  maxLength={BIO_MAX}
                  placeholder="Erzähl etwas über dich …"
                  rows={3}
                />
                <span
                  className={`settings-char-count${
                    draftBio.length >= BIO_MAX ? ' settings-char-count-limit' : ''
                  }`}
                >
                  {draftBio.length}/{BIO_MAX}
                </span>
              </div>
            ) : (
              <span className="settings-row-value">{bio || '—'}</span>
            )}
          </div>

          {/* Username — read-only */}
          <div className="settings-row">
            <div>
              <span className="settings-row-label">Benutzername</span>
              <span className="settings-row-hint">Dein einzigartiger @-Handle.</span>
            </div>
            <span className="settings-row-value">@{username}</span>
          </div>

          {/* Email — read-only */}
          <div className="settings-row">
            <div>
              <span className="settings-row-label">E-Mail-Adresse</span>
              <span className="settings-row-hint">Für Anmeldung und Benachrichtigungen.</span>
            </div>
            <span className="settings-row-value">{email || '—'}</span>
          </div>

          {/* Save / Cancel row */}
          {editing && (
            <div className="settings-row settings-row-actions">
              <div />
              <div className="settings-action-btns">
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
                  disabled={saving}
                  aria-busy={saving}
                >
                  {saving ? 'Speichern…' : 'Speichern'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="settings-group">
        <p className="settings-group-label">Konto</p>
        <div className="settings-card">
          <div className="settings-row">
            <div>
              <span className="settings-row-label">Konto löschen</span>
              <span className="settings-row-hint">
                Dein Konto und alle Daten dauerhaft löschen.
              </span>
            </div>
            <span className="settings-row-value settings-row-value-danger">—</span>
          </div>
        </div>
      </div>
    </div>
  );
}
