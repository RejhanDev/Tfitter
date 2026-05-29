import './globals.css';
import Providers from './Providers';

export const metadata = {
  title: 'Tfitter',
  description: 'Die sichere Social-Media-App.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
