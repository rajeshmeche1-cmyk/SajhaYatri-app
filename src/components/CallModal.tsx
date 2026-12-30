import React from 'react';
import { Phone, PhoneOff, ShieldCheck, X } from 'lucide-react';
import { Language } from '../shared/enums';
import { t } from '../shared/i18n';

interface CallModalProps {
  riderName: string;
  lang: Language;
  onClose: () => void;
}

export const CallModal: React.FC<CallModalProps> = ({ riderName, lang, onClose }) => {
  return (
    <div className="fixed inset-0 z-1100 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[#161B2E] border border-[#2A3152] rounded-3xl shadow-2xl p-6 text-center space-y-5">
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#1E2440] text-[#98A2BF] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="w-20 h-20 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border-2 border-emerald-500 animate-pulse">
          <Phone className="w-9 h-9" />
        </div>

        <div>
          <h3 className="text-xl font-bold text-white">{riderName}</h3>
          <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-400 mt-1">
            <ShieldCheck className="w-4 h-4" />
            <span>गोप्य कल (Masked Private Call)</span>
          </div>
          <p className="text-xs text-[#98A2BF] mt-2">
            तपाईंको र यात्रुको व्यक्तिगत नम्बर सुरक्षित राख्न साझायात्री भ्वाइस ब्रिजमार्फत कल जोडिँदैछ।
          </p>
        </div>

        <div className="bg-[#10162B] p-3 rounded-xl border border-[#2A3152] text-sm font-mono-num text-white">
          +977 1-420-XXXX (सुरक्षित लाइन)
        </div>

        <div className="flex gap-3 pt-2">
          <button
            onClick={onClose}
            className="flex-1 h-12 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-400 font-bold text-sm flex items-center justify-center gap-2"
          >
            <PhoneOff className="w-4 h-4" />
            <span>{t(lang, 'common.cancel')}</span>
          </button>

          <a
            href="tel:+97714201234"
            onClick={onClose}
            className="flex-1 h-12 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm flex items-center justify-center gap-2"
          >
            <Phone className="w-4 h-4" />
            <span>कल गर्नुहोस्</span>
          </a>
        </div>
      </div>
    </div>
  );
};
