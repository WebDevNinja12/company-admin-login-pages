import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

const LOGO_URL =
  'https://raw.githubusercontent.com/WebDevNinja12/company-admin-login-pages/main/logo.png';

export const metadata: Metadata = {
  title: 'Hama Admin Portal',
  description: 'Central administration portal for Hama Enterprise Ng',
  icons: {
    icon: LOGO_URL,
    apple: LOGO_URL,
    shortcut: LOGO_URL,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} antialiased bg-slate-950 text-slate-100`}>
        {children}
      </body>
    </html>
  );
}
