import React from 'react';
import { Button, Heading, Hr, Section, Text } from '@react-email/components';
import EmailBase from './_base';

interface EmailChangeConfirmProps {
  confirmUrl: string;
  username: string;
  newEmail: string;
}

export default function EmailChangeConfirm({
  confirmUrl,
  username,
  newEmail,
}: EmailChangeConfirmProps) {
  return (
    <EmailBase preview="Bestätige deine neue E-Mail-Adresse bei Tfitter">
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
        E-Mail-Adresse ändern
      </Heading>

      <Text style={body}>
        Hallo <strong>{username}</strong>,
      </Text>

      <Text style={body}>
        Du hast eine Anfrage gestellt, deine E-Mail-Adresse zu ändern. Bitte
        bestätige die neue Adresse, indem du auf den Button unten klickst.
      </Text>

      {/* New email display */}
      <Section
        style={{
          backgroundColor: '#f8fafc',
          borderRadius: '8px',
          borderLeft: '3px solid #1d9bf0',
          padding: '12px 16px',
          marginBottom: '8px',
        }}
      >
        <Text
          style={{
            fontSize: '13px',
            color: '#64748b',
            margin: '0 0 2px',
            lineHeight: '1.4',
          }}
        >
          Neue E-Mail-Adresse
        </Text>
        <Text
          style={{
            fontSize: '15px',
            color: '#0f172a',
            fontWeight: '600',
            margin: '0',
            lineHeight: '1.4',
          }}
        >
          {newEmail}
        </Text>
      </Section>

      <Button href={confirmUrl} style={button}>
        E-Mail-Adresse bestätigen
      </Button>

      <Hr style={divider} />

      <Text style={small}>
        Dieser Link ist <strong>24 Stunden</strong> gültig. Erst nach
        Bestätigung wird deine Adresse geändert.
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
          <strong>Nicht du?</strong> Falls du diese Änderung nicht angefordert
          hast, ignoriere diese E-Mail. Deine aktuelle E-Mail-Adresse bleibt
          unverändert.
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
