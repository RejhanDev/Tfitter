'use client';

import type { PasswordChecks } from '@/lib/password';

interface Props {
  password: string;
  checks: PasswordChecks;
  score: number;
  isPwned: boolean | null;
  isCheckingPwned: boolean;
}

const CRITERIA: { key: keyof PasswordChecks; label: string }[] = [
  { key: 'minLength', label: 'Min. 10 Zeichen' },
  { key: 'hasUppercase', label: 'Grossbuchstabe (A–Z)' },
  { key: 'hasLowercase', label: 'Kleinbuchstabe (a–z)' },
  { key: 'hasDigit', label: 'Zahl (0–9)' },
  { key: 'hasSpecial', label: 'Sonderzeichen (!@#$%…)' },
];

const STRENGTH: { label: string; cls: string }[] = [
  { label: '', cls: '' },
  { label: 'Schwach', cls: 'pw-weak' },
  { label: 'Mässig', cls: 'pw-fair' },
  { label: 'Gut', cls: 'pw-good' },
  { label: 'Stark', cls: 'pw-strong' },
];

function CheckIcon() {
  return (
    <svg className="pw-criteria-icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M12.736 3.97a.733.733 0 0 1 1.047 0c.286.289.29.756.01 1.05L7.88 12.01a.733.733 0 0 1-1.065.02L3.217 8.384a.757.757 0 0 1 0-1.06.733.733 0 0 1 1.047 0l3.052 3.093 5.4-6.425z" />
    </svg>
  );
}

function CircleIcon() {
  return (
    <svg className="pw-criteria-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function PasswordStrengthMeter({ password, checks, score, isPwned, isCheckingPwned }: Props) {
  if (!password) return null;

  const visual = Math.min(score, 4);
  const { label: strengthLabel, cls: strengthCls } = STRENGTH[visual];

  return (
    <div className="pw-strength" aria-live="polite">
      {/* Segmented bar */}
      <div className="pw-bar-row">
        <div className="pw-bar" role="meter" aria-valuenow={score} aria-valuemin={0} aria-valuemax={5} aria-label="Passwortstärke">
          {[1, 2, 3, 4].map((seg) => (
            <div
              key={seg}
              className={`pw-seg${visual >= seg ? ` pw-seg-${strengthCls}` : ''}`}
            />
          ))}
        </div>
        {strengthLabel && (
          <span className={`pw-bar-label ${strengthCls}`}>{strengthLabel}</span>
        )}
      </div>

      {/* Criteria checklist */}
      <ul className="pw-criteria" role="list">
        {CRITERIA.map(({ key, label }) => (
          <li key={key} className={`pw-criteria-item ${checks[key] ? 'pw-ok' : 'pw-fail'}`}>
            {checks[key] ? <CheckIcon /> : <CircleIcon />}
            {label}
          </li>
        ))}
      </ul>

      {/* HIBP status */}
      {isCheckingPwned && (
        <p className="pw-hibp pw-hibp-checking">
          <span className="pw-spinner" aria-hidden="true" />
          Sicherheitscheck läuft…
        </p>
      )}
      {!isCheckingPwned && isPwned === true && (
        <p className="pw-hibp pw-hibp-danger" role="alert">
          <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
          </svg>
          Dieses Passwort wurde in bekannten Datenlecks gefunden – bitte wähle ein anderes.
        </p>
      )}
      {!isCheckingPwned && isPwned === false && score === 5 && (
        <p className="pw-hibp pw-hibp-ok">
          <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
          </svg>
          Nicht in bekannten Datenlecks gefunden.
        </p>
      )}
    </div>
  );
}
