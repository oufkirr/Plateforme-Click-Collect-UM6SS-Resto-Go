'use client';

import React, { useState } from 'react';
import { Navbar } from './navbar';
import { CartDrawer } from '../student/cart-drawer';
import { useAppStore } from '@/lib/store/use-app-store';
import { ShieldCheck, HeartHandshake, Sparkles } from 'lucide-react';

export function AppShell({ children }: { children: React.ReactNode }) {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { user } = useAppStore();

  return (
    <div className="min-h-screen flex flex-col justify-between">
      <div>
        <Navbar onOpenCart={() => setIsCartOpen(true)} />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
      </div>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      {/* Global Footer */}
      <footer className="border-t bg-white dark:bg-slate-900 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700 dark:text-slate-300">CROUS & Go Platform</span>
            <span>•</span>
            <span>Mode actuel : <strong className="text-blue-600 uppercase">{user.role === 'admin' ? 'Cuisine / Admin' : 'Étudiant'}</strong></span>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Zéro file d'attente
            </span>
            <span className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Paiement Wallet Instantané
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
