
import type {Metadata} from 'next';
import './globals.css';
import { ZeroGPTProvider } from '@/hooks/use-zerogpt';

export const metadata: Metadata = {
  title: 'ZeroGPT | Universal Provider Bridge',
  description: 'Advanced Local-First AI Chat Prototype',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Source+Code+Pro:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased overflow-hidden">
        <ZeroGPTProvider>
          {children}
        </ZeroGPTProvider>
      </body>
    </html>
  );
}
