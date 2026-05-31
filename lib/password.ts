import { createHash } from 'crypto';

export const PASSWORD_MIN_LENGTH = 10;

export interface PasswordChecks {
  minLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasDigit: boolean;
  hasSpecial: boolean;
}

export function evaluatePassword(password: string): PasswordChecks {
  return {
    minLength: password.length >= PASSWORD_MIN_LENGTH,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasDigit: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };
}

export function getStrengthScore(checks: PasswordChecks): number {
  return Object.values(checks).filter(Boolean).length;
}

export function isPasswordValid(password: string): boolean {
  const checks = evaluatePassword(password);
  return Object.values(checks).every(Boolean);
}

/** k-anonymity HIBP check — only the 5-char SHA-1 prefix leaves the server */
export async function isPasswordPwned(password: string): Promise<boolean> {
  try {
    const hash = createHash('sha1').update(password).digest('hex').toUpperCase();
    const prefix = hash.slice(0, 5);
    const suffix = hash.slice(5);

    const res = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      headers: { 'Add-Padding': 'true' },
      signal: AbortSignal.timeout(5_000),
      cache: 'no-store',
    });

    if (!res.ok) return false; // fail open — never block on API unavailability

    const text = await res.text();
    return text.split('\n').some((line) => line.split(':')[0].trim() === suffix);
  } catch {
    return false;
  }
}
