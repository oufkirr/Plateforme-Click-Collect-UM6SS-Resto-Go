'use client';

import React from 'react';
import { Order, OrderStatus } from '@/types';
import { StatusBadge } from '@/components/shared/status-badge';
import { formatPrice, formatTimeSlot } from '@/lib/utils';
import { CheckCircle, Clock, PackageCheck, User, AlertCircle } from 'lucide-react';

interface KDSOrderCardProps {
  order: Order;
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
}

export function KDSOrderCard({ order, onUpdateStatus }: KDSOrderCardProps) {
  const slotDisplay = order.time_slot
    ? formatTimeSlot(order.time_slot.start_time, order.time_slot.end_time)
    : 'Créneau standard';

  const orderTime = new Date(order.created_at).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className={`flex flex-col bg-white dark:bg-slate-900 border-2 rounded-2xl p-4 shadow-sm transition-all duration-200 ${
      order.status === 'pending'
        ? 'border-amber-300 dark:border-amber-700/60 shadow-amber-500/5'
        : order.status === 'ready'
        ? 'border-emerald-400 dark:border-emerald-600/80 shadow-emerald-500/10'
        : 'border-slate-200 opacity-75'
    }`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-base font-black text-slate-900 dark:text-white">
              #{order.id.slice(-6).toUpperCase()}
            </span>
            <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {slotDisplay}
            </span>
          </div>
          <div className="flex items-center gap-1 text-xs text-slate-400 mt-1">
            <User className="w-3 h-3" />
            <span>{order.user_email || 'Étudiant'}</span>
            <span>• {orderTime}</span>
          </div>
        </div>

        <StatusBadge status={order.status} />
      </div>

      {/* Meals preparation list */}
      <div className="py-3 flex-1 space-y-2">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          Plats à préparer ({order.items.reduce((s, i) => s + i.quantity, 0)})
        </span>
        <div className="space-y-1.5">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-blue-600 text-white font-black text-xs flex items-center justify-center">
                  x{item.quantity}
                </span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  {item.meal?.name || `Plat #${item.meal_id}`}
                </span>
              </div>
              <span className="text-[11px] text-slate-400 font-medium">
                {formatPrice(item.unit_price * item.quantity)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-slate-900 dark:text-white">
          Total: {formatPrice(order.total_price)}
        </span>

        <div className="flex gap-2">
          {order.status === 'pending' && (
            <button
              onClick={() => onUpdateStatus(order.id, 'ready')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-500/20 active:scale-95 transition-all"
            >
              <PackageCheck className="w-3.5 h-3.5" />
              Prêt pour Retrait
            </button>
          )}

          {order.status === 'ready' && (
            <button
              onClick={() => onUpdateStatus(order.id, 'completed')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 active:scale-95 transition-all"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              Commande Récupérée
            </button>
          )}

          {order.status === 'completed' && (
            <span className="text-xs text-blue-600 font-semibold flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5" />
              Terminée
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
