import React, { useState, useEffect } from 'react';
import type { Trip, AppConfig, LatLng } from '../shared/types';
import { TripStatus, PaymentMethod, Language, canTransition } from '../shared/enums';
import { formatNpr, t } from '../shared/i18n';
import { calculateFare, splitFare } from '../shared/utils/fare';
import { googleMapsDirectionsUrl, haversineMeters } from '../shared/utils/geo';
import {
  Navigation, Phone, MessageSquare, ShieldAlert, Share2, AlertTriangle,
  CheckCircle2, Clock, MapPin, Gauge, ExternalLink, X, Star, ThumbsUp
} from 'lucide-react';

interface ActiveTripSheetProps {
  trip: Trip;
  config: AppConfig;
  driverLocation?: LatLng | null;
  lang: Language;
  onUpdateStatus: (to: TripStatus, extra?: { cancelReason?: string }) => Promise<void>;
  onVerifyOtp: (otp: string) => Promise<boolean>;
  onCompleteTrip: (final: { distanceMeters: number; durationSeconds: number; waitingSeconds: number }) => Promise<void>;
  onRateRider: (stars: number, comment?: string) => Promise<void>;
  onOpenSos: () => void;
  onOpenChat: () => void;
  onOpenCall: () => void;
}

export const ActiveTripSheet: React.FC<ActiveTripSheetProps> = ({
  trip,
  config,
  driverLocation,
  lang,
  onUpdateStatus,
  onVerifyOtp,
  onCompleteTrip,
  onRateRider,
  onOpenSos,
  onOpenChat,
  onOpenCall,
}) => {
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('यात्रु सम्पर्कमा आएनन् (Customer unreachable)');
  const [rateStars, setRateStars] = useState(5);
  const [rateSubmitted, setRateSubmitted] = useState(false);

  // Meter states for in-progress trip
  const [meterMeters, setMeterMeters] = useState(trip.distanceMeters || 1200);
  const [tripSeconds, setTripSeconds] = useState(trip.durationSeconds || 180);
  const [waitingSeconds, setWaitingSeconds] = useState(0);

  // Speed and route safety states
  const [currentSpeedKmh, setCurrentSpeedKmh] = useState(28);
  const speedLimit = config.safety.speedLimitKmh || 60;
  const isOverSpeed = currentSpeedKmh > speedLimit;

  // Real-time trip meter timer when status is IN_PROGRESS
  useEffect(() => {
    if (trip.status !== TripStatus.IN_PROGRESS) return;

    const interval = setInterval(() => {
      setTripSeconds((prev) => prev + 1);
      // increment GPS trail distance by ~6-8 meters per sec (simulated Kathmandu city flow)
      setMeterMeters((prev) => prev + 7);
      // fluctuate speed around 24-34 km/h
      setCurrentSpeedKmh(Math.floor(25 + Math.random() * 12));
    }, 1000);

    return () => clearInterval(interval);
  }, [trip.status]);

  // Waiting timer when arrived at pickup
  useEffect(() => {
    if (trip.status !== TripStatus.DRIVER_ARRIVED) return;

    const interval = setInterval(() => {
      setWaitingSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [trip.status]);

  // Live recalculation of fare using SHARED calculateFare utility
  const liveFare = calculateFare({
    vehicleType: trip.vehicleType,
    distanceMeters: meterMeters,
    durationSeconds: tripSeconds,
    waitingSeconds,
    hour: new Date().getHours(),
  }, config);

  const split = splitFare(liveFare.total, config);

  // Check arrival proximity
  const distToPickup = driverLocation
    ? haversineMeters(driverLocation, trip.pickup.latLng)
    : 100;
  const isWithinArrivalRadius = distToPickup <= (config.arrivalRadiusMeters || 60);

  // Handle Arrive
  const handleArrive = async () => {
    if (canTransition(trip.status, TripStatus.DRIVER_ARRIVED)) {
      await onUpdateStatus(TripStatus.DRIVER_ARRIVED);
    }
  };

  // Handle OTP submission
  const handleStartTrip = async () => {
    if (otpInput.length < config.startOtpLength) {
      setOtpError(true);
      return;
    }
    const success = await onVerifyOtp(otpInput);
    if (!success) {
      setOtpError(true);
    } else {
      setOtpError(false);
    }
  };

  // Handle Trip Complete
  const handleComplete = async () => {
    await onCompleteTrip({
      distanceMeters: meterMeters,
      durationSeconds: tripSeconds,
      waitingSeconds,
    });
  };

  // Handle Rating
  const handleFinishRating = async () => {
    await onRateRider(rateStars);
    setRateSubmitted(true);
  };

  const activeDestination =
    trip.status === TripStatus.DRIVER_ARRIVING || trip.status === TripStatus.DRIVER_ASSIGNED
      ? trip.pickup
      : trip.drop;

  return (
    <div className="w-full bg-[#161B2E] border-t-2 border-[#2A3152] rounded-t-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in slide-in-from-bottom duration-300">
      {/* Top Drag Handle & Status Header */}
      <div className="bg-[#10162B] px-4 py-3 border-b border-[#2A3152] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={`w-3 h-3 rounded-full ${
              trip.status === TripStatus.IN_PROGRESS
                ? 'bg-blue-500 animate-pulse'
                : trip.status === TripStatus.COMPLETED
                ? 'bg-emerald-500'
                : 'bg-[#C9A24B]'
            }`}
          />
          <span className="font-bold text-white text-sm uppercase tracking-wide">
            {t(lang, `trip.${trip.status === TripStatus.DRIVER_ASSIGNED ? 'driverAssigned' : trip.status === TripStatus.DRIVER_ARRIVING ? 'driverArriving' : trip.status === TripStatus.DRIVER_ARRIVED ? 'driverArrived' : trip.status === TripStatus.IN_PROGRESS ? 'inProgress' : 'completed'}`)}
          </span>
        </div>

        {/* SOS Button (Always visible during active trip) */}
        {trip.status !== TripStatus.COMPLETED && (
          <button
            onClick={onOpenSos}
            className="flex items-center gap-1.5 bg-[#D0202E] hover:bg-[#D0202E]/90 text-white px-3 py-1.5 rounded-full font-bold text-xs shadow-md shadow-rose-900/40 active:scale-95"
          >
            <ShieldAlert className="w-4 h-4 text-white" />
            <span>{t(lang, 'common.sos')}</span>
          </button>
        )}
      </div>

      {/* Safety Warning Banners (Speeding or Deviation) */}
      {isOverSpeed && trip.status === TripStatus.IN_PROGRESS && (
        <div className="bg-rose-500/20 border-b border-rose-500/40 px-4 py-2 flex items-center gap-2 text-rose-300 text-xs font-semibold animate-pulse">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{t(lang, 'captain.speedWarning')} (सीमा: {speedLimit} km/h, हाल: {currentSpeedKmh} km/h)</span>
        </div>
      )}

      {/* 1. STAGE: DRIVER ARRIVING (Navigating to Pickup) */}
      {(trip.status === TripStatus.DRIVER_ASSIGNED || trip.status === TripStatus.DRIVER_ARRIVING) && (
        <div className="p-4 space-y-4 overflow-y-auto">
          {/* Customer Landmark & Note highlight */}
          <div className="bg-[#1E2440] p-3.5 rounded-2xl border border-[#2A3152] space-y-2">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-5 h-5 text-[#3E9B6B] shrink-0 mt-0.5" />
              <div>
                <div className="text-[11px] font-semibold uppercase text-[#3E9B6B]">
                  {t(lang, 'location.pickup')} (लिने स्थान)
                </div>
                <div className="text-white font-medium text-sm">
                  {trip.pickup.addressText}
                </div>
              </div>
            </div>

            {trip.pickup.landmark && (
              <div className="bg-[#161B2E] p-2.5 rounded-xl border border-[#2A3152] text-xs">
                <span className="text-[#98A2BF] font-medium">📍 {t(lang, 'location.landmark')}: </span>
                <span className="text-white font-semibold">{trip.pickup.landmark}</span>
              </div>
            )}

            {trip.pickup.note && (
              <div className="bg-[#161B2E] p-2.5 rounded-xl border border-[#2A3152] text-xs">
                <span className="text-[#E0A33A] font-medium">💬 {t(lang, 'location.note')}: </span>
                <span className="text-white">{trip.pickup.note}</span>
              </div>
            )}
          </div>

          {/* Rider Communication & External Navigation */}
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={onOpenCall}
              className="h-12 rounded-xl bg-[#1E2440] hover:bg-[#2A3152] text-white flex items-center justify-center gap-1.5 text-xs font-semibold border border-[#2A3152]"
            >
              <Phone className="w-4 h-4 text-emerald-400" />
              <span>{t(lang, 'common.call')}</span>
            </button>

            <button
              onClick={onOpenChat}
              className="h-12 rounded-xl bg-[#1E2440] hover:bg-[#2A3152] text-white flex items-center justify-center gap-1.5 text-xs font-semibold border border-[#2A3152]"
            >
              <MessageSquare className="w-4 h-4 text-[#5B7CF5]" />
              <span>{t(lang, 'common.chat')}</span>
            </button>

            <a
              href={googleMapsDirectionsUrl(activeDestination.latLng)}
              target="_blank"
              rel="noreferrer"
              className="h-12 rounded-xl bg-[#1E2440] hover:bg-[#2A3152] text-white flex items-center justify-center gap-1.5 text-xs font-semibold border border-[#2A3152]"
            >
              <ExternalLink className="w-4 h-4 text-[#C9A24B]" />
              <span>Google Maps</span>
            </a>
          </div>

          {/* Arrived Action Button */}
          <div className="pt-2">
            <button
              onClick={handleArrive}
              className="w-full h-14 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:opacity-95 text-white font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/30 active:scale-98 transition-transform"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>{t(lang, 'captain.arrivedButton')}</span>
              {isWithinArrivalRadius && (
                <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">
                  नजिकै पुग्नुभयो
                </span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* 2. STAGE: DRIVER ARRIVED (Waiting for Rider & Start OTP) */}
      {trip.status === TripStatus.DRIVER_ARRIVED && (
        <div className="p-4 space-y-4 overflow-y-auto">
          {/* Waiting Timer */}
          <div className="bg-[#1E2440] p-4 rounded-2xl border border-[#2A3152] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#E0A33A]/20 text-[#E0A33A] flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-[#98A2BF]">प्रतीक्षा समय (Waiting Time)</div>
                <div className="text-xl font-bold font-mono-num text-white">
                  {Math.floor(waitingSeconds / 60)}m {waitingSeconds % 60}s
                </div>
              </div>
            </div>

            <div className="text-right text-xs">
              <span className="text-[#98A2BF]">निःशुल्क: {config.freeWaitingMinutes} मिनेट</span>
            </div>
          </div>

          {/* OTP Entry Card */}
          <div className="bg-[#10162B] p-4 rounded-2xl border-2 border-[#5B7CF5] space-y-3">
            <div className="text-center">
              <div className="text-xs uppercase tracking-wider text-[#98A2BF]">
                {t(lang, 'trip.startOtp')} (सुरु ओटीपी)
              </div>
              <div className="text-xs text-white/70 mt-0.5">
                यात्रुको मोबाइलमा देखिएको ४ अंकको कोड माग्नुहोस्
              </div>
            </div>

            <div className="flex justify-center">
              <input
                type="text"
                maxLength={4}
                value={otpInput}
                onChange={(e) => {
                  setOtpInput(e.target.value);
                  setOtpError(false);
                }}
                placeholder="• • • •"
                className="w-48 h-14 bg-[#161B2E] border-2 border-[#5B7CF5] rounded-2xl text-center text-3xl font-mono-num font-bold tracking-widest text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            {otpError && (
              <p className="text-center text-xs text-rose-400 font-medium">
                गलत ओटीपी! कृपया यात्रुसँग पुन: पुष्टि गर्नुहोस् (डेमो: 8492 वा 1234)।
              </p>
            )}

            <button
              onClick={handleStartTrip}
              className="w-full h-14 rounded-2xl bg-gradient-to-r from-[#2F54C9] to-[#5B7CF5] text-white font-bold text-base flex items-center justify-center gap-2 active:scale-98 transition-transform"
            >
              <Navigation className="w-5 h-5" />
              <span>{t(lang, 'captain.startTripButton')}</span>
            </button>
          </div>
        </div>
      )}

      {/* 3. STAGE: IN PROGRESS (Live GPS Meter & Destination Navigation) */}
      {trip.status === TripStatus.IN_PROGRESS && (
        <div className="p-4 space-y-4 overflow-y-auto">
          {/* Live Fare Meter & GPS Distance HUD */}
          <div className="bg-gradient-to-br from-[#10162B] to-[#1E2440] p-4 rounded-2xl border border-[#2A3152] shadow-inner">
            <div className="flex items-center justify-between border-b border-[#2A3152] pb-3">
              <div>
                <div className="text-xs uppercase tracking-wider text-[#98A2BF]">
                  {t(lang, 'trip.fare')} (चालु भाडा)
                </div>
                <div className="text-3xl font-bold font-mono-num text-white">
                  {formatNpr(liveFare.total, lang)}
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">
                  {t(lang, 'trip.net')}
                </div>
                <div className="text-2xl font-bold font-mono-num text-emerald-400">
                  {formatNpr(split.captainNet, lang)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 text-center">
              <div>
                <div className="text-[11px] text-[#98A2BF]">दूरी (GPS)</div>
                <div className="text-sm font-bold font-mono-num text-white">
                  {(meterMeters / 1000).toFixed(2)} km
                </div>
              </div>

              <div>
                <div className="text-[11px] text-[#98A2BF]">समय</div>
                <div className="text-sm font-bold font-mono-num text-white">
                  {Math.floor(tripSeconds / 60)}m {tripSeconds % 60}s
                </div>
              </div>

              <div>
                <div className="text-[11px] text-[#98A2BF]">गति</div>
                <div className={`text-sm font-bold font-mono-num ${isOverSpeed ? 'text-rose-400' : 'text-white'}`}>
                  {currentSpeedKmh} km/h
                </div>
              </div>
            </div>
          </div>

          {/* Destination Drop Info */}
          <div className="bg-[#1E2440] p-3.5 rounded-2xl border border-[#2A3152] flex items-start gap-2.5">
            <MapPin className="w-5 h-5 text-[#D0202E] shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="text-[11px] font-semibold uppercase text-[#D0202E]">
                {t(lang, 'location.drop')} (गन्तव्य)
              </div>
              <div className="text-white font-medium text-sm">
                {trip.drop.addressText}
              </div>
              {trip.drop.landmark && (
                <div className="text-xs text-[#98A2BF] mt-0.5">
                  🏁 {trip.drop.landmark}
                </div>
              )}
            </div>

            <a
              href={googleMapsDirectionsUrl(trip.drop.latLng)}
              target="_blank"
              rel="noreferrer"
              className="p-2 rounded-xl bg-[#161B2E] border border-[#2A3152] text-[#5B7CF5] hover:bg-[#2A3152]"
            >
              <Navigation className="w-5 h-5" />
            </a>
          </div>

          {/* Complete Trip Button */}
          <button
            onClick={handleComplete}
            className="w-full h-14 rounded-2xl bg-gradient-to-r from-emerald-600 to-green-500 hover:opacity-95 text-white font-bold text-base flex items-center justify-center gap-2 shadow-xl shadow-emerald-900/30 active:scale-98 transition-transform"
          >
            <CheckCircle2 className="w-6 h-6" />
            <span>{t(lang, 'captain.completeTripButton')}</span>
          </button>
        </div>
      )}

      {/* 4. STAGE: COMPLETED (Cash Collection & Rating) */}
      {trip.status === TripStatus.COMPLETED && (
        <div className="p-5 space-y-4 overflow-y-auto">
          {!rateSubmitted ? (
            <>
              {/* Cash Collection Banner */}
              <div className="bg-[#10162B] p-5 rounded-2xl border-2 border-emerald-500 text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[#98A2BF]">
                  {trip.paymentMethod === PaymentMethod.CASH ? 'यात्रुबाट नगद संकलन गर्नुहोस्' : 'डिजिटल भुक्तानी भयो'}
                </div>
                <div className="text-3xl font-bold font-mono-num text-white">
                  {formatNpr(trip.fare.total, lang)}
                </div>
                <div className="text-xs text-emerald-400 font-medium">
                  तपाईंको खुद आम्दानी: {formatNpr(trip.captainNet, lang)} (कमिसन: -{formatNpr(trip.commissionAmount, lang)})
                </div>
              </div>

              {/* Rate Rider UI */}
              <div className="bg-[#1E2440] p-4 rounded-2xl border border-[#2A3152] text-center space-y-3">
                <div className="text-sm font-semibold text-white">
                  {t(lang, 'captain.rateRiderTitle')}
                </div>
                <div className="flex justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRateStars(star)}
                      className="p-1 text-2xl transition-transform hover:scale-110 active:scale-95"
                    >
                      <Star
                        className={`w-8 h-8 ${
                          star <= rateStars
                            ? 'text-[#C9A24B] fill-[#C9A24B]'
                            : 'text-[#98A2BF]'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleFinishRating}
                  className="w-full h-12 rounded-xl bg-[#5B7CF5] text-white font-bold text-sm flex items-center justify-center gap-2"
                >
                  <ThumbsUp className="w-4 h-4" />
                  <span>{t(lang, 'captain.cashCollectedConfirm')}</span>
                </button>
              </div>
            </>
          ) : (
            <div className="text-center py-6 space-y-3">
              <CheckCircle2 className="w-14 h-14 text-emerald-400 mx-auto" />
              <h3 className="text-lg font-bold text-white">यात्रा सफलतापूर्वक सम्पन्न भयो!</h3>
              <p className="text-xs text-[#98A2BF]">
                तपाईंको वालेट र आम्दानीमा रकम अपडेट गरिएको छ। अर्को यात्राको लागि तयार रहनुहोस्।
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
