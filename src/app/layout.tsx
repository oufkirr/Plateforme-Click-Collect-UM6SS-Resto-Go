import type { Metadata } from 'next';
import './globals.css';
import { AppShell } from '@/components/shared/app-shell';

export const metadata: Metadata = {
  title: 'CROUS & Go | Click & Collect Resto-U',
  description: 'Précommandez vos repas universitaires sans file d\'attente. Choisissez votre créneau, payez via Wallet et retirez au QR Code.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className="h-full">
      <body className="h-full flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
