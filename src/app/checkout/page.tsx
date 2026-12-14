'use client';

import React, { useState } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import confetti from 'canvas-confetti';
import { useCartStore } from '@/lib/store/use-cart-store';
import { useAppStore } from '@/lib/store/use-app-store';
import { TimeSlotPicker } from '@/components/student/time-slot-picker';
import { formatPrice } from '@/lib/utils';
import {
  ShoppingBag,
  Clock,
  Wallet,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Lock,
  PlusCircle,
} from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getTotalPrice, selectedSlotId, setSelectedSlotId, clearCart } =
    useCartStore();
  const { user, timeSlots, createOrder, rechargeWallet } = useAppStore();

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalPrice = getTotalPrice();
  const isWalletSufficient = user.wallet_balance >= totalPrice;
  const remainingBalance = user.wallet_balance - totalPrice;

  if (items.length === 0) {
    return (
      <div className="max-w-md mx-auto text-center py-16 space-y-4">
        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Votre panier est vide
        </h2>
        <p className="text-sm text-slate-500">
          Vous devez ajouter des articles avant de passer à la caisse.
        </p>
        <NextLink
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white font-bold text-xs rounded-xl shadow-md hover:bg-blue-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Retourner au Menu
        </NextLink>
      </div>
    );
  }

  const handleConfirmOrder = () => {
    setErrorMessage(null);

    if (!selectedSlotId) {
      setErrorMessage('Veuillez sélectionner un créneau horaire de retrait.');
      return;
    }

    if (!isWalletSufficient) {
      setErrorMessage(
        'Votre solde Wallet est insuffisant pour finaliser cette commande.'
      );
      return;
    }

    setIsSubmitting(true);

    const res = createOrder({
      timeSlotId: selectedSlotId,
      items: items.map((i) => ({ meal: i.meal, quantity: i.quantity })),
    });

    if (res.success && res.orderId) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
      clearCart();
      router.push(`/orders/${res.orderId}`);
    } else {
      setErrorMessage(res.error || 'Erreur lors de la validation.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Back button */}
      <div>
        <NextLink
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour au Menu
        </NextLink>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
          Finalisation de votre Commande
        </h1>
      </div>

      {/* Error alert */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Step 1: Time Slot Selection */}
      <section className="bg-white dark:bg-slate-900 border rounded-3xl p-6 shadow-sm space-y-4">
        <TimeSlotPicker
          slots={timeSlots}
          selectedSlotId={selectedSlotId}
          onSelectSlot={(id) => {
            setSelectedSlotId(id);
            setErrorMessage(null);
          }}
        />
      </section>

      {/* Step 2: Order summary */}
      <section className="bg-white dark:bg-slate-900 border rounded-3xl p-6 shadow-sm space-y-4">
        <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
          <ShoppingBag className="w-4 h-4 text-blue-600" />
          Récapitulatif de votre plateau repas
        </h3>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {items.map(({ meal, quantity }) => (
            <div
              key={meal.id}
              className="py-3 flex items-center justify-between text-sm"
            >
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-lg bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center">
                  {quantity}x
                </span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {meal.name}
                </span>
              </div>
              <span className="font-black text-slate-900 dark:text-white">
                {formatPrice(meal.price * quantity)}
              </span>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t flex items-center justify-between text-base">
          <span className="font-bold text-slate-900 dark:text-white">
            Total TTC à régler
          </span>
          <span className="text-2xl font-black text-blue-600">
            {formatPrice(totalPrice)}
          </span>
        </div>
      </section>

      {/* Step 3: Wallet payment confirmation */}
      <section className="bg-white dark:bg-slate-900 border rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <Wallet className="w-4 h-4 text-emerald-600" />
            Mode de Paiement : Portefeuille Étudiant (Wallet)
          </h3>
          <span className="text-xs text-slate-400">Paiement sécurisé CROUS</span>
        </div>

        <div
          className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
            isWalletSufficient
              ? 'bg-emerald-50/70 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800'
              : 'bg-rose-50/70 border-rose-200 dark:bg-rose-950/30 dark:border-rose-800'
          }`}
        >
          <div>
            <div className="flex items-center gap-2 text-sm font-bold">
              {isWalletSufficient ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-900 dark:text-emerald-200">
                    Solde disponible : {formatPrice(user.wallet_balance)}
                  </span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4 text-rose-600" />
                  <span className="text-rose-900 dark:text-rose-200">
                    Solde insuffisant : {formatPrice(user.wallet_balance)}
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {isWalletSufficient
                ? `Il vous restera ${formatPrice(remainingBalance)} après cette commande.`
                : `Il vous manque ${formatPrice(Math.abs(remainingBalance))} pour valider ce repas.`}
            </p>
          </div>

          {!isWalletSufficient && (
            <button
              type="button"
              onClick={() => rechargeWallet(10)}
              className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all whitespace-nowrap"
            >
              <PlusCircle className="w-4 h-4" />
              Recharger +10 €
            </button>
          )}
        </div>

        {/* Big CTA */}
        <button
          type="button"
          disabled={!selectedSlotId || !isWalletSufficient || isSubmitting}
          onClick={handleConfirmOrder}
          className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:cursor-not-allowed text-white font-black text-base shadow-xl shadow-blue-500/25 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
        >
          <Lock className="w-5 h-5" />
          {isSubmitting
            ? 'Paiement et Réservation en cours...'
            : `Payer ${formatPrice(totalPrice)} et Obtenir mon QR Code`}
        </button>
      </section>
    </div>
  );
}
