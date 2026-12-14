'use client';

import React, { useState } from 'react';
import NextLink from 'next/link';
import { useAppStore } from '@/lib/store/use-app-store';
import { StatusBadge } from '@/components/shared/status-badge';
import { formatPrice, formatTimeSlot } from '@/lib/utils';
import { Clock, QrCode, ArrowRight, UtensilsCrossed, Calendar } from 'lucide-react';

export default function OrdersListPage() {
  const { orders, user } = useAppStore();
  const [filter, setFilter] = useState<string>('all');

  // Filter orders for student
  const studentOrders = orders.filter((o) => o.user_id === user.id || user.role === 'admin');

  const filteredOrders = studentOrders.filter((o) => {
    if (filter === 'all') return true;
    return o.status === filter;
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Mes Commandes & QR Codes
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Retrouvez tous vos tickets de retrait et l'état de préparation en direct.
          </p>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
          {['all', 'pending', 'ready', 'completed'].map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-lg capitalize transition-all ${
                filter === st
                  ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm font-bold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {st === 'all' ? 'Toutes' : st === 'pending' ? 'En cours' : st === 'ready' ? 'Prêtes' : 'Historique'}
            </button>
          ))}
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border rounded-3xl p-12 text-center max-w-md mx-auto space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
            <UtensilsCrossed className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-lg">
            Aucune commande trouvée
          </h3>
          <p className="text-xs text-slate-500">
            Vous n'avez pas encore passé de commande aujourd'hui.
          </p>
          <NextLink
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700"
          >
            Découvrir le Menu
          </NextLink>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => {
            const slotText = order.time_slot
              ? formatTimeSlot(order.time_slot.start_time, order.time_slot.end_time)
              : 'Créneau midi';

            return (
              <div
                key={order.id}
                className="bg-white dark:bg-slate-900 border rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-black text-slate-900 dark:text-white text-base">
                      Commande #{order.id.slice(-6).toUpperCase()}
                    </span>
                    <StatusBadge status={order.status} />
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1 text-blue-600 font-semibold bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1 rounded-lg">
                      <Clock className="w-3.5 h-3.5" />
                      Créneau : {slotText}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(order.created_at).toLocaleTimeString('fr-FR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      Total : {formatPrice(order.total_price)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {order.items
                      .map((i) => `${i.quantity}x ${i.meal?.name || i.meal_id}`)
                      .join(' • ')}
                  </p>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2">
                  <NextLink
                    href={`/orders/${order.id}`}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition-all"
                  >
                    <QrCode className="w-4 h-4" />
                    Afficher QR Code
                    <ArrowRight className="w-3.5 h-3.5" />
                  </NextLink>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
