import React from 'react';
import type { Captain } from '../shared/types';
import { Language } from '../shared/enums';
import { formatNpr } from '../shared/i18n';
import {
  Bell, Car, Calendar, History, Users, ShieldAlert,
  ChevronRight, Banknote, X, LogOut, Check, Star, Shield, Wallet
} from 'lucide-react';

export type ScreenId =
  | 'home'
  | 'earnings'
  | 'wallet'
  | 'history'
  | 'documents'
  | 'safety'
  | 'support'
  | 'settings';

interface DrawerProps {
  isOpen: boolean;
  activeScreen: ScreenId;
  captain: Captain;
  lang: Language;
  onSelectScreen: (screen: ScreenId) => void;
  onClose: () => void;
  onSignOut: () => void;
  onSelectMode?: (mode: 'rider' | 'driver') => void;
}

export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  activeScreen,
  captain,
  lang,
  onSelectScreen,
  onClose,
  onSignOut,
  onSelectMode,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-1200 flex select-none">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-xs transition-opacity"
      />

      {/* Drawer Panel — matching IMG_1058.png */}
      <div className="relative w-[340px] max-w-[85vw] h-full bg-[#0d1424] border-r border-[#1e2a47] shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200 overflow-y-auto">
        {/* Close Button top-right */}
        <div className="flex justify-end p-3 pb-0">
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#162138] text-[#94a3b8] flex items-center justify-center hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* User Profile Header matching IMG_1058.png */}
        <div className="px-5 pt-1 pb-4 flex items-center gap-3">
          <div className="relative">
            <img
              src={captain.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160&auto=format&fit=crop&q=80'}
              alt={captain.name}
              className="w-13 h-13 rounded-full object-cover border-2 border-[#3b82f6]"
            />
            {/* Red shield icon badge on avatar bottom-right */}
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#ef4444] border-2 border-[#0d1424] flex items-center justify-center text-white">
              <Shield className="w-3 h-3 fill-white" />
            </div>
          </div>

          <div>
            <div className="text-white font-bold text-sm tracking-tight flex items-center gap-1.5">
              <span>+977 9841••••••</span>
            </div>
            <div className="flex items-center gap-1 text-xs text-[#94a3b8] mt-0.5">
              <span className="text-[#f59e0b] font-bold">★ 4.94</span>
              <span>• Regular Captain</span>
            </div>
          </div>
        </div>

        {/* Active Payment Card matching IMG_1058.png */}
        <div className="px-4 mb-4">
          <div className="bg-[#0b1b1f] border border-[#0d9488]/50 rounded-2xl p-3.5 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#0d9488]/20 border border-[#0d9488]/40 flex items-center justify-center text-[#14b8a6]">
                <Banknote className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] uppercase font-bold text-[#94a3b8] tracking-wider">
                  ACTIVE PAYMENT
                </div>
                <div className="text-xs font-bold text-[#14b8a6] mt-0.5">
                  Cash (नगद - Default)
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                onSelectScreen('wallet');
                onClose();
              }}
              className="px-3 py-1 rounded-xl bg-[#14232a] border border-[#0d9488]/40 text-xs font-bold text-white hover:bg-[#1a2f38] transition-all"
            >
              Change
            </button>
          </div>
        </div>

        {/* SECTION: RIDE SERVICES & ALERTS matching IMG_1058.png */}
        <div className="px-4 space-y-2">
          <div className="text-[11px] uppercase font-bold tracking-wider text-[#64748b] px-1">
            RIDE SERVICES & ALERTS
          </div>

          {/* 1. Smart Notifications Hub */}
          <button
            onClick={() => {
              onSelectScreen('support');
              onClose();
            }}
            className="w-full bg-[#141d33] hover:bg-[#1a2642] border border-[#1f2b48] p-3 rounded-2xl flex items-center justify-between text-left transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#f59e0b]/20 text-[#f59e0b] flex items-center justify-center">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white">Smart Notifications Hub</span>
                  <span className="text-[10px] font-bold bg-[#ef4444] text-white px-2 py-0.2 rounded-full">
                    2 new
                  </span>
                </div>
                <div className="text-[11px] text-[#94a3b8] mt-0.5">
                  Fare drops, ETA & driver alerts
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#64748b]" />
          </button>

          {/* 2. Book a Ride (स्मार्ट मिटर यात्रा) -> switches to Rider mode */}
          <button
            onClick={() => {
              onSelectMode?.('rider');
              onSelectScreen('home');
              onClose();
            }}
            className="w-full bg-[#141d33] hover:bg-[#1a2642] border border-[#1f2b48] p-3 rounded-2xl flex items-center justify-between text-left transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#3b82f6]/20 text-[#3b82f6] flex items-center justify-center">
                <Car className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">
                  Book a Ride (स्मार्ट मिटर यात्रा)
                </div>
                <div className="text-[10px] text-[#3b82f6]">यात्रु मोड (Rider Mode)</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#64748b]" />
          </button>

          {/* 3. Driver Dashboard & Meter -> switches to Driver mode */}
          <button
            onClick={() => {
              onSelectMode?.('driver');
              onSelectScreen('home');
              onClose();
            }}
            className="w-full bg-[#141d33] hover:bg-[#1a2642] border border-[#1f2b48] p-3 rounded-2xl flex items-center justify-between text-left transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#00c48c]/20 text-[#00c48c] flex items-center justify-center">
                <Car className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">
                  Captain Dashboard (चालक ड्यासबोर्ड)
                </div>
                <div className="text-[10px] text-[#00c48c]">चालक मोड (Driver Mode)</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#64748b]" />
          </button>

          {/* 3. Scheduled Rides (अग्रिम बुकिङ) */}
          <button
            onClick={() => {
              onSelectScreen('earnings');
              onClose();
            }}
            className="w-full bg-[#141d33] hover:bg-[#1a2642] border border-[#1f2b48] p-3 rounded-2xl flex items-center justify-between text-left transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#0d9488]/20 text-[#14b8a6] flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </div>
              <div className="text-xs font-bold text-white">
                Captain Earnings (दैनिक आम्दानी)
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#64748b]" />
          </button>

          {/* 4. Trip History & Receipts */}
          <button
            onClick={() => {
              onSelectScreen('history');
              onClose();
            }}
            className="w-full bg-[#141d33] hover:bg-[#1a2642] border border-[#1f2b48] p-3 rounded-2xl flex items-center justify-between text-left transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#3b82f6]/20 text-[#3b82f6] flex items-center justify-center">
                <History className="w-4 h-4" />
              </div>
              <div className="text-xs font-bold text-white">
                Trip History & Receipts
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#64748b]" />
          </button>

          {/* 5. Verified Captain Fleet */}
          <button
            onClick={() => {
              onSelectScreen('documents');
              onClose();
            }}
            className="w-full bg-[#141d33] hover:bg-[#1a2642] border border-[#1f2b48] p-3 rounded-2xl flex items-center justify-between text-left transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#0d9488]/20 text-[#14b8a6] flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <div className="text-xs font-bold text-white">
                Verified Captain Fleet & Docs
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#64748b]" />
          </button>
        </div>

        {/* SECTION: WALLET & REWARDS */}
        <div className="px-4 mt-4 space-y-2">
          <div className="text-[11px] uppercase font-bold tracking-wider text-[#64748b] px-1">
            WALLET & REWARDS
          </div>

          <button
            onClick={() => {
              onSelectScreen('wallet');
              onClose();
            }}
            className="w-full bg-[#141d33] hover:bg-[#1a2642] border border-[#1f2b48] p-3 rounded-2xl flex items-center justify-between text-left transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#f59e0b]/20 text-[#f59e0b] flex items-center justify-center">
                <Wallet className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">
                  Commission Wallet & Dues
                </div>
                <div className="text-[11px] text-[#f59e0b] mt-0.5">
                  बाँकी रकम: {formatNpr(captain.duesOwed, lang)}
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#64748b]" />
          </button>

          <button
            onClick={() => {
              onSelectScreen('safety');
              onClose();
            }}
            className="w-full bg-[#141d33] hover:bg-[#1a2642] border border-[#1f2b48] p-3 rounded-2xl flex items-center justify-between text-left transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#ef4444]/20 text-[#ef4444] flex items-center justify-center">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div className="text-xs font-bold text-white">
                Safety Center & Police (100)
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#64748b]" />
          </button>
        </div>

        {/* Bottom Demo Mode Badge & Branding matching IMG_1058.png */}
        <div className="mt-auto p-5 text-center space-y-2 border-t border-[#1f2b48]/60 bg-[#090f1c]">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#423410]/70 border border-[#f59e0b]/50 text-[#f59e0b] text-xs font-bold shadow-xs">
            <span className="w-2 h-2 rounded-full bg-[#f59e0b]" />
            <span>Demo Mode (सिमुलेसन मोड)</span>
          </div>

          <p className="text-[11px] text-[#94a3b8] tracking-tight">
            Safe • Fair Fare Rides • Nepal's Own Ride Network
          </p>
          <p className="text-[10px] text-[#64748b]">
            SajhaYatri v2.6 • Kathmandu Valley
          </p>

          <button
            onClick={onSignOut}
            className="text-xs text-rose-400 hover:underline pt-2 inline-flex items-center gap-1 font-semibold"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Log out</span>
          </button>
        </div>
      </div>
    </div>
  );
};
