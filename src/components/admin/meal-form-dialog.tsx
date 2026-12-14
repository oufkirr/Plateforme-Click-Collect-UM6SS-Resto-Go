'use client';

import React, { useState } from 'react';
import { Meal } from '@/types';
import { X, Save, Plus } from 'lucide-react';

interface MealFormDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (meal: Meal) => void;
  initialMeal?: Meal | null;
}

export function MealFormDialog({
  isOpen,
  onClose,
  onSave,
  initialMeal,
}: MealFormDialogProps) {
  const [formData, setFormData] = useState<Partial<Meal>>({
    name: initialMeal?.name || '',
    description: initialMeal?.description || '',
    price: initialMeal?.price || 3.30,
    category: initialMeal?.category || 'plat',
    image_url:
      initialMeal?.image_url ||
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
    stock_count: initialMeal?.stock_count || 20,
    is_available: initialMeal?.is_available ?? true,
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    onSave({
      id: initialMeal?.id || `meal-${Date.now()}`,
      name: formData.name,
      description: formData.description || '',
      price: Number(formData.price) || 3.30,
      category: (formData.category as any) || 'plat',
      image_url:
        formData.image_url ||
        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
      stock_count: Number(formData.stock_count) || 0,
      is_available: Boolean(formData.is_available),
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border">
        <div className="flex items-center justify-between pb-4 border-b">
          <h3 className="font-bold text-lg text-slate-900 dark:text-white">
            {initialMeal ? 'Modifier le Plat' : 'Ajouter un Plat au Menu'}
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 rounded-lg p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Nom du plat *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ex: Risotto aux Champignons des Bois"
              className="w-full px-3.5 py-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 text-sm focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Catégorie
              </label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value as any })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 text-sm"
              >
                <option value="plat">Plat Principal</option>
                <option value="entree">Entrée</option>
                <option value="dessert">Dessert</option>
                <option value="boisson">Boisson</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Tarif CROUS (€) *
              </label>
              <input
                type="number"
                step="0.10"
                min="0"
                required
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: parseFloat(e.target.value) })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 text-sm"
              >
              </input>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Stock initial
              </label>
              <input
                type="number"
                min="0"
                value={formData.stock_count}
                onChange={(e) =>
                  setFormData({ ...formData, stock_count: parseInt(e.target.value) || 0 })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>

            <div className="flex flex-col justify-end">
              <label className="flex items-center gap-2 p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 cursor-pointer text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={formData.is_available}
                  onChange={(e) =>
                    setFormData({ ...formData, is_available: e.target.checked })
                  }
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <span>Disponible à la vente</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Ingrédients principaux, allergènes..."
              className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              URL Image (Unsplash, etc.)
            </label>
            <input
              type="url"
              value={formData.image_url}
              onChange={(e) =>
                setFormData({ ...formData, image_url: e.target.value })
              }
              className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-slate-800 text-xs font-mono"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border text-slate-600 font-semibold text-xs hover:bg-slate-100"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/20"
            >
              <Save className="w-3.5 h-3.5" />
              Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
