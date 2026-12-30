import React, { useState } from 'react';
import type { Captain, AppConfig, LiveLocation, RideRequest, Trip } from '../shared/types';
import { DriverStatus, Language, TripStatus } from '../shared/enums';
import { formatNpr } from '../shared/i18n';
import { goOnlineBlockers } from '../shared/utils/eligibility';
import { ActiveTripSheet } from '../components/ActiveTripSheet';
import { IncomingOfferModal } from '../components/IncomingOfferModal';
import { SosModal } from '../components/SosModal';
import { ChatModal } from '../components/ChatModal';
import { CallModal } from '../components/CallModal';
import { MapView } from '../components/MapView';
import {
  Power, Navigation, DollarSign, ShieldCheck, Check, Star,
  ArrowRight, Map, AlertCircle, ChevronRight, AlertTriangle
} from 'lucide-react';

interface HomeScreenProps {
  captain: Captain;
  config: AppConfig;
  driverLocation: LiveLocation | null;
  activeRequest: RideRequest | null;
  activeTrip: Trip | null;
  demoMode: boolean;
  lang: Language;
  onToggleDriverStatus: () => Promise<void>;
  onSimulateRequest: () => void;
  onAcceptOffer: (reqId: string) => Promise<void>;
  onDeclineOffer: (reqId: string) => Promise<void>;
  onUpdateTripStatus: (to: TripStatus, extra?: { cancelReason?: string }) => Promise<void>;
  onVerifyOtp: (otp: string) => Promise<boolean>;
  onCompleteTrip: (final: { distanceMeters: number; durationSeconds: number; waitingSeconds: number }) => Promise<void>;
  onRateRider: (stars: number, comment?: string) => Promise<void>;
  onNavigateToWallet: () => void;
  onNavigateToDocuments: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  captain,
  config,
  driverLocation,
  activeRequest,
  activeTrip,
  demoMode,
  lang,
  onToggleDriverStatus,
  onSimulateRequest,
  onAcceptOffer,
  onDeclineOffer,
  onUpdateTripStatus,
  onVerifyOtp,
  onCompleteTrip,
  onRateRider,
  onNavigateToWallet,
  onNavigateToDocuments,
}) => {
  const isOnline = captain.driverStatus === DriverStatus.ONLINE;
  const [earningsTab, setEarningsTab] = useState<'daily' | 'weekly'>('daily');
  const [showLiveMap, setShowLiveMap] = useState(false);

  // Modals state
  const [sosOpen, setSosOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [callOpen, setCallOpen] = useState(false);
  const [blockerModalOpen, setBlockerModalOpen] = useState(false);

  // Check blockers using goOnlineBlockers
  const blockers = goOnlineBlockers(captain, config);
  const isBlocked = blockers.length > 0;

  const handleToggleOnline = async () => {
    if (!isOnline && isBlocked) {
      setBlockerModalOpen(true);
      return;
    }
    await onToggleDriverStatus();
  };

  return (
    <div className="flex-1 flex flex-col bg-[#0b1120] text-white overflow-y-auto pb-10">
      {/* 1. Captain Profile Row — exactly matching reference IMG_1057.png */}
      <div className="px-4 py-3 bg-[#0d1527] border-b border-[#1b2642] flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Avatar with blue checkmark badge at bottom-right */}
          <div className="relative">
            <img
              src={captain.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160&auto=format&fit=crop&q=80'}
              alt={captain.name}
              className="w-13 h-13 rounded-full object-cover border-2 border-[#3b82f6] shadow-md"
            />
            {/* Blue verified checkmark icon badge */}
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#2563eb] border-2 border-[#0d1527] flex items-center justify-center text-white shadow-xs">
              <Check className="w-3 h-3 stroke-[3]" />
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-base tracking-tight">
                Bikash Shrestha
              </span>
              {/* Gold star rating pill */}
              <span className="flex items-center gap-1 bg-[#423410]/80 border border-[#f59e0b]/60 px-2 py-0.5 rounded-full text-[11px] font-bold text-[#f59e0b]">
                <Star className="w-3 h-3 fill-[#f59e0b]" />
                <span>4.94</span>
              </span>
            </div>

            <div className="flex items-center gap-2 mt-1">
              {/* Verified pill badge */}
              <span className="flex items-center gap-1 bg-[#09221b] border border-[#059669]/60 px-2 py-0.5 rounded-full text-[11px] font-semibold text-[#10b981]">
                <ShieldCheck className="w-3 h-3 text-[#10b981]" />
                <span>Verified</span>
              </span>
            </div>
          </div>
        </div>

        {/* Big Online/Offline Pill Button */}
        <button
          onClick={handleToggleOnline}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-sm tracking-wide shadow-lg transition-all active:scale-95 ${
            isOnline
              ? 'bg-[#00c48c] hover:bg-[#00b07e] text-white ring-4 ring-[#00c48c]/20'
              : 'bg-[#1e293b] hover:bg-[#334155] text-[#94a3b8] border border-[#334155]'
          }`}
        >
          <Power className="w-4 h-4 stroke-[2.5]" />
          <span>{isOnline ? 'ONLINE' : 'OFFLINE'}</span>
        </button>
      </div>

      {/* 2. Main Content Container */}
      <div className="p-4 space-y-4">
        {/* Toggle between Card View and Full GPS Map */}
        <div className="flex justify-end">
          <button
            onClick={() => setShowLiveMap(!showLiveMap)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#141e34] border border-[#233256] text-xs font-semibold text-[#94a3b8] hover:text-white transition-all shadow-xs"
          >
            <Map className="w-3.5 h-3.5 text-[#3b82f6]" />
            <span>{showLiveMap ? 'ड्यासबोर्ड कार्डहरू हेर्नुहोस्' : 'काठमाडौँ प्रत्यक्ष नक्सा (Live Map)'}</span>
          </button>
        </div>

        {showLiveMap ? (
          /* Live Interactive Map Box */
          <div className="h-[420px] rounded-3xl overflow-hidden border border-[#1f2b48] shadow-2xl relative">
            <MapView
              driverLocation={driverLocation}
              pickup={activeTrip ? activeTrip.pickup : activeRequest ? activeRequest.pickup : null}
              drop={activeTrip ? activeTrip.drop : activeRequest ? activeRequest.drop : null}
              customerLiveLocation={activeTrip ? activeTrip.pickup.latLng : null}
              showHotspots={isOnline && !activeTrip}
            />
          </div>
        ) : (
          <>
            {/* CARD 1: Searching for Nearby Rides — exactly matching reference IMG_1057.png */}
            <div className="bg-[#12192e] border border-[#1f2b48] rounded-3xl p-6 shadow-2xl text-center flex flex-col items-center">
              {/* Blue Circular Compass Radar Icon */}
              <div className="w-20 h-20 rounded-full bg-[#182647] border-2 border-[#2563eb] flex items-center justify-center shadow-lg shadow-blue-900/30 mb-4 relative">
                <div className="w-12 h-12 rounded-full bg-[#1e3a8a] flex items-center justify-center">
                  <Navigation className="w-6 h-6 text-[#60a5fa] fill-[#60a5fa] rotate-45" />
                </div>
                {isOnline && (
                  <div className="absolute inset-0 rounded-full border-2 border-[#3b82f6] animate-ping opacity-30" />
                )}
              </div>

              {/* Card Title */}
              <h2 className="text-xl font-bold text-white tracking-tight">
                Searching for Nearby Rides
              </h2>

              {/* Subtitle */}
              <p className="text-xs text-[#94a3b8] mt-1.5 max-w-xs leading-relaxed">
                Kathmandu Valley network active. Fixed Smart Meter fares applied.
              </p>

              {/* Big Vibrant Blue Action Button */}
              <button
                onClick={onSimulateRequest}
                className="w-full mt-6 h-13 rounded-2xl bg-gradient-to-r from-[#2563eb] to-[#3b82f6] hover:from-[#1d4ed8] hover:to-[#2563eb] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-xl shadow-blue-600/30 active:scale-98 transition-all"
              >
                <span>Simulate Incoming Rider Request</span>
                <ChevronRight className="w-4 h-4 stroke-[3]" />
              </button>
            </div>

            {/* CARD 2: Captain Earnings — exactly matching reference IMG_1057.png */}
            <div className="bg-[#12192e] border border-[#1f2b48] rounded-3xl p-5 shadow-2xl space-y-4">
              {/* Header row with Icon, Title, and Daily/Weekly Switcher */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#1c2b50] text-[#3b82f6] flex items-center justify-center border border-[#2b3d6e]">
                    <DollarSign className="w-5 h-5 stroke-[2.5]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-white tracking-tight leading-tight">
                      Captain Earnings
                    </h3>
                    <p className="text-[11px] text-[#94a3b8] mt-0.5">
                      दैनिक तथा साप्ताहिक आम्दानी विवरण
                    </p>
                  </div>
                </div>

                {/* Tab switch pills */}
                <div className="flex bg-[#0b1020] p-1 rounded-2xl border border-[#1f2b48]">
                  <button
                    onClick={() => setEarningsTab('daily')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      earningsTab === 'daily'
                        ? 'bg-[#3b82f6] text-white shadow-md'
                        : 'text-[#94a3b8] hover:text-white'
                    }`}
                  >
                    Daily (आज)
                  </button>
                  <button
                    onClick={() => setEarningsTab('weekly')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      earningsTab === 'weekly'
                        ? 'bg-[#3b82f6] text-white shadow-md'
                        : 'text-[#94a3b8] hover:text-white'
                    }`}
                  >
                    Weekly (हप्ता)
                  </button>
                </div>
              </div>

              {/* 3 Column Stat Cards */}
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                {/* 1. GROSS FARE */}
                <div className="bg-[#0b1222] border border-[#1b2642] p-3.5 rounded-2xl text-center space-y-1">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#94a3b8]">
                    GROSS FARE
                  </div>
                  <div className="text-base font-bold font-mono-num text-white">
                    {earningsTab === 'daily' ? 'रु 1,400' : 'रु 9,800'}
                  </div>
                </div>

                {/* 2. COMMISSION (10%) */}
                <div className="bg-[#0b1222] border border-[#1b2642] p-3.5 rounded-2xl text-center space-y-1">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#f59e0b]">
                    COMMISSION (10%)
                  </div>
                  <div className="text-base font-bold font-mono-num text-[#ef4444]">
                    {earningsTab === 'daily' ? '-रु 140' : '-रु 980'}
                  </div>
                </div>

                {/* 3. NET EARNING */}
                <div className="bg-[#0b1222] border border-[#1b2642] p-3.5 rounded-2xl text-center space-y-1">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#10b981]">
                    NET EARNING
                  </div>
                  <div className="text-base font-bold font-mono-num text-[#00c48c]">
                    {earningsTab === 'daily' ? 'रु 1,260' : 'रु 8,820'}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Active Trip Controller Sheet */}
      {activeTrip && (
        <ActiveTripSheet
          trip={activeTrip}
          config={config}
          driverLocation={driverLocation?.latLng}
          lang={lang}
          onUpdateStatus={onUpdateTripStatus}
          onVerifyOtp={onVerifyOtp}
          onCompleteTrip={onCompleteTrip}
          onRateRider={onRateRider}
          onOpenSos={() => setSosOpen(true)}
          onOpenChat={() => setChatOpen(true)}
          onOpenCall={() => setCallOpen(true)}
        />
      )}

      {/* Incoming Ride Offer Modal */}
      {activeRequest && !activeTrip && (
        <IncomingOfferModal
          request={activeRequest}
          config={config}
          driverLocation={driverLocation?.latLng}
          lang={lang}
          onAccept={onAcceptOffer}
          onDecline={onDeclineOffer}
        />
      )}

      {/* SOS Emergency Modal */}
      {sosOpen && (
        <SosModal
          tripId={activeTrip?.id}
          captainId={captain.id}
          location={driverLocation?.latLng || { lat: 27.7172, lng: 85.324 }}
          lang={lang}
          onClose={() => setSosOpen(false)}
        />
      )}

      {/* Chat Modal */}
      {chatOpen && (
        <ChatModal
          riderName="सिता शर्मा (Sita Sharma)"
          lang={lang}
          onClose={() => setChatOpen(false)}
        />
      )}

      {/* Masked Call Modal */}
      {callOpen && (
        <CallModal
          riderName="सिता शर्मा (Sita Sharma)"
          lang={lang}
          onClose={() => setCallOpen(false)}
        />
      )}

      {/* Blocker Modal */}
      {blockerModalOpen && (
        <div className="fixed inset-0 z-1100 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#161B2E] border border-[#2A3152] rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-rose-500/20 text-rose-500 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">अनलाइन हुन नमिल्ने कारणहरू</h3>
                <p className="text-xs text-[#98A2BF]">साझायात्री सुरक्षा र कानुनी मापदण्ड</p>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              {blockers.map((blockerKey, idx) => (
                <div key={idx} className="bg-[#1E2440] p-4 rounded-2xl border border-[#2A3152] space-y-2">
                  <div className="font-bold text-sm text-rose-400">
                    {blockerKey === 'dues_limit'
                      ? 'कमिसन बाँकी रकम सीमा नाघ्यो'
                      : blockerKey === 'not_verified'
                      ? 'कागजात प्रमाणीकरण पेन्डिङ'
                      : blockerKey}
                  </div>
                  <div className="text-xs text-[#98A2BF]">
                    {blockerKey === 'dues_limit'
                      ? `तपाईंको बाँकी रकम ${formatNpr(captain.duesOwed, lang)} पुगेको छ। कृपया कमिसन चुक्ता गर्नुहोस्।`
                      : 'सवारी अनुमतिपत्र वा ब्लुबुक समीक्षामा छ।'}
                  </div>
                  <button
                    onClick={() => {
                      setBlockerModalOpen(false);
                      if (blockerKey === 'dues_limit') onNavigateToWallet();
                      else onNavigateToDocuments();
                    }}
                    className="w-full h-10 rounded-xl bg-[#3b82f6] text-white font-bold text-xs mt-1"
                  >
                    {blockerKey === 'dues_limit' ? 'कमिसन भुक्तानी गर्नुहोस्' : 'कागजात हेर्नुहोस्'}
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={() => setBlockerModalOpen(false)}
              className="w-full h-12 rounded-xl bg-[#0B1020] border border-[#2A3152] text-white font-bold text-xs"
            >
              बन्द गर्नुहोस्
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
