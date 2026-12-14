'use client';

import React, { useState } from 'react';
import { useAppStore } from '@/lib/store/use-app-store';
import { MealTable } from '@/components/admin/meal-table';
import { MealFormDialog } from '@/components/admin/meal-form-dialog';
import { Meal } from '@/types';
import { UtensilsCrossed, AlertCircle, RefreshCw } from 'lucide-react';

export default function AdminMenuPage() {
  const {
    meals,
    toggleMealAvailability,
    updateMealStock,
    saveMeal,
    deleteMeal,
    resetToDefaults,
  } = useAppStore();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingMeal, setEditingMeal] = useState<Meal | null>(null);

  const handleEdit = (meal: Meal) => {
    setEditingMeal(meal);
    setIsDialogOpen(true);
  };

  const handleAddNew = () => {
    setEditingMeal(null);
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <UtensilsCrossed className="w-7 h-7 text-blue-600" />
            Gestion de la Carte & Stocks Cuisine
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Activez/désactivez instantanément les plats en rupture et ajustez les stocks en temps réel.
          </p>
        </div>

        <button
          onClick={resetToDefaults}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
          title="Réinitialiser les données de démonstration"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Réinitialiser le Menu
        </button>
      </div>

      <MealTable
        meals={meals}
        onToggleAvailability={toggleMealAvailability}
        onUpdateStock={(id, delta) => updateMealStock(id, delta)}
        onEdit={handleEdit}
        onDelete={deleteMeal}
        onAddNew={handleAddNew}
      />

      <MealFormDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onSave={saveMeal}
        initialMeal={editingMeal}
      />
    </div>
  );
}
