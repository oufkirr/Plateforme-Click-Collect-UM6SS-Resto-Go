'use client';

import React from 'react';
import { TimeSlot } from '@/types';
import { formatTimeSlot } from '@/lib/utils';
import { Clock, Users, CheckCircle2, AlertOctagon } from 'lucide-react';

interface TimeSlotPickerProps {
  slots: TimeSlot[];
  selectedSlotId: string | null;
  onSelectSlot: (slotId: string) => void;
}

export function TimeSlotPicker({
  slots,
  selectedSlotId,
  onSelectSlot,
}: TimeSlotPickerProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Clock className="w-4 h-4 text-blue-600" />
          Sélectionnez votre créneau de retrait
        </label>
        <span className="text-xs text-slate-400">Pour réguler l'affluence</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {slots.map((slot) => {
          const isFull = slot.current_bookings >= slot.max_capacity;
          const isSelected = selectedSlotId === slot.id;
          const percentFull = Math.min(
            100,
            Math.round((slot.current_bookings / slot.max_capacity) * 100)
          );

          return (
            <button
              key={slot.id}
              type="button"
              disabled={isFull}
              onClick={() => onSelectSlot(slot.id)}
              className={`relative text-left p-3.5 rounded-2xl border transition-all duration-200 flex flex-col justify-between gap-3 ${
                isSelected
                  ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 ring-2 ring-blue-500/30 shadow-md'
                  : isFull
                  ? 'border-slate-200 bg-slate-100/60 dark:bg-slate-900/40 opacity-60 cursor-not-allowed'
                  : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 bg-white dark:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-sm font-black text-slate-900 dark:text-white">
                  {formatTimeSlot(slot.start_time, slot.end_time)}
                </span>
                {isSelected ? (
                  <CheckCircle2 className="w-4 h-4 text-blue-600" />
                ) : isFull ? (
                  <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                    Complet
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold text-emerald-600">
                    Disponible
                  </span>
                )}
              </div>

              {/* Capacity Progress Bar */}
              <div className="w-full space-y-1">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    Affluence
                  </span>
                  <span className="font-medium">
                    {slot.current_bookings} / {slot.max_capacity}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      percentFull > 85
                        ? 'bg-rose-500'
                        : percentFull > 60
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${percentFull}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
