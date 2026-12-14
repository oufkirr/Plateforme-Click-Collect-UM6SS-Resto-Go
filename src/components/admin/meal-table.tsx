'use client';

import React, { useState } from 'react';
import { Meal } from '@/types';
import { formatPrice } from '@/lib/utils';
import {
  Edit2,
  Trash2,
  Plus,
  Minus,
  Check,
  X,
  Search,
  PlusCircle,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';

interface MealTableProps {
  meals: Meal[];
  onToggleAvailability: (mealId: string) => void;
  onUpdateStock: (mealId: string, delta: number) => void;
  onEdit: (meal: Meal) => void;
  onDelete: (mealId: string) => void;
  onAddNew: () => void;
}

export function MealTable({
  meals,
  onToggleAvailability,
  onUpdateStock,
  onEdit,
  onDelete,
  onAddNew,
}: MealTableProps) {
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const filteredMeals = meals.filter((meal) => {
    const matchesSearch =
      meal.name.toLowerCase().includes(search.toLowerCase()) ||
      meal.description.toLowerCase().includes(search.toLowerCase());
    const matchesCat =
      filterCategory === 'all' || meal.category === filterCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-4">
      {/* Top Bar: Search, Category Filter, and Add Button */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un plat..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 text-sm font-medium"
          >
            <option value="all">Toutes catégories</option>
            <option value="plat">Plats</option>
            <option value="entree">Entrées</option>
            <option value="dessert">Desserts</option>
            <option value="boisson">Boissons</option>
          </select>
        </div>

        <button
          onClick={onAddNew}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/20 transition-all"
        >
          <PlusCircle className="w-4 h-4" />
          Ajouter un Plat
        </button>
      </div>

      {/* Table Container */}
      <div className="bg-white dark:bg-slate-900 border rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 text-xs font-bold uppercase tracking-wider border-b">
              <tr>
                <th className="py-3.5 px-4">Plat</th>
                <th className="py-3.5 px-4">Catégorie</th>
                <th className="py-3.5 px-4">Prix</th>
                <th className="py-3.5 px-4">Stock Restant</th>
                <th className="py-3.5 px-4">Disponibilité Cuisine</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredMeals.map((meal) => (
                <tr
                  key={meal.id}
                  className={`hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors ${
                    !meal.is_available ? 'opacity-60 bg-slate-50/40' : ''
                  }`}
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={meal.image_url}
                        alt={meal.name}
                        className="w-12 h-12 rounded-xl object-cover flex-shrink-0"
                      />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white line-clamp-1">
                          {meal.name}
                        </div>
                        <div className="text-xs text-slate-400 line-clamp-1">
                          {meal.description}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="py-3 px-4">
                    <span className="px-2.5 py-1 text-[11px] font-bold rounded-lg uppercase tracking-wide bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {meal.category}
                    </span>
                  </td>

                  <td className="py-3 px-4 font-black text-slate-900 dark:text-white">
                    {formatPrice(meal.price)}
                  </td>

                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onUpdateStock(meal.id, -1)}
                        disabled={meal.stock_count <= 0}
                        className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 flex items-center justify-center text-slate-600 disabled:opacity-30"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-bold w-7 text-center">
                        {meal.stock_count}
                      </span>
                      <button
                        onClick={() => onUpdateStock(meal.id, +1)}
                        className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 flex items-center justify-center text-slate-600"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </td>

                  <td className="py-3 px-4">
                    <button
                      onClick={() => onToggleAvailability(meal.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all ${
                        meal.is_available
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 hover:bg-emerald-200'
                          : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400 hover:bg-slate-300'
                      }`}
                    >
                      {meal.is_available ? (
                        <>
                          <Check className="w-3 h-3" />
                          En Vente
                        </>
                      ) : (
                        <>
                          <X className="w-3 h-3" />
                          Masqué
                        </>
                      )}
                    </button>
                  </td>

                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => onEdit(meal)}
                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Modifier"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(meal.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Supprimer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
