import React from 'react';
import { OrderStatus } from '@/types';
import { Clock, CheckCircle2, PackageCheck, XCircle } from 'lucide-react';

interface StatusBadgeProps {
  status: OrderStatus;
  className?: string;
}

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  switch (status) {
    case 'pending':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 ${className}`}
        >
          <Clock className="w-3.5 h-3.5 animate-spin" />
          En attente / Cuisine
        </span>
      );
    case 'ready':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-900 border border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 animate-pulse ${className}`}
        >
          <PackageCheck className="w-3.5 h-3.5" />
          Prêt au comptoir !
        </span>
      );
    case 'completed':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-900 border border-blue-300 dark:bg-blue-950/60 dark:text-blue-300 ${className}`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          Récupéré
        </span>
      );
    case 'cancelled':
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-900 border border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 ${className}`}
        >
          <XCircle className="w-3.5 h-3.5" />
          Annulé
        </span>
      );
  }
}
