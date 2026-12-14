'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import confetti from 'canvas-confetti';
import { useAppStore } from '@/lib/store/use-app-store';
import { Order } from '@/types';
import { formatPrice } from '@/lib/utils';
import {
  Camera,
  CheckCircle2,
  AlertCircle,
  ScanLine,
  Search,
  Sparkles,
} from 'lucide-react';

export function QRScanner() {
  const { validateQRScan, orders } = useAppStore();
  const [scannedResult, setScannedResult] = useState<{
    success: boolean;
    order?: Order;
    message: string;
  } | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  const startScanner = () => {
    setCameraActive(true);
    setScannedResult(null);

    // Initialiser Html5QrcodeScanner après rendu du container
    setTimeout(() => {
      try {
        const scanner = new Html5QrcodeScanner(
          'qr-reader-container',
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            rememberLastUsedCamera: true,
          },
          false
        );

        scanner.render(
          (decodedText) => {
            handleScanSuccess(decodedText);
            scanner.clear();
            setCameraActive(false);
          },
          (errorMessage) => {
            // Lecture en cours, pas besoin d'afficher les frames intermédiaires
          }
        );

        scannerRef.current = scanner;
      } catch (err) {
        console.error('Erreur caméra:', err);
      }
    }, 100);
  };

  const stopScanner = () => {
    if (scannerRef.current) {
      scannerRef.current.clear().catch((e) => console.log(e));
      scannerRef.current = null;
    }
    setCameraActive(false);
  };

  const handleScanSuccess = (qrHash: string) => {
    const res = validateQRScan(qrHash);
    if (res.success && res.order) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
      setScannedResult({
        success: true,
        order: res.order,
        message: 'Commande validée et remise à l\'étudiant !',
      });
    } else {
      setScannedResult({
        success: false,
        order: res.order,
        message: res.error || 'QR Code non reconnu ou commande déjà récupérée.',
      });
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    handleScanSuccess(manualCode.trim());
    setManualCode('');
  };

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch((e) => console.log(e));
      }
    };
  }, []);

  // Commandes récentes prêtes pour tester rapidement
  const readyOrders = orders.filter((o) => o.status === 'ready' || o.status === 'pending');

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Box Scanner Caméra */}
      <div className="bg-white dark:bg-slate-900 border rounded-3xl p-6 shadow-sm text-center">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-600">
              <ScanLine className="w-5 h-5" />
            </div>
            <div className="text-left">
              <h3 className="font-bold text-slate-900 dark:text-white">Validation Retrait QR Code</h3>
              <p className="text-xs text-slate-400">Passez le QR Code de l'étudiant sous la caméra</p>
            </div>
          </div>

          {!cameraActive ? (
            <button
              onClick={startScanner}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition-all"
            >
              <Camera className="w-4 h-4" />
              Activer la Caméra
            </button>
          ) : (
            <button
              onClick={stopScanner}
              className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-300 transition-all"
            >
              Arrêter la Caméra
            </button>
          )}
        </div>

        {/* Camera container */}
        {cameraActive && (
          <div className="my-4 overflow-hidden rounded-2xl border-2 border-dashed border-blue-400 p-2 bg-slate-50 dark:bg-slate-950">
            <div id="qr-reader-container" className="w-full max-w-sm mx-auto" />
          </div>
        )}

        {/* Input manuel de secours */}
        <form onSubmit={handleManualSubmit} className="mt-4 pt-4 border-t flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="Ou saisir/coller le code du QR Code..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold text-xs flex items-center gap-1.5 hover:opacity-90 transition-opacity"
          >
            <Search className="w-3.5 h-3.5" />
            Vérifier
          </button>
        </form>
      </div>

      {/* Résultat du Scan */}
      {scannedResult && (
        <div
          className={`p-6 rounded-3xl border-2 shadow-lg transition-all animate-in fade-in zoom-in-95 ${
            scannedResult.success
              ? 'bg-emerald-50 border-emerald-400 dark:bg-emerald-950/40 dark:border-emerald-700'
              : 'bg-rose-50 border-rose-400 dark:bg-rose-950/40 dark:border-rose-700'
          }`}
        >
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                scannedResult.success
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                  : 'bg-rose-500 text-white'
              }`}
            >
              {scannedResult.success ? (
                <CheckCircle2 className="w-7 h-7" />
              ) : (
                <AlertCircle className="w-7 h-7" />
              )}
            </div>

            <div className="flex-1">
              <h4
                className={`text-lg font-black ${
                  scannedResult.success ? 'text-emerald-950 dark:text-emerald-100' : 'text-rose-950 dark:text-rose-100'
                }`}
              >
                {scannedResult.success ? 'Retrait Validé !' : 'Erreur de scan'}
              </h4>
              <p
                className={`text-sm mt-0.5 ${
                  scannedResult.success ? 'text-emerald-800 dark:text-emerald-200' : 'text-rose-800 dark:text-rose-200'
                }`}
              >
                {scannedResult.message}
              </p>

              {scannedResult.order && (
                <div className="mt-4 pt-3 border-t border-emerald-200/80 dark:border-emerald-800/80 space-y-1 text-xs text-emerald-900 dark:text-emerald-100">
                  <p>
                    <strong>Commande :</strong> #{scannedResult.order.id.slice(-6).toUpperCase()}
                  </p>
                  <p>
                    <strong>Étudiant :</strong> {scannedResult.order.user_email}
                  </p>
                  <p>
                    <strong>Total :</strong> {formatPrice(scannedResult.order.total_price)}
                  </p>
                  <p>
                    <strong>Contenu :</strong>{' '}
                    {scannedResult.order.items
                      .map((i) => `${i.quantity}x ${i.meal?.name || i.meal_id}`)
                      .join(', ')}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Raccourcis de test en un clic */}
      {readyOrders.length > 0 && (
        <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border text-xs">
          <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Tester le scan instantanément (sans caméra requise) :
          </div>
          <div className="flex flex-wrap gap-2">
            {readyOrders.map((ord) => (
              <button
                key={ord.id}
                type="button"
                onClick={() => handleScanSuccess(ord.qr_code_hash)}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border hover:border-blue-500 hover:text-blue-600 font-semibold shadow-sm transition-all"
              >
                #{ord.id.slice(-6).toUpperCase()} ({ord.status})
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
