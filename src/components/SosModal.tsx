import React, { useState } from 'react';
import type { LatLng, SosAlert } from '../shared/types';
import { UserRole, Language } from '../shared/enums';
import { api } from '../services/MockApi';
import { ShieldAlert, Phone, AlertTriangle, CheckCircle, X } from 'lucide-react';
import { t } from '../shared/i18n';

interface SosModalProps {
  tripId?: string;
  captainId: string;
  location: LatLng;
  lang: Language;
  onClose: () => void;
}

export const SosModal: React.FC<SosModalProps> = ({
  tripId,
  captainId,
  location,
  lang,
  onClose,
}) => {
  const [sosSent, setSosSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleTriggerSos = async () => {
    setLoading(true);
    try {
      await api.raiseSos(tripId, captainId, UserRole.CAPTAIN, location);
      setSosSent(true);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-1100 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#161B2E] border-2 border-[#D0202E] rounded-3xl shadow-2xl overflow-hidden p-6 text-center space-y-5 animate-in zoom-in-95 duration-200">
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#1E2440] text-[#98A2BF] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="w-20 h-20 rounded-full bg-[#D0202E]/20 text-[#D0202E] flex items-center justify-center mx-auto border-2 border-[#D0202E] animate-pulse">
          <ShieldAlert className="w-10 h-10" />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            {t(lang, 'common.sos')} - आपतकालीन सहायता
          </h2>
          <p className="text-xs text-[#98A2BF] mt-1">
            यो बटन दबाउँदा तपाईंको वास्तविक जीपीएस लोकेसन साझायात्री कमाण्ड सेन्टर र आपतकालीन सम्पर्कमा तुरुन्त पुग्नेछ।
          </p>
        </div>

        {/* Location display */}
        <div className="bg-[#10162B] p-3 rounded-xl border border-[#2A3152] text-xs font-mono-num text-[#C8D0DC]">
          📍 GPS: {location.lat.toFixed(5)}, {location.lng.toFixed(5)} (काठमाडौँ)
        </div>

        {!sosSent ? (
          <button
            onClick={handleTriggerSos}
            disabled={loading}
            className="w-full h-14 rounded-2xl bg-[#D0202E] hover:bg-rose-700 text-white font-bold text-base flex items-center justify-center gap-2 shadow-xl shadow-rose-900/50 active:scale-95 transition-all"
          >
            <AlertTriangle className="w-5 h-5" />
            <span>{loading ? t(lang, 'common.loading') : 'आपतकालीन SOS पठाउनुहोस् (Send SOS)'}</span>
          </button>
        ) : (
          <div className="bg-emerald-500/20 border border-emerald-500/40 p-3 rounded-2xl flex items-center gap-2 text-emerald-400 text-xs font-semibold">
            <CheckCircle className="w-5 h-5 shrink-0" />
            <span>SOS सफलतापूर्वक पठाइयो! कमाण्ड सेन्टर र सुरक्षा निकाय अलर्ट भयो।</span>
          </div>
        )}

        {/* Fast Dial to Emergency numbers */}
        <div className="border-t border-[#2A3152] pt-4">
          <div className="text-xs uppercase text-[#98A2BF] font-semibold mb-2">
            सिधा सम्पर्क नम्बरहरू (Emergency Dial)
          </div>
          <div className="grid grid-cols-2 gap-2">
            <a
              href="tel:100"
              className="h-12 rounded-xl bg-[#1E2440] hover:bg-[#2A3152] text-white flex items-center justify-center gap-2 text-xs font-bold border border-[#2A3152]"
            >
              <Phone className="w-4 h-4 text-rose-400" />
              <span>प्रहरी (Police 100)</span>
            </a>
            <a
              href="tel:102"
              className="h-12 rounded-xl bg-[#1E2440] hover:bg-[#2A3152] text-white flex items-center justify-center gap-2 text-xs font-bold border border-[#2A3152]"
            >
              <Phone className="w-4 h-4 text-emerald-400" />
              <span>एम्बुलेन्स (102)</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
