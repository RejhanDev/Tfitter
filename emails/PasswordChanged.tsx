import React from 'react';
import { Heading, Hr, Section, Text } from '@react-email/components';
import EmailBase from './_base';

interface PasswordChangedProps {
  username: string;
}

export default function PasswordChanged({ username }: PasswordChangedProps) {
  return (
    <EmailBase preview="Dein Tfitter-Passwort wurde geändert">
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
        Passwort geändert
      </Heading>

      <Text style={body}>
        Hallo <strong>{username}</strong>,
      </Text>

      <Text style={body}>
        Dein Passwort wurde erfolgreich geändert. Du kannst dich ab sofort mit
        deinem neuen Passwort anmelden.
      </Text>

      {/* Confirmation badge */}
      <Section
        style={{
          backgroundColor: '#f0fdf4',
          borderRadius: '8px',
          padding: '14px 16px',
          marginBottom: '24px',
        }}
      >
        <Text
          style={{
            fontSize: '14px',
            color: '#166534',
            margin: '0',
            fontWeight: '600',
            lineHeight: '1.5',
          }}
        >
          Passwort erfolgreich aktualisiert
        </Text>
      </Section>

      <Hr style={divider} />

      <Section
        style={{
          backgroundColor: '#fef2f2',
          borderRadius: '8px',
          padding: '14px 16px',
        }}
      >
        <Text
          style={{
            fontSize: '13px',
            color: '#991b1b',
            margin: '0',
            lineHeight: '1.55',
          }}
        >
          <strong>Nicht du?</strong> Falls du diese Änderung nicht vorgenommen
          hast, setze dein Passwort sofort über «Passwort vergessen» zurück und
          kontaktiere uns.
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

const divider = {
  borderTop: '1px solid #e5e7eb',
  margin: '8px 0 20px',
};
