'use client';

import { useState, FormEvent } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const styles = {
    page: {
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.5rem',
      background:
        'radial-gradient(circle at top, rgba(14, 165, 233, 0.12), transparent 45%), #f8fafc',
    } as const,
    card: {
      width: '100%',
      maxWidth: 440,
      background: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: 14,
      padding: '1.5rem',
      boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)',
    } as const,
    title: {
      margin: 0,
      color: '#0f172a',
      fontSize: '1.8rem',
      lineHeight: 1.2,
      fontWeight: 700,
    } as const,
    subtitle: {
      margin: '0.4rem 0 1.25rem',
      color: '#475569',
      fontSize: '0.98rem',
      lineHeight: 1.4,
    } as const,
    field: {
      marginBottom: '1rem',
    } as const,
    label: {
      display: 'block',
      marginBottom: '0.35rem',
      color: '#1e293b',
      fontWeight: 600,
      fontSize: '0.92rem',
    } as const,
    input: {
      width: '100%',
      border: '1px solid #cbd5e1',
      borderRadius: 10,
      padding: '0.7rem 0.8rem',
      fontSize: '1rem',
      color: '#0f172a',
      background: '#ffffff',
      outline: 'none',
    } as const,
    button: {
      width: '100%',
      marginTop: '0.35rem',
      padding: '0.72rem 0.9rem',
      borderRadius: 10,
      border: 'none',
      background: '#0369a1',
      color: '#ffffff',
      fontSize: '0.98rem',
      fontWeight: 700,
      cursor: 'pointer',
    } as const,
    buttonDisabled: {
      opacity: 0.75,
      cursor: 'not-allowed',
    } as const,
    error: {
      color: '#b91c1c',
      marginTop: '0.9rem',
      marginBottom: 0,
      background: '#fef2f2',
      border: '1px solid #fecaca',
      borderRadius: 8,
      padding: '0.6rem 0.7rem',
      fontSize: '0.92rem',
    } as const,
    footer: {
      marginTop: '1rem',
      color: '#334155',
      fontSize: '0.94rem',
    } as const,
  };

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError('Email oder Passwort falsch');
    } else {
      router.push('/feed');
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>Login</h1>
        <p style={styles.subtitle}>Melde dich mit deiner E-Mail und deinem Passwort an.</p>
        <form onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label htmlFor="email" style={styles.label}>
              Email
            </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={styles.input}
          />
          </div>
          <div style={styles.field}>
            <label htmlFor="password" style={styles.label}>
              Passwort
            </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={styles.input}
          />
          </div>
          <button
            type="submit"
            disabled={loading}
            style={loading ? { ...styles.button, ...styles.buttonDisabled } : styles.button}
          >
            {loading ? 'Wird angemeldet...' : 'Anmelden'}
          </button>
        </form>
        {error && (
          <p style={styles.error} role="alert">
            {error}
          </p>
        )}
        <p style={styles.footer}>
          Noch kein Konto? <Link href="/register">Registrieren</Link>
        </p>
      </div>
    </div>
  );
}
