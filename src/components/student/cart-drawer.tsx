'use client';

import React from 'react';
import NextLink from 'next/link';
import { useCartStore } from '@/lib/store/use-cart-store';
import { formatPrice } from '@/lib/utils';
import { X, Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, updateQuantity, removeItem, clearCart, getTotalPrice, getTotalCount } =
    useCartStore();

  if (!isOpen) return null;

  const totalPrice = getTotalPrice();
  const totalCount = getTotalCount();

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white dark:bg-slate-900 shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-5 border-b flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Mon Panier ({totalCount})
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
                <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3">
                  <ShoppingBag className="w-8 h-8 text-slate-400" />
                </div>
                <p className="font-semibold text-slate-700 dark:text-slate-300">Votre panier est vide</p>
                <p className="text-xs text-slate-400 mt-1">
                  Parcourez le menu du jour et ajoutez des plats pour commander en Click & Collect.
                </p>
              </div>
            ) : (
              items.map(({ meal, quantity }) => (
                <div
                  key={meal.id}
                  className="flex gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40"
                >
                  <img
                    src={meal.image_url}
                    alt={meal.name}
                    className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                  />
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-xs text-slate-900 dark:text-white truncate">
                        {meal.name}
                      </h4>
                      <button
                        onClick={() => removeItem(meal.id)}
                        className="text-slate-400 hover:text-rose-500 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs font-black text-slate-900 dark:text-white">
                        {formatPrice(meal.price * quantity)}
                      </span>

                      <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 p-0.5 rounded-lg border">
                        <button
                          onClick={() => updateQuantity(meal.id, quantity - 1)}
                          className="w-6 h-6 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold w-4 text-center">
                          {quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(meal.id, quantity + 1)}
                          disabled={quantity >= meal.stock_count}
                          className="w-6 h-6 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded disabled:opacity-40"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer with Checkout CTA */}
          {items.length > 0 && (
            <div className="p-5 border-t bg-slate-50 dark:bg-slate-900 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Sous-total</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {formatPrice(totalPrice)}
                </span>
              </div>
              <div className="flex items-center justify-between text-base">
                <span className="font-bold text-slate-900 dark:text-white">Total à payer</span>
                <span className="text-xl font-black text-blue-600">
                  {formatPrice(totalPrice)}
                </span>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={clearCart}
                  className="px-3 py-3 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-500 text-xs font-semibold"
                  title="Vider le panier"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <NextLink
                  href="/checkout"
                  onClick={onClose}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/25 transition-all text-sm"
                >
                  Choisir mon créneau de retrait
                  <ArrowRight className="w-4 h-4" />
                </NextLink>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
