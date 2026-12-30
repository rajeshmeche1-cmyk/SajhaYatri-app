import React, { useEffect, useState } from 'react';
import type { RideRequest, AppConfig, LatLng } from '../shared/types';
import { PaymentMethod, VehicleType, Language } from '../shared/enums';
import { formatNpr, t } from '../shared/i18n';
import { haversineMeters } from '../shared/utils/geo';
import { MapPin, Navigation, Star, Clock, Check, X, ShieldAlert, Banknote } from 'lucide-react';

interface IncomingOfferModalProps {
  request: RideRequest;
  config: AppConfig;
  driverLocation?: LatLng | null;
  lang: Language;
  onAccept: (reqId: string) => void;
  onDecline: (reqId: string) => void;
}

export const IncomingOfferModal: React.FC<IncomingOfferModalProps> = ({
  request,
  config,
  driverLocation,
  lang,
  onAccept,
  onDecline,
}) => {
  const timeoutSec = config.requestTimeoutSeconds || 15;
  const [timeLeft, setTimeLeft] = useState(timeoutSec);

  // Sound / vibration effect simulation
  useEffect(() => {
    if (navigator.vibrate) {
      navigator.vibrate([200, 100, 200]);
    }
  }, []);

  // Countdown timer with auto-decline
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onDecline(request.id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [request.id, onDecline]);

  // Distance from driver to pickup
  const distToPickupMeters = driverLocation
    ? Math.round(haversineMeters(driverLocation, request.pickup.latLng))
    : 800;
  const etaMinutesToPickup = Math.max(1, Math.round(distToPickupMeters / 300));

  const progressPercent = (timeLeft / timeoutSec) * 100;

  return (
    <div className="fixed inset-0 z-1000 bg-black/85 backdrop-blur-md flex flex-col justify-end sm:justify-center items-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-[#161B2E] border-2 border-[#5B7CF5] rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        {/* Top Header & Countdown Progress Bar */}
        <div className="relative bg-[#0A1F4D] px-5 py-4 border-b border-[#2A3152]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-white font-bold text-lg tracking-wide">
                {t(lang, 'captain.incomingRequest')}
              </span>
            </div>

            {/* Circular / Tag timer */}
            <div className="flex items-center gap-1.5 bg-[#1B3772] text-white px-3 py-1 rounded-full text-sm font-mono-num font-bold border border-[#5B7CF5]">
              <Clock className="w-4 h-4 text-[#C9A24B]" />
              <span>{timeLeft}s</span>
            </div>
          </div>

          {/* Shrinking progress bar */}
          <div className="w-full bg-[#1B3772] h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-[#5B7CF5] h-full transition-all duration-1000 ease-linear rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Fare and Distance Banner */}
        <div className="p-5 flex items-center justify-between border-b border-[#2A3152] bg-[#10162B]">
          <div>
            <div className="text-xs uppercase tracking-wider text-[#98A2BF] font-semibold">
              {t(lang, 'trip.gross')}
            </div>
            <div className="text-3xl font-bold font-mono-num text-white tracking-tight">
              {formatNpr(request.fareEstimate.total, lang)}
            </div>
            <div className="text-[11px] text-emerald-400 font-medium flex items-center gap-1 mt-0.5">
              <span>कमिसन (10%): -{formatNpr(Math.round(request.fareEstimate.total * 0.1), lang)}</span>
            </div>
          </div>

          <div className="text-right">
            <div className="text-xs text-[#98A2BF] flex items-center justify-end gap-1">
              <Navigation className="w-3.5 h-3.5 text-[#5B7CF5]" />
              <span>पिकअप दूरी (ETA)</span>
            </div>
            <div className="text-xl font-bold font-mono-num text-white mt-0.5">
              {(distToPickupMeters / 1000).toFixed(1)} km ({etaMinutesToPickup} मिनेट)
            </div>
            <div className="text-xs text-[#C9A24B] font-semibold mt-0.5 flex items-center justify-end gap-1">
              <Banknote className="w-3.5 h-3.5" />
              <span className="uppercase">{request.paymentMethod}</span>
            </div>
          </div>
        </div>

        {/* Route Details: Pickup & Drop */}
        <div className="p-5 space-y-4">
          {/* Pickup */}
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-full bg-[#3E9B6B]/20 border border-[#3E9B6B] flex items-center justify-center shrink-0 mt-0.5 text-[#3E9B6B] font-bold text-xs">
              P
            </div>
            <div className="flex-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#3E9B6B]">
                {t(lang, 'location.pickup')}
              </div>
              <div className="text-white font-medium text-sm">
                {request.pickup.addressText}
              </div>
              {request.pickup.landmark && (
                <div className="text-xs text-[#98A2BF] bg-[#1E2440] px-2 py-1 rounded-md mt-1 inline-block border border-[#2A3152]">
                  📍 {t(lang, 'location.landmark')}: <span className="text-white font-medium">{request.pickup.landmark}</span>
                </div>
              )}
            </div>
          </div>

          {/* Dotted connector */}
          <div className="ml-3.5 w-0.5 h-4 bg-[#2A3152]" />

          {/* Drop */}
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-full bg-[#D0202E]/20 border border-[#D0202E] flex items-center justify-center shrink-0 mt-0.5 text-[#D0202E] font-bold text-xs">
              D
            </div>
            <div className="flex-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#D0202E]">
                {t(lang, 'location.drop')}
              </div>
              <div className="text-white font-medium text-sm">
                {request.drop.addressText}
              </div>
              {request.drop.landmark && (
                <div className="text-xs text-[#98A2BF] bg-[#1E2440] px-2 py-1 rounded-md mt-1 inline-block border border-[#2A3152]">
                  🏁 {request.drop.landmark}
                </div>
              )}
            </div>
          </div>

          {/* Rider profile chip */}
          <div className="bg-[#1E2440] p-3 rounded-2xl flex items-center justify-between border border-[#2A3152]">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-[#2F54C9] text-white flex items-center justify-center font-bold text-sm">
                यात्रु
              </div>
              <div>
                <div className="text-sm font-semibold text-white">सिता शर्मा (Sita S.)</div>
                <div className="flex items-center gap-1 text-xs text-[#E0A33A]">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span className="font-mono-num font-bold">4.95</span>
                  <span className="text-[#98A2BF]">• ४२ यात्राहरू</span>
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-[11px] text-[#98A2BF]">सवारी प्रकार</div>
              <div className="text-xs font-bold text-white uppercase">{request.vehicleType}</div>
            </div>
          </div>
        </div>

        {/* Action Buttons: Accept & Decline (Touch target min 48px) */}
        <div className="p-4 bg-[#0F1424] border-t border-[#2A3152] flex items-center gap-3">
          <button
            onClick={() => onDecline(request.id)}
            className="flex-1 h-14 rounded-2xl border border-[#D0202E]/50 bg-[#D0202E]/15 hover:bg-[#D0202E]/25 text-[#D0202E] font-bold text-base flex items-center justify-center gap-2 transition-transform active:scale-95"
          >
            <X className="w-5 h-5" />
            <span>{t(lang, 'captain.decline')}</span>
          </button>

          <button
            onClick={() => onAccept(request.id)}
            className="flex-2 h-14 rounded-2xl bg-gradient-to-r from-[#2F54C9] to-[#5B7CF5] hover:opacity-95 text-white font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 transition-transform active:scale-95"
          >
            <Check className="w-6 h-6 text-white" />
            <span>{t(lang, 'captain.accept')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
