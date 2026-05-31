import React from 'react';
import { Heading, Hr, Text } from '@react-email/components';
import EmailBase from './_base';

interface TwoFactorCodeProps {
  code: string;
  username?: string;
}

export default function TwoFactorCode({ code, username }: TwoFactorCodeProps) {
  return (
    <EmailBase preview={`${code} ist dein Tfitter Sicherheitscode`}>
      <Heading style={heading}>Dein Sicherheitscode</Heading>

      {username && (
        <Text style={body}>
          Hallo <strong>{username}</strong>,
        </Text>
      )}

      <Text style={body}>
        Verwende den folgenden 6-stelligen Code, um deine Identität zu bestätigen.
        Der Code ist <strong>10 Minuten</strong> gültig.
      </Text>

      <div style={codeBox}>
        <span style={codeText}>{code}</span>
      </div>

      <Hr style={divider} />

      <Text style={small}>
        Falls du diese Anfrage nicht gestellt hast, kannst du diese E-Mail ignorieren.
        Dein Konto bleibt sicher.
      </Text>
      <Text style={{ ...small, marginTop: '8px' }}>
        Teile diesen Code niemals mit anderen Personen.
      </Text>
    </EmailBase>
  );
}

const heading = {
  fontSize: '24px',
  fontWeight: '700',
  color: '#0f172a',
  margin: '0 0 16px',
  letterSpacing: '-0.5px',
  lineHeight: '1.2',
};

const body = {
  fontSize: '15px',
  color: '#374151',
  margin: '0 0 16px',
  lineHeight: '1.65',
};

const codeBox = {
  backgroundColor: '#f8fafc',
  border: '1px solid #e2e8f0',
  borderRadius: '12px',
  padding: '24px',
  textAlign: 'center' as const,
  margin: '24px 0',
};

const codeText = {
  fontSize: '40px',
  fontWeight: '800',
  color: '#1d9bf0',
  letterSpacing: '0.25em',
  fontVariantNumeric: 'tabular-nums',
  fontFamily: 'monospace, "Courier New"',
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
