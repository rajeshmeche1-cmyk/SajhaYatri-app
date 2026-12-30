import React, { useState } from 'react';
import type { Captain } from '../shared/types';
import { Logo } from './Logo';
import { Menu, Bell, Moon, Sun, Banknote, ArrowUpDown, User, Car, Check } from 'lucide-react';

interface NavbarProps {
  captain: Captain;
  currentMode: 'rider' | 'driver';
  unreadNotifsCount: number;
  onOpenDrawer: () => void;
  onOpenNotifications: () => void;
  onToggleMode: (mode: 'rider' | 'driver') => void;
  onOpenPaymentPicker?: () => void;
  onToggleTheme?: () => void;
  isDarkTheme?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  captain,
  currentMode,
  unreadNotifsCount,
  onOpenDrawer,
  onOpenNotifications,
  onToggleMode,
  onOpenPaymentPicker,
  onToggleTheme,
  isDarkTheme = true,
}) => {
  return (
    <header className="bg-[#0e1628] border-b border-[#1f2b48] px-3 py-2 flex items-center justify-between gap-1 select-none">
      {/* LEFT TOP CORNER: Hamburger Menu + Rider/Driver Tap Toggle */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={onOpenDrawer}
          className="w-9 h-9 rounded-xl bg-[#141e34] border border-[#233256] text-white flex items-center justify-center hover:bg-[#1c2946] active:scale-95 transition-all shadow-xs"
          aria-label="Menu"
        >
          <Menu className="w-4 h-4 text-white" />
        </button>

        {/* RIDER / DRIVER TAP in the left top corner per user request */}
        <div className="flex items-center bg-[#131d31] p-0.5 rounded-xl border border-[#233256] shadow-xs">
          <button
            onClick={() => onToggleMode('rider')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-extrabold transition-all active:scale-95 ${
              currentMode === 'rider'
                ? 'bg-[#3b82f6] text-white shadow-xs'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            <User className="w-3 h-3" />
            <span>Rider</span>
          </button>

          <button
            onClick={() => onToggleMode('driver')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-extrabold transition-all active:scale-95 ${
              currentMode === 'driver'
                ? 'bg-[#00c48c] text-white shadow-xs'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            <Car className="w-3 h-3" />
            <span>Driver</span>
          </button>
        </div>

        {/* Logo and Wordmark */}
        <div className="hidden sm:flex items-center ml-1">
          <Logo size="xs" showTagline={true} />
        </div>
      </div>

      {/* RIGHT ACTION ICONS: Theme, Cash, Bell, Currency */}
      <div className="flex items-center gap-1.5 shrink-0">
        {/* Theme button */}
        <button
          onClick={onToggleTheme}
          title="Toggle Dark / Light Theme"
          className="relative w-8 h-8 rounded-full bg-[#141e34] border border-[#233256] text-white flex items-center justify-center hover:bg-[#1c2946] active:scale-95 transition-all"
        >
          {isDarkTheme ? (
            <Moon className="w-3.5 h-3.5 text-[#eab308]" />
          ) : (
            <Sun className="w-3.5 h-3.5 text-[#f59e0b]" />
          )}
          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#3B6CF6] text-white text-[8px] font-bold flex items-center justify-center">
            A
          </span>
        </button>

        {/* Cash [नगद] pill button */}
        <button
          onClick={onOpenPaymentPicker}
          title="Payment Method: Cash (नगद)"
          className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#09221b] border border-[#059669]/60 text-[#10B981] text-[11px] font-bold hover:bg-[#0c2f25] active:scale-95 transition-all"
        >
          <Banknote className="w-3.5 h-3.5" />
          <span>नगद</span>
        </button>

        {/* Notifications Bell with badge */}
        <button
          onClick={onOpenNotifications}
          className="relative w-8 h-8 rounded-full bg-[#141e34] border border-[#233256] text-white flex items-center justify-center hover:bg-[#1c2946] active:scale-95 transition-all"
          aria-label="Notifications"
        >
          <Bell className="w-3.5 h-3.5 text-[#94a3b8]" />
          {unreadNotifsCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#ef4444] text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-[#0e1628]">
              {unreadNotifsCount}
            </span>
          )}
        </button>

        {/* Currency pill [रु ⇅] */}
        <button
          onClick={() => alert('SajhaYatri Currency: Nepali Rupees (रु NPR)\nGovernment Fixed Smart Meter standards active.')}
          title="Currency: NPR (रु)"
          className="flex items-center gap-1 px-2 py-1 rounded-xl bg-[#141e34] border border-[#233256] text-[#e2e8f0] text-xs font-bold hover:bg-[#1c2946] active:scale-95 transition-all"
        >
          <span>रु</span>
          <ArrowUpDown className="w-3 h-3 text-[#94a3b8]" />
        </button>
      </div>
    </header>
  );
};
