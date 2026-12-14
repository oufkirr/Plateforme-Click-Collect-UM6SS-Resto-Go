'use client';

import React from 'react';
import NextLink from 'next/link';
import { QRScanner } from '@/components/admin/qr-scanner';
import { Layers, ArrowLeft, ShieldCheck } from 'lucide-react';

export default function AdminScanPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <NextLink
          href="/admin/kds"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour au Kitchen Display (KDS)
        </NextLink>

        <div className="flex items-center gap-1 text-xs text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-full border border-emerald-200">
          <ShieldCheck className="w-4 h-4" />
          Poste Guichet Retrait Rapide
        </div>
      </div>

      <div className="text-center space-y-1">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
          Comptoir de Retrait : Scanner Étudiant
        </h1>
        <p className="text-xs text-slate-500">
          Scannez le QR Code sur le smartphone de l'étudiant pour marquer la commande comme remise en main propre.
        </p>
      </div>

      <QRScanner />
    </div>
  );
}
