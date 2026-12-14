'use client';

import React from 'react';
import NextLink from 'next/link';
import { useParams } from 'next/navigation';
import { useAppStore } from '@/lib/store/use-app-store';
import { OrderQRCode } from '@/components/student/order-qr-code';
import { StatusBadge } from '@/components/shared/status-badge';
import { formatPrice, formatTimeSlot } from '@/lib/utils';
import { ArrowLeft, Clock, ShoppingBag, AlertCircle, ChefHat } from 'lucide-react';

export default function OrderDetailPage() {
  const params = useParams();
  const orderId = params?.id as string;
  const { orders, updateOrderStatus } = useAppStore();

  const order = orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <div className="max-w-md mx-auto text-center py-16 space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Commande introuvable
        </h2>
        <p className="text-xs text-slate-500">
          Le numéro de commande #{orderId} n'existe pas ou a expiré.
        </p>
        <NextLink
          href="/orders"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          Toutes mes commandes
        </NextLink>
      </div>
    );
  }

  const slotText = order.time_slot
    ? formatTimeSlot(order.time_slot.start_time, order.time_slot.end_time)
    : undefined;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Top back */}
      <div className="flex items-center justify-between">
        <NextLink
          href="/orders"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour à la liste des commandes
        </NextLink>

        {/* Quick simulator buttons for testing */}
        <div className="hidden sm:flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-[11px] font-semibold">
          <span className="text-slate-400 px-2 flex items-center gap-1">
            <ChefHat className="w-3 h-3" />
            Simuler Cuisine :
          </span>
          <button
            onClick={() => updateOrderStatus(order.id, 'ready')}
            className="px-2 py-1 rounded bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
          >
            Passer à Prêt
          </button>
          <button
            onClick={() => updateOrderStatus(order.id, 'completed')}
            className="px-2 py-1 rounded bg-blue-100 text-blue-800 hover:bg-blue-200"
          >
            Passer à Récupéré
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* QR Code Pass */}
        <div>
          <OrderQRCode
            hash={order.qr_code_hash}
            orderId={order.id}
            slotTime={slotText}
          />
        </div>

        {/* Details & Status Card */}
        <div className="bg-white dark:bg-slate-900 border rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b">
            <div>
              <span className="text-xs text-slate-400 font-semibold uppercase">Statut en direct</span>
              <div className="mt-1">
                <StatusBadge status={order.status} className="text-sm py-1.5 px-3.5" />
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-400 font-semibold uppercase">Total payé</span>
              <div className="text-xl font-black text-slate-900 dark:text-white">
                {formatPrice(order.total_price)}
              </div>
            </div>
          </div>

          {/* Time slot note */}
          <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 flex items-center gap-3">
            <Clock className="w-6 h-6 text-blue-600 flex-shrink-0" />
            <div className="text-xs">
              <strong className="block text-blue-900 dark:text-blue-200">
                Créneau réservé : {slotText}
              </strong>
              <span className="text-blue-700 dark:text-blue-300">
                Merci de vous présenter au guichet 5 minutes avant le créneau.
              </span>
            </div>
          </div>

          {/* Meals detail */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <ShoppingBag className="w-3.5 h-3.5" />
              Détail du plateau repas
            </h4>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {order.items.map((item) => (
                <div key={item.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-blue-600">x{item.quantity}</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {item.meal?.name || item.meal_id}
                    </span>
                  </div>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {formatPrice(item.unit_price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
