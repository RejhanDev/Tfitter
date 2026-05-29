'use client';

import { useState, useEffect } from 'react';
import { evaluatePassword, getStrengthScore, type PasswordChecks } from '@/lib/password';

export interface PasswordStrengthState {
  checks: PasswordChecks;
  score: number;
  isPwned: boolean | null;
  isCheckingPwned: boolean;
}

const EMPTY_CHECKS: PasswordChecks = {
  minLength: false,
  hasUppercase: false,
  hasLowercase: false,
  hasDigit: false,
  hasSpecial: false,
};

async function sha1Browser(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest('SHA-1', data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
}

async function checkHIBPBrowser(password: string): Promise<boolean> {
  try {
    const hash = await sha1Browser(password);
    const prefix = hash.slice(0, 5);
    const suffix = hash.slice(5);

    const res = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      headers: { 'Add-Padding': 'true' },
      signal: AbortSignal.timeout(5_000),
    });

    if (!res.ok) return false;

    const text = await res.text();
    return text.split('\n').some((line) => line.split(':')[0].trim() === suffix);
  } catch {
    return false;
  }
}

export function usePasswordStrength(password: string, debounceMs = 700): PasswordStrengthState {
  const [checks, setChecks] = useState<PasswordChecks>(EMPTY_CHECKS);
  const [score, setScore] = useState(0);
  const [isPwned, setIsPwned] = useState<boolean | null>(null);
  const [isCheckingPwned, setIsCheckingPwned] = useState(false);

  useEffect(() => {
    if (!password) {
      setChecks(EMPTY_CHECKS);
      setScore(0);
      setIsPwned(null);
      return;
    }
    const c = evaluatePassword(password);
    setChecks(c);
    setScore(getStrengthScore(c));
  }, [password]);

  useEffect(() => {
    if (password.length < 8) {
      setIsPwned(null);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setIsCheckingPwned(true);
      const pwned = await checkHIBPBrowser(password);
      if (!cancelled) {
        setIsPwned(pwned);
        setIsCheckingPwned(false);
      }
    }, debounceMs);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [password, debounceMs]);

  return { checks, score, isPwned, isCheckingPwned };
}
