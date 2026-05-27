import Providers from './Providers';

export const metadata = {
  title: 'Tfitter',
  description: 'Tfitter App',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
