import React, { useState } from 'react';
import type { Captain, AppConfig } from '../shared/types';
import { Language } from '../shared/enums';
import { t } from '../shared/i18n';
import {
  Globe, Moon, Sun, Volume2, Navigation, LogOut, Trash2,
  ShieldCheck, Info, ChevronRight, Check
} from 'lucide-react';

interface SettingsScreenProps {
  captain: Captain;
  config: AppConfig;
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  onSignOut: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  captain,
  config,
  lang,
  onLanguageChange,
  onSignOut,
}) => {
  const [navApp, setNavApp] = useState<'in_app' | 'google_maps'>('in_app');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  const toggleTheme = (newTheme: 'dark' | 'light') => {
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#0B1020] text-white p-4 space-y-5 max-w-lg mx-auto w-full pb-10">
      {/* Language Section */}
      <div className="bg-[#161B2E] p-5 rounded-3xl border border-[#2A3152] space-y-3">
        <div className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-[#5B7CF5]" />
          <h4 className="text-sm font-bold text-white">भाषा (App Language)</h4>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={() => onLanguageChange(Language.NE)}
            className={`h-12 rounded-2xl border flex items-center justify-center gap-2 font-bold text-xs transition-all ${
              lang === Language.NE
                ? 'bg-[#5B7CF5] border-[#5B7CF5] text-white'
                : 'bg-[#1E2440] border-[#2A3152] text-[#98A2BF]'
            }`}
          >
            <span>नेपाली (Nepali)</span>
            {lang === Language.NE && <Check className="w-4 h-4" />}
          </button>

          <button
            onClick={() => onLanguageChange(Language.EN)}
            className={`h-12 rounded-2xl border flex items-center justify-center gap-2 font-bold text-xs transition-all ${
              lang === Language.EN
                ? 'bg-[#5B7CF5] border-[#5B7CF5] text-white'
                : 'bg-[#1E2440] border-[#2A3152] text-[#98A2BF]'
            }`}
          >
            <span>English</span>
            {lang === Language.EN && <Check className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Theme Section */}
      <div className="bg-[#161B2E] p-5 rounded-3xl border border-[#2A3152] space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Moon className="w-5 h-5 text-[#C9A24B]" />
            <h4 className="text-sm font-bold text-white">थिम (Theme)</h4>
          </div>
          <span className="text-xs text-[#98A2BF]">डार्क थिम रात्रिकालीन उपयुक्त</span>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={() => toggleTheme('dark')}
            className={`h-12 rounded-2xl border flex items-center justify-center gap-2 font-bold text-xs ${
              theme === 'dark'
                ? 'bg-[#1E2440] border-[#5B7CF5] text-white'
                : 'bg-[#10162B] border-[#2A3152] text-[#98A2BF]'
            }`}
          >
            <Moon className="w-4 h-4" />
            <span>डार्क (Dark)</span>
          </button>

          <button
            onClick={() => toggleTheme('light')}
            className={`h-12 rounded-2xl border flex items-center justify-center gap-2 font-bold text-xs ${
              theme === 'light'
                ? 'bg-[#1E2440] border-[#5B7CF5] text-white'
                : 'bg-[#10162B] border-[#2A3152] text-[#98A2BF]'
            }`}
          >
            <Sun className="w-4 h-4" />
            <span>लाइट (Light)</span>
          </button>
        </div>
      </div>

      {/* Sound & Notifications */}
      <div className="bg-[#161B2E] p-5 rounded-3xl border border-[#2A3152] space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-emerald-400" />
            <h4 className="text-sm font-bold text-white">ध्वनि तथा भाइब्रेसन अलर्ट</h4>
          </div>
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`w-12 h-7 rounded-full p-1 transition-colors ${
              soundEnabled ? 'bg-emerald-500' : 'bg-[#2A3152]'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform ${
                soundEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
        <p className="text-xs text-[#98A2BF]">
          नयाँ यात्रा अनुरोध आउँदा चर्को आवाज र भाइब्रेसन बज्नेछ।
        </p>
      </div>

      {/* Navigation Preference */}
      <div className="bg-[#161B2E] p-5 rounded-3xl border border-[#2A3152] space-y-3">
        <div className="flex items-center gap-2">
          <Navigation className="w-5 h-5 text-[#5B7CF5]" />
          <h4 className="text-sm font-bold text-white">रोजाइको नेभिगेसन म्याप</h4>
        </div>

        <div className="space-y-2">
          <label className="flex items-center justify-between p-3 rounded-2xl bg-[#1E2440] border border-[#2A3152] cursor-pointer">
            <span className="text-xs font-semibold">एपभित्रको साझायात्री नक्सा (In-app GPS)</span>
            <input
              type="radio"
              checked={navApp === 'in_app'}
              onChange={() => setNavApp('in_app')}
              className="accent-[#5B7CF5]"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-2xl bg-[#1E2440] border border-[#2A3152] cursor-pointer">
            <span className="text-xs font-semibold">गुगल म्याप्स सिधै खोल्ने (Google Maps)</span>
            <input
              type="radio"
              checked={navApp === 'google_maps'}
              onChange={() => setNavApp('google_maps')}
              className="accent-[#5B7CF5]"
            />
          </label>
        </div>
      </div>

      {/* Regulatory & Version info */}
      <div className="bg-[#161B2E] p-4 rounded-3xl border border-[#2A3152] text-xs text-[#98A2BF] space-y-2">
        <div className="flex items-center gap-2 text-white font-bold">
          <ShieldCheck className="w-4 h-4 text-[#C9A24B]" />
          <span>सफ्टवेयर संस्करण १.०.० (भर्सन १)</span>
        </div>
        <p>
          नेपाल सरकार डिजिटल मोबिलिटी सेवा सञ्चालन मापदण्ड अनुरुप काठमाडौँमा डिजाइन गरिएको।
        </p>
      </div>

      {/* Logout & Delete Account Actions */}
      <div className="space-y-2 pt-2">
        <button
          onClick={onSignOut}
          className="w-full h-13 rounded-2xl bg-[#1E2440] hover:bg-[#2A3152] text-white font-bold text-xs flex items-center justify-center gap-2 border border-[#2A3152]"
        >
          <LogOut className="w-4 h-4 text-rose-400" />
          <span>{t(lang, 'common.logout')} (लगआउट)</span>
        </button>

        <button
          onClick={() => {
            if (confirm('के तपाईं साँच्चै खाता निष्कृय गर्न चाहनुहुन्छ?')) {
              onSignOut();
            }
          }}
          className="w-full h-11 text-rose-400/80 hover:text-rose-400 font-semibold text-xs flex items-center justify-center gap-1.5"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>खाता बन्द / मेटाउनुहोस् (Delete Account)</span>
        </button>
      </div>
    </div>
  );
};
