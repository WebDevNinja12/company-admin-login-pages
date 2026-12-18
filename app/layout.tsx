import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { PwaRegister } from './components/PwaRegister';

const inter = Inter({ subsets: ['latin'] });

const LOGO_URL =
  'https://raw.githubusercontent.com/WebDevNinja12/company-admin-login-pages/main/logo.png';

export const metadata: Metadata = {
  title: 'Hama Admin Portal',
  description: 'Central administration portal for Hama Enterprise Ng',
  applicationName: 'Hama Admin',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Hama Admin',
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: LOGO_URL },
    ],
    apple: [{ url: '/icons/icon-192.png', sizes: '192x192' }, { url: LOGO_URL }],
    shortcut: LOGO_URL,
  },
  other: {
    'mobile-web-app-capable': 'yes',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
    { media: '(prefers-color-scheme: light)', color: '#0f172a' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.className} antialiased bg-slate-950 text-slate-100 min-h-[100dvh]`}
      >
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}
