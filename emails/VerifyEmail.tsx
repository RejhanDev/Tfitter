import React from 'react';
import { Button, Heading, Hr, Text } from '@react-email/components';
import EmailBase from './_base';

interface VerifyEmailProps {
  verificationUrl: string;
  username?: string;
}

export default function VerifyEmail({ verificationUrl, username }: VerifyEmailProps) {
  return (
    <EmailBase preview="Bestätige deine E-Mail-Adresse bei Tfitter">
      <Heading
        style={{
          fontSize: '24px',
          fontWeight: '700',
          color: '#0f172a',
          margin: '0 0 16px',
          letterSpacing: '-0.5px',
          lineHeight: '1.2',
        }}
      >
        E-Mail-Adresse bestätigen
      </Heading>

      {username && (
        <Text style={body}>
          Hallo <strong>{username}</strong>,
        </Text>
      )}

      <Text style={body}>
        Willkommen bei Tfitter! Klicke auf den Button unten, um deine
        E-Mail-Adresse zu bestätigen und dein Konto zu aktivieren.
      </Text>

      <Button href={verificationUrl} style={button}>
        E-Mail bestätigen
      </Button>

      <Hr style={divider} />

      <Text style={small}>
        Dieser Link ist <strong>24 Stunden</strong> gültig. Nach Ablauf
        kannst du dir einen neuen Link anfordern.
      </Text>
      <Text style={{ ...small, marginTop: '8px' }}>
        Falls du kein Konto bei Tfitter erstellt hast, kannst du diese
        E-Mail einfach ignorieren.
      </Text>
    </EmailBase>
  );
}

const body = {
  fontSize: '15px',
  color: '#374151',
  margin: '0 0 16px',
  lineHeight: '1.65',
};

const button = {
  backgroundColor: '#1d9bf0',
  color: '#ffffff',
  fontSize: '15px',
  fontWeight: '700' as const,
  textDecoration: 'none',
  borderRadius: '9999px',
  padding: '14px 28px',
  display: 'block',
  textAlign: 'center' as const,
  margin: '24px 0',
  boxSizing: 'border-box' as const,
};

const divider = {
  borderTop: '1px solid #e5e7eb',
  margin: '8px 0 20px',
};

const small = {
  fontSize: '13px',
  color: '#6b7280',
  margin: '0',
  lineHeight: '1.55',
};
