'use client';

import React, { useState } from 'react';
import NextLink from 'next/link';
import { useAppStore } from '@/lib/store/use-app-store';
import { KDSOrderCard } from '@/components/admin/kds-order-card';
import { formatTimeSlot } from '@/lib/utils';
import {
  Layers,
  Clock,
  QrCode,
  UtensilsCrossed,
  Filter,
  RefreshCw,
  Bell,
} from 'lucide-react';

export default function KDSPage() {
  const { orders, timeSlots, updateOrderStatus } = useAppStore();
  const [selectedSlot, setSelectedSlot] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'ready'>('all');

  const pendingCount = orders.filter((o) => o.status === 'pending').length;
  const readyCount = orders.filter((o) => o.status === 'ready').length;
  const completedCount = orders.filter((o) => o.status === 'completed').length;

  const filteredOrders = orders
    .filter((o) => {
      const matchSlot = selectedSlot === 'all' || o.time_slot_id === selectedSlot;
      const matchStatus = statusFilter === 'all' || o.status === statusFilter;
      return matchSlot && matchStatus;
    })
    .sort((a, b) => {
      // Prioritize pending then ready then completed
      const priority = { pending: 1, ready: 2, completed: 3, cancelled: 4 };
      return priority[a.status] - priority[b.status];
    });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-7 h-7 text-blue-600" />
              Kitchen Display System (KDS)
            </h1>
            <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 animate-pulse">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Direct Cuisine
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Gestion du flux de production des plateaux repas triés par créneau de retrait.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <NextLink
            href="/admin/scan"
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold text-xs shadow-md hover:opacity-95 transition-opacity"
          >
            <QrCode className="w-4 h-4" />
            Ouvrir Scanner Caméra
          </NextLink>
        </div>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-4 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-amber-800 dark:text-amber-300">À préparer</span>
            <div className="text-2xl font-black text-amber-900 dark:text-amber-100">{pendingCount}</div>
          </div>
          <Clock className="w-8 h-8 text-amber-500 opacity-70" />
        </div>

        <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-4 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">Prêts au comptoir</span>
            <div className="text-2xl font-black text-emerald-900 dark:text-emerald-100">{readyCount}</div>
          </div>
          <Bell className="w-8 h-8 text-emerald-500 opacity-70" />
        </div>

        <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 p-4 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-blue-800 dark:text-blue-300">Récupérés aujourd'hui</span>
            <div className="text-2xl font-black text-blue-900 dark:text-blue-100">{completedCount}</div>
          </div>
          <UtensilsCrossed className="w-8 h-8 text-blue-500 opacity-70" />
        </div>
      </div>

      {/* Filter by Time Slot Bar */}
      <div className="flex flex-wrap items-center gap-2 bg-white dark:bg-slate-900 p-3 rounded-2xl border">
        <span className="text-xs font-bold text-slate-500 px-2 flex items-center gap-1">
          <Filter className="w-3.5 h-3.5" />
          Créneaux :
        </span>

        <button
          onClick={() => setSelectedSlot('all')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
            selectedSlot === 'all'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 hover:bg-slate-200'
          }`}
        >
          Tous les créneaux
        </button>

        {timeSlots.map((slot) => (
          <button
            key={slot.id}
            onClick={() => setSelectedSlot(slot.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              selectedSlot === slot.id
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {formatTimeSlot(slot.start_time, slot.end_time)} ({slot.current_bookings}/{slot.max_capacity})
          </button>
        ))}
      </div>

      {/* Orders Grid */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border rounded-3xl p-12 text-center max-w-md mx-auto space-y-3">
          <UtensilsCrossed className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-800 dark:text-slate-200">
            Aucune commande pour ce filtre
          </h3>
          <p className="text-xs text-slate-400">
            Toutes les commandes de ce créneau sont préparées ou en attente d'arrivée.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredOrders.map((order) => (
            <KDSOrderCard
              key={order.id}
              order={order}
              onUpdateStatus={updateOrderStatus}
            />
          ))}
        </div>
      )}
    </div>
  );
}
