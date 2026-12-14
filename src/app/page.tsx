'use client';

import React, { useState } from 'react';
import NextLink from 'next/link';
import { useAppStore } from '@/lib/store/use-app-store';
import { MealCard } from '@/components/student/meal-card';
import { formatPrice } from '@/lib/utils';
import {
  UtensilsCrossed,
  Sparkles,
  Wallet,
  Clock,
  Layers,
  QrCode,
  ShieldAlert,
  ArrowRight,
  Flame,
} from 'lucide-react';

export default function HomePage() {
  const { user, meals } = useAppStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredMeals = meals.filter((meal) => {
    const matchesCategory =
      selectedCategory === 'all' || meal.category === selectedCategory;
    const matchesSearch =
      meal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      meal.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-8">
      {/* Admin Notice Banner if logged in as Admin */}
      {user.role === 'admin' && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-amber-900 dark:text-amber-200 text-sm">
            <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0" />
            <span>
              <strong>Mode Cuisine Activé :</strong> Vous visualisez la vue étudiant. Basculez sur vos outils professionnels :
            </span>
          </div>
          <div className="flex items-center gap-2">
            <NextLink
              href="/admin/kds"
              className="px-3 py-1.5 rounded-xl bg-amber-600 text-white font-bold text-xs hover:bg-amber-700 flex items-center gap-1 shadow-sm"
            >
              <Layers className="w-3.5 h-3.5" />
              Kitchen Display (KDS)
            </NextLink>
            <NextLink
              href="/admin/scan"
              className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs hover:opacity-90 flex items-center gap-1"
            >
              <QrCode className="w-3.5 h-3.5" />
              Scanner QR
            </NextLink>
          </div>
        </div>
      )}

      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-900 text-white p-6 sm:p-10 shadow-xl shadow-blue-500/10">
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-blue-100 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Restaurant Universitaire Central • Service du Midi
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            Commandez. Choisissez votre créneau. <span className="text-amber-300">Zéro attente.</span>
          </h1>

          <p className="text-sm sm:text-base text-blue-100/90 leading-relaxed">
            Évitez les 30 minutes de queue. Précommandez votre repas chaud, débitez votre Wallet CROUS et scannez votre QR Code au guichet dédié.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-semibold">
            <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl backdrop-blur-sm">
              <Clock className="w-4 h-4 text-amber-300" />
              Créneaux de retrait : 11h30 - 14h00
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl backdrop-blur-sm">
              <Wallet className="w-4 h-4 text-emerald-300" />
              Votre Solde : {formatPrice(user.wallet_balance)}
            </div>
          </div>
        </div>

        {/* Decorative background shape */}
        <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none" />
      </section>

      {/* Categories & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Category tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
          {[
            { id: 'all', label: 'Tous les Plats' },
            { id: 'plat', label: 'Plats Chauds' },
            { id: 'entree', label: 'Entrées' },
            { id: 'dessert', label: 'Desserts' },
            { id: 'boisson', label: 'Boissons' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                selectedCategory === cat.id
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25'
                  : 'bg-white dark:bg-slate-900 border text-slate-600 dark:text-slate-300 hover:bg-slate-50'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="w-full sm:w-72">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par nom..."
            className="w-full px-4 py-2 rounded-xl border bg-white dark:bg-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
          />
        </div>
      </div>

      {/* Meals Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-500" />
            Menu du Jour
          </h2>
          <span className="text-xs text-slate-500">
            {filteredMeals.length} résultat{filteredMeals.length > 1 ? 's' : ''}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredMeals.map((meal) => (
            <MealCard key={meal.id} meal={meal} />
          ))}
        </div>
      </div>
    </div>
  );
}
