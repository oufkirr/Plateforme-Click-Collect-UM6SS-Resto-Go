'use client';

import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, Check, Info } from 'lucide-react';

interface OrderQRCodeProps {
  hash: string;
  orderId: string;
  slotTime?: string;
}

export function OrderQRCode({ hash, orderId, slotTime }: OrderQRCodeProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col items-center bg-white dark:bg-slate-900 border rounded-3xl p-6 shadow-xl max-w-sm mx-auto text-center">
      <div className="mb-3">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Pass Retrait Click & Collect
        </span>
        <h3 className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
          Commande #{orderId.slice(-6).toUpperCase()}
        </h3>
        {slotTime && (
          <span className="inline-block mt-1 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
            Créneau : {slotTime}
          </span>
        )}
      </div>

      {/* SVG QR Code */}
      <div className="p-4 bg-white rounded-2xl border-4 border-blue-100 shadow-inner my-2">
        <QRCodeSVG
          value={hash}
          size={210}
          level="H"
          includeMargin={false}
        />
      </div>

      {/* Hash display & Copy */}
      <div className="mt-4 w-full flex items-center justify-between bg-slate-50 dark:bg-slate-800/80 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
        <code className="text-xs font-mono text-slate-600 dark:text-slate-300 truncate max-w-[220px]">
          {hash}
        </code>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 p-1 rounded hover:bg-blue-50 dark:hover:bg-slate-700 transition-colors"
          title="Copier le code"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copié' : 'Copier'}</span>
        </button>
      </div>

      {/* Instruction Tip */}
      <div className="mt-4 flex items-start gap-2 text-left bg-blue-50/60 dark:bg-blue-950/30 p-3 rounded-xl border border-blue-200/60 text-xs text-blue-900 dark:text-blue-200">
        <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
        <p>
          Présentez ce QR Code au guichet <strong>Click & Collect</strong> du restaurant universitaire à l'heure de votre créneau.
        </p>
      </div>
    </div>
  );
}
