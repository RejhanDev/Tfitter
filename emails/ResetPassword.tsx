import React from 'react';
import { Button, Heading, Hr, Section, Text } from '@react-email/components';
import EmailBase from './_base';

interface ResetPasswordProps {
  resetUrl: string;
  username: string;
}

export default function ResetPassword({ resetUrl, username }: ResetPasswordProps) {
  return (
    <EmailBase preview="Setze dein Tfitter-Passwort zurück">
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
        Passwort zurücksetzen
      </Heading>

      <Text style={body}>
        Hallo <strong>{username}</strong>,
      </Text>

      <Text style={body}>
        Du hast eine Anfrage zum Zurücksetzen deines Passworts gestellt. Klicke
        auf den Button unten, um ein neues Passwort zu wählen.
      </Text>

      <Button href={resetUrl} style={button}>
        Passwort zurücksetzen
      </Button>

      <Hr style={divider} />

      <Text style={small}>
        Dieser Link ist <strong>1 Stunde</strong> gültig und kann nur einmal
        verwendet werden.
      </Text>

      <Section
        style={{
          backgroundColor: '#fef3c7',
          borderRadius: '8px',
          padding: '14px 16px',
          marginTop: '16px',
        }}
      >
        <Text
          style={{
            fontSize: '13px',
            color: '#92400e',
            margin: '0',
            lineHeight: '1.55',
          }}
        >
          <strong>Nicht du?</strong> Falls du diese Anfrage nicht gestellt hast,
          kannst du diese E-Mail ignorieren. Dein Passwort bleibt unverändert.
          Wir empfehlen trotzdem, dein Passwort zu überprüfen.
        </Text>
      </Section>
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
