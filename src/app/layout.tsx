// src/app/layout.tsx
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { getSessionFromCookies } from '@/lib/auth';
import { Footer } from '@/components/layout/Footer';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'MarketMotos — Compraventa segura en Ocotlán',
    template: '%s | MarketMotos',
  },
  description:
    'Compra y vende motos seminuevas en Ocotlán de Morelos con talleres validadores. Sin comisiones.',
  authors: [{ name: 'DiamondCode' }],
  manifest: '/manifest.webmanifest',
  applicationName: 'MarketMotos',
};

export const viewport: Viewport = {
  themeColor: '#1d4ed8',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await getSessionFromCookies();

  return (
    <html lang="es-MX" className={inter.variable}>
      <body className="min-h-dvh bg-white text-gray-900 antialiased">
        <Header session={session} />
        {children}
        <Footer />
      </body>
    </html>
  );
}