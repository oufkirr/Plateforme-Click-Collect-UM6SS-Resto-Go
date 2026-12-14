'use client';

import React, { useState } from 'react';
import Link from 'next/navigation';
import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import { useAppStore } from '@/lib/store/use-app-store';
import { useCartStore } from '@/lib/store/use-cart-store';
import { formatPrice } from '@/lib/utils';
import {
  UtensilsCrossed,
  ShoppingBag,
  Wallet,
  ChefHat,
  GraduationCap,
  PlusCircle,
  Clock,
  QrCode,
  Layers,
  CheckCircle2,
} from 'lucide-react';

interface NavbarProps {
  onOpenCart?: () => void;
}

export function Navbar({ onOpenCart }: NavbarProps) {
  const pathname = usePathname();
  const { user, switchRole, rechargeWallet } = useAppStore();
  const totalCartCount = useCartStore((s) => s.getTotalCount());
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [rechargeSuccess, setRechargeSuccess] = useState(false);

  const handleQuickRecharge = (amount: number) => {
    rechargeWallet(amount);
    setRechargeSuccess(true);
    setTimeout(() => {
      setRechargeSuccess(false);
      setShowWalletModal(false);
    }, 900);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b bg-white/95 dark:bg-slate-900/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo & Brand */}
          <div className="flex items-center gap-6">
            <NextLink href="/" className="flex items-center gap-2.5 font-black text-xl text-primary tracking-tight">
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
                <UtensilsCrossed className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="leading-tight text-slate-900 dark:text-white font-extrabold">CROUS & Go</span>
                <span className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 tracking-wider uppercase">
                  Click & Collect Resto-U
                </span>
              </div>
            </NextLink>

            {/* Navigation Links */}
            <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
              {user.role === 'student' ? (
                <>
                  <NextLink
                    href="/"
                    className={`px-3 py-1.5 rounded-lg transition-colors ${
                      pathname === '/' ? 'bg-blue-50 text-blue-700 font-semibold dark:bg-blue-950/60 dark:text-blue-300' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    Menu du Jour
                  </NextLink>
                  <NextLink
                    href="/orders"
                    className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                      pathname.startsWith('/orders') ? 'bg-blue-50 text-blue-700 font-semibold dark:bg-blue-950/60 dark:text-blue-300' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <Clock className="w-4 h-4" />
                    Mes Commandes & QR
                  </NextLink>
                </>
              ) : (
                <>
                  <NextLink
                    href="/admin/kds"
                    className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                      pathname === '/admin/kds' ? 'bg-blue-50 text-blue-700 font-semibold dark:bg-blue-950/60 dark:text-blue-300' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <Layers className="w-4 h-4" />
                    Cuisine (KDS)
                  </NextLink>
                  <NextLink
                    href="/admin/scan"
                    className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                      pathname === '/admin/scan' ? 'bg-blue-50 text-blue-700 font-semibold dark:bg-blue-950/60 dark:text-blue-300' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <QrCode className="w-4 h-4" />
                    Scanner QR Code
                  </NextLink>
                  <NextLink
                    href="/admin/menu"
                    className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                      pathname === '/admin/menu' ? 'bg-blue-50 text-blue-700 font-semibold dark:bg-blue-950/60 dark:text-blue-300' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <UtensilsCrossed className="w-4 h-4" />
                    Gestion Carte & Stocks
                  </NextLink>
                </>
              )}
            </nav>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-3">
            {/* Quick Role Switcher Button */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
              <button
                type="button"
                onClick={() => switchRole('student')}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg transition-all ${
                  user.role === 'student'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Étudiant</span>
              </button>
              <button
                type="button"
                onClick={() => switchRole('admin')}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg transition-all ${
                  user.role === 'admin'
                    ? 'bg-white dark:bg-slate-900 text-amber-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <ChefHat className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Cuisine / Admin</span>
              </button>
            </div>

            {/* Wallet Pill (Visible for Student or clickable anytime) */}
            <button
              type="button"
              onClick={() => setShowWalletModal(true)}
              className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 px-3 py-1.5 rounded-xl hover:bg-emerald-100/70 transition-colors"
              title="Cliquez pour recharger votre Wallet"
            >
              <Wallet className="w-4 h-4 text-emerald-600" />
              <div className="flex flex-col text-left">
                <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-medium leading-none">Wallet</span>
                <span className="text-xs font-bold text-emerald-900 dark:text-emerald-200 leading-tight">
                  {formatPrice(user.wallet_balance)}
                </span>
              </div>
              <PlusCircle className="w-3.5 h-3.5 text-emerald-600 opacity-60 ml-0.5" />
            </button>

            {/* Cart Button (For student ordering) */}
            {user.role === 'student' && onOpenCart && (
              <button
                type="button"
                onClick={onOpenCart}
                className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/25 transition-all"
                title="Voir mon panier"
              >
                <ShoppingBag className="w-5 h-5" />
                {totalCartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-[11px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow">
                    {totalCartCount}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Modal Rechargement Wallet */}
      {showWalletModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-6 shadow-2xl border">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center text-emerald-600">
                  <Wallet className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">Portefeuille CROUS</h3>
              </div>
              <button
                onClick={() => setShowWalletModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-500 mb-4">
              Solde actuel : <strong className="text-emerald-600 text-sm">{formatPrice(user.wallet_balance)}</strong>. Rechargez instantanément pour tester vos commandes Click & Collect :
            </p>

            {rechargeSuccess ? (
              <div className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 text-emerald-800 dark:text-emerald-200 p-4 rounded-xl flex items-center gap-2 font-medium text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                Solde rechargé avec succès !
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2.5">
                {[5, 10, 20].map((amount) => (
                  <button
                    key={amount}
                    onClick={() => handleQuickRecharge(amount)}
                    className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-all font-bold text-slate-800 dark:text-slate-100"
                  >
                    <span className="text-xs text-slate-400 font-normal">Ajouter</span>
                    <span className="text-base text-emerald-600">+{amount} €</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
