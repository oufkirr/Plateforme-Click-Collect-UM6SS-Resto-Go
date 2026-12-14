'use client';

import React from 'react';
import { Meal } from '@/types';
import { formatPrice } from '@/lib/utils';
import { useCartStore } from '@/lib/store/use-cart-store';
import { Plus, Minus, Check, AlertCircle } from 'lucide-react';

interface MealCardProps {
  meal: Meal;
}

export function MealCard({ meal }: MealCardProps) {
  const { items, addItem, updateQuantity } = useCartStore();
  const cartItem = items.find((i) => i.meal.id === meal.id);
  const currentQty = cartItem?.quantity || 0;

  const isOutOfStock = !meal.is_available || meal.stock_count <= 0;
  const isLowStock = meal.stock_count > 0 && meal.stock_count <= 5;

  return (
    <div className={`group flex flex-col bg-white dark:bg-slate-900 rounded-2xl border transition-all duration-200 overflow-hidden shadow-sm hover:shadow-md ${
      isOutOfStock ? 'opacity-70 bg-slate-50 dark:bg-slate-950/40' : 'hover:border-blue-400'
    }`}>
      {/* Thumbnail */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        <img
          src={meal.image_url}
          alt={meal.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />

        {/* Category Pill */}
        <div className="absolute top-3 left-3">
          <span className="px-2.5 py-1 text-[11px] font-bold rounded-lg uppercase tracking-wider backdrop-blur-md bg-black/60 text-white shadow">
            {meal.category}
          </span>
        </div>

        {/* Stock Badge */}
        <div className="absolute top-3 right-3">
          {isOutOfStock ? (
            <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-rose-600 text-white shadow flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              Épuisé
            </span>
          ) : isLowStock ? (
            <span className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-amber-500 text-white shadow">
              Plus que {meal.stock_count} !
            </span>
          ) : (
            <span className="px-2.5 py-1 text-xs font-medium rounded-lg bg-emerald-500 text-white shadow">
              {meal.stock_count} dispo
            </span>
          )}
        </div>
      </div>

      {/* Info Content */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <h3 className="font-bold text-base text-slate-900 dark:text-white leading-snug line-clamp-1 group-hover:text-blue-600 transition-colors">
            {meal.name}
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
            {meal.description}
          </p>
        </div>

        {/* Bottom: Price and Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Tarif CROUS</span>
            <span className="text-lg font-black text-slate-900 dark:text-white">
              {formatPrice(meal.price)}
            </span>
          </div>

          <div>
            {isOutOfStock ? (
              <button
                disabled
                className="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-400 text-xs font-bold cursor-not-allowed"
              >
                Indisponible
              </button>
            ) : currentQty > 0 ? (
              <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-950/60 p-1 rounded-xl border border-blue-200 dark:border-blue-800">
                <button
                  type="button"
                  onClick={() => updateQuantity(meal.id, currentQty - 1)}
                  className="w-7 h-7 rounded-lg bg-white dark:bg-slate-900 text-blue-600 flex items-center justify-center font-bold shadow-sm hover:bg-blue-100 transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-black text-blue-900 dark:text-blue-200 w-4 text-center">
                  {currentQty}
                </span>
                <button
                  type="button"
                  onClick={() => updateQuantity(meal.id, currentQty + 1)}
                  disabled={currentQty >= meal.stock_count}
                  className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold shadow-sm hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => addItem(meal)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 active:scale-95 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                Ajouter
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
