import { headers } from 'next/headers';
import './globals.css';
import Providers from './Providers';

export const metadata = {
  title: 'Tfitter',
  description: 'Die sichere Social-Media-App.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await headers(); // Next.js liest x-nonce und setzt Nonce auf generierte <script>-Tags

  return (
    <html lang="de">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
