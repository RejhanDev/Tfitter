import React from 'react';
import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Text,
  Preview,
} from '@react-email/components';

interface EmailBaseProps {
  preview: string;
  children: React.ReactNode;
}

export default function EmailBase({ preview, children }: EmailBaseProps) {
  return (
    <Html lang="de">
      <Head />
      <Preview>{preview}</Preview>
      <Body
        style={{
          backgroundColor: '#f0f4f8',
          margin: '0',
          padding: '0',
          fontFamily:
            '-apple-system,BlinkMacSystemFont,"Segoe UI","Helvetica Neue",Arial,sans-serif',
        }}
      >
        <Container
          style={{ maxWidth: '560px', margin: '0 auto', padding: '40px 20px' }}
        >
          {/* Brand accent strip */}
          <Section
            style={{
              backgroundColor: '#1d9bf0',
              height: '4px',
              borderRadius: '12px 12px 0 0',
              lineHeight: '4px',
              fontSize: '4px',
            }}
          >
            &nbsp;
          </Section>

          {/* Card */}
          <Section
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '0 0 12px 12px',
              overflow: 'hidden',
            }}
          >
            {/* Header */}
            <Section
              style={{ backgroundColor: '#000000', padding: '22px 40px' }}
            >
              <Text
                style={{
                  color: '#ffffff',
                  fontSize: '22px',
                  fontWeight: '800',
                  margin: '0',
                  letterSpacing: '-0.5px',
                  lineHeight: '1',
                }}
              >
                Tfitter
              </Text>
            </Section>

            {/* Content */}
            <Section style={{ padding: '40px 40px 36px' }}>
              {children}
            </Section>
          </Section>

          {/* Footer */}
          <Section style={{ padding: '24px 0 0', textAlign: 'center' }}>
            <Text
              style={{
                fontSize: '12px',
                color: '#9ca3af',
                margin: '0 0 4px',
                lineHeight: '1.5',
              }}
            >
              © {new Date().getFullYear()} Tfitter. Alle Rechte vorbehalten.
            </Text>
            <Text
              style={{
                fontSize: '12px',
                color: '#9ca3af',
                margin: '0',
                lineHeight: '1.5',
              }}
            >
              Diese E-Mail wurde automatisch generiert. Bitte nicht antworten.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
