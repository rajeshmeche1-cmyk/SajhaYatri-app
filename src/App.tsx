/**
 * SajhaYatri App — Unified Rider & Driver modes with instant top-left toggle.
 * Matches IMG_1050.jpeg (logo), IMG_1056.png (rider), IMG_1057.png (driver), and IMG_1058.png (drawer).
 */
import React, { useState, useEffect, useRef } from 'react';
import type { Captain, AppConfig, LiveLocation, RideRequest, Trip, Place } from './shared/types';
import { DriverStatus, Language, TripStatus, UserRole, VehicleType, PaymentMethod } from './shared/enums';
import { DEFAULT_APP_CONFIG, DEMO_PLACES } from './shared/config';
import { api } from './services/MockApi';
import { DeviceLocationTracker } from './services/locationTrackerImpl';
import { Logo } from './components/Logo';

import { Navbar } from './components/Navbar';
import { Drawer, type ScreenId } from './components/Drawer';
import { AuthScreen } from './screens/AuthScreen';
import { HomeScreen } from './screens/HomeScreen';
import { RiderBookingScreen } from './screens/RiderBookingScreen';
import { EarningsScreen } from './screens/EarningsScreen';
import { WalletScreen } from './screens/WalletScreen';
import { TripHistoryScreen } from './screens/TripHistoryScreen';
import { DocumentsScreen } from './screens/DocumentsScreen';
import { SafetyCenterScreen } from './screens/SafetyCenterScreen';
import { SupportScreen } from './screens/SupportScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { MapView } from './components/MapView';

import {
  Maximize2, Smartphone, Wifi, Battery, Signal, Home, Map,
  DollarSign, Wallet, ShieldAlert, History, Check, X, Banknote
} from 'lucide-react';

export default function App() {
  const [captainId, setCaptainId] = useState<string | null>('cpt-kathmandu-01');
  const [captain, setCaptain] = useState<Captain | null>(null);
  const [config, setConfig] = useState<AppConfig>(DEFAULT_APP_CONFIG);
  const [lang, setLang] = useState<Language>(Language.NE);
  const [activeScreen, setActiveScreen] = useState<ScreenId | 'notifications' | 'live_map'>('home');
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Top Left Corner Mode: 'driver' (Captain) or 'rider'
  const [currentMode, setCurrentMode] = useState<'rider' | 'driver'>('driver');

  // Device view switcher (iPhone 16 Pro / Pixel / Fullscreen)
  const [deviceFrame, setDeviceFrame] = useState<'ios' | 'android' | 'fullscreen'>('ios');
  const [isDarkTheme, setIsDarkTheme] = useState(true);

  // Payment picker modal state
  const [paymentPickerOpen, setPaymentPickerOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>(PaymentMethod.CASH);

  // Live Location & Tracking
  const [driverLocation, setDriverLocation] = useState<LiveLocation | null>(null);
  const [demoMode, setDemoMode] = useState(true);

  // Ride and Trip state
  const [activeRequest, setActiveRequest] = useState<RideRequest | null>(null);
  const [activeTrip, setActiveTrip] = useState<Trip | null>(null);
  const [unreadNotifsCount, setUnreadNotifsCount] = useState(2);

  const trackerRef = useRef<DeviceLocationTracker | null>(null);
  const stopTrackerRef = useRef<(() => void) | null>(null);

  // 1. Subscribe to AppConfig
  useEffect(() => {
    const unsub = api.subscribeConfig((newConfig) => {
      setConfig(newConfig);
      setDemoMode(newConfig.featureFlags.demoMode);
    });
    return unsub;
  }, []);

  // 2. Fetch Captain profile
  const fetchCaptain = async () => {
    if (!captainId) return;
    try {
      const c = await api.getCaptain(captainId);
      setCaptain(c);
      setLang(c.language || Language.NE);
    } catch {
      // fallback
    }
  };

  useEffect(() => {
    fetchCaptain();
  }, [captainId]);

  // 3. Location Tracker initialization
  useEffect(() => {
    if (stopTrackerRef.current) {
      stopTrackerRef.current();
    }

    const tracker = new DeviceLocationTracker();
    trackerRef.current = tracker;

    const simStop = tracker.simulate(
      [DEMO_PLACES.thamel, DEMO_PLACES.baneshwor, DEMO_PLACES.airport],
      7.5,
      (loc) => {
        const live: LiveLocation = {
          ...loc,
          userId: captainId || 'cpt-demo',
          role: UserRole.CAPTAIN,
        };
        setDriverLocation(live);
        if (captain?.driverStatus === DriverStatus.ONLINE) {
          api.publishLocation(live);
        }
      },
    );
    stopTrackerRef.current = simStop;

    return () => {
      if (stopTrackerRef.current) stopTrackerRef.current();
    };
  }, [captainId, captain?.driverStatus]);

  // 4. Subscribe to Incoming Offers
  useEffect(() => {
    if (!captainId) return;
    const unsub = api.subscribeOffers(captainId, (req) => {
      setActiveRequest(req);
    });
    return unsub;
  }, [captainId]);

  // 5. Subscribe to Notifications
  useEffect(() => {
    if (!captainId) return;
    const unsub = api.subscribeNotifications(captainId, (list) => {
      setUnreadNotifsCount(list.filter((n) => !n.read).length);
    });
    return unsub;
  }, [captainId]);

  // Handlers
  const handleToggleDriverStatus = async () => {
    if (!captain) return;
    const nextStatus =
      captain.driverStatus === DriverStatus.ONLINE
        ? DriverStatus.OFFLINE
        : DriverStatus.ONLINE;

    await api.setDriverStatus(captain.id, nextStatus);
    setCaptain({ ...captain, driverStatus: nextStatus });
  };

  const handleSimulateRequest = () => {
    if (!captain) return;
    api.simulateOfferForCaptain(captain.id);
  };

  const handleRiderBookRide = async (pickup: Place, drop: Place, vehicle: VehicleType) => {
    if (!captain) return;
    // Create ride request
    const req = await api.createRideRequest({
      riderId: 'rider-01',
      vehicleType: vehicle,
      pickup,
      drop,
      stops: [],
      paymentMethod: selectedPayment,
      fareEstimate: {
        baseFare: 30,
        distanceFare: 120,
        timeFare: 16,
        waitingFare: 0,
        nightCharge: 0,
        peakMultiplier: 1.25,
        promoDiscount: 0,
        total: 210,
        currency: 'NPR',
      },
    });

    // Switch to driver mode and pop up incoming request immediately
    setCurrentMode('driver');
    setActiveScreen('home');
    api.simulateOfferForCaptain(captain.id, {
      pickup,
      drop,
      vehicleType: vehicle,
      paymentMethod: selectedPayment,
    });
  };

  const handleAcceptOffer = async (reqId: string) => {
    if (!captain) return;
    try {
      const trip = await api.acceptRequest(reqId, captain.id);
      setActiveRequest(null);
      setActiveTrip(trip);
      setCaptain({ ...captain, driverStatus: DriverStatus.ON_TRIP });
    } catch {
      // ignore
    }
  };

  const handleDeclineOffer = async (reqId: string) => {
    if (!captain) return;
    await api.declineRequest(reqId, captain.id);
    setActiveRequest(null);
  };

  const handleUpdateTripStatus = async (to: TripStatus, extra?: { cancelReason?: string }) => {
    if (!activeTrip) return;
    const updated = await api.updateTripStatus(activeTrip.id, to, extra);
    setActiveTrip(updated);

    if (to === TripStatus.COMPLETED || to.startsWith('cancelled')) {
      if (captain) {
        setCaptain({ ...captain, driverStatus: DriverStatus.ONLINE });
        await fetchCaptain();
      }
    }
  };

  const handleVerifyOtp = async (otp: string) => {
    if (!activeTrip) return false;
    const valid = await api.verifyStartOtp(activeTrip.id, otp);
    if (valid) {
      const refreshed = await api.getTrip(activeTrip.id);
      setActiveTrip(refreshed);
    }
    return valid;
  };

  const handleCompleteTrip = async (final: {
    distanceMeters: number;
    durationSeconds: number;
    waitingSeconds: number;
  }) => {
    if (!activeTrip) return;
    const completed = await api.completeTrip(activeTrip.id, final);
    setActiveTrip(completed);
    await fetchCaptain();
  };

  const handleRateRider = async (stars: number, comment?: string) => {
    if (!activeTrip) return;
    await api.rateTrip(activeTrip.id, 'captain', stars, comment);
    setTimeout(() => {
      setActiveTrip(null);
      if (captain) setCaptain({ ...captain, driverStatus: DriverStatus.ONLINE });
    }, 1200);
  };

  const handleToggleTheme = () => {
    const next = !isDarkTheme;
    setIsDarkTheme(next);
    document.documentElement.setAttribute('data-theme', next ? 'dark' : 'light');
  };

  const handleSignOut = async () => {
    await api.signOut();
    setCaptainId(null);
    setCaptain(null);
  };

  if (!captainId || !captain) {
    return (
      <AuthScreen
        lang={lang}
        onLanguageChange={setLang}
        onLoginSuccess={(id) => setCaptainId(id)}
      />
    );
  }

  const isFullscreen = deviceFrame === 'fullscreen';

  return (
    <div className="min-h-screen bg-[#070b14] flex flex-col items-center select-none text-white font-sans antialiased">
      {/* Top Device Toolbar */}
      <div className="w-full bg-[#0a101d] border-b border-[#1b253b] px-4 py-2 flex items-center justify-between z-50">
        <div className="flex items-center gap-2">
          <Logo size="xs" showTagline={false} />
          <span className="text-xs font-bold text-white hidden sm:inline">
            SajhaYatri ({currentMode === 'driver' ? 'Captain' : 'Rider'})
          </span>
        </div>

        {/* Device Switcher Segmented Control */}
        <div className="flex items-center gap-1 bg-[#131d31] p-1 rounded-xl border border-[#233256]">
          <button
            onClick={() => setDeviceFrame('ios')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              deviceFrame === 'ios'
                ? 'bg-[#1e2d4d] text-white shadow-xs'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            <span> iOS (iPhone 16 Pro)</span>
          </button>

          <button
            onClick={() => setDeviceFrame('android')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              deviceFrame === 'android'
                ? 'bg-[#1e2d4d] text-white shadow-xs'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            <span>Android (Pixel)</span>
          </button>

          <button
            onClick={() => setDeviceFrame('fullscreen')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              deviceFrame === 'fullscreen'
                ? 'bg-[#2563eb] text-white shadow-xs'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Fullscreen</span>
          </button>
        </div>

        {/* Green Online status dot on far right */}
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] shadow-xs shadow-emerald-500/50" />
        </div>
      </div>

      {/* Main Viewport Container */}
      <div
        className={`w-full flex-1 flex flex-col justify-start items-center transition-all ${
          isFullscreen ? 'max-w-none' : 'p-0 sm:py-4'
        }`}
      >
        <div
          className={`w-full bg-[#0b1120] flex flex-col relative overflow-hidden transition-all ${
            isFullscreen
              ? 'max-w-md min-h-[calc(100vh-49px)] border-x border-[#1b253b]'
              : 'max-w-md min-h-[820px] rounded-none sm:rounded-[42px] border-x sm:border border-[#1f2b48] shadow-2xl ring-1 sm:ring-8 ring-black/40'
          }`}
        >
          {/* iOS Status Bar */}
          <div className="pt-2 px-6 pb-1 bg-[#0e1628] flex items-center justify-between text-xs font-semibold text-white">
            <span className="font-bold tracking-tight">8:23</span>
            <div className="w-24 h-4 bg-black rounded-full mx-auto hidden sm:block" />
            <div className="flex items-center gap-1.5 text-white">
              <Signal className="w-3.5 h-3.5" />
              <Wifi className="w-3.5 h-3.5" />
              <Battery className="w-4 h-4" />
            </div>
          </div>

          {/* Navigation Bar with Rider/Driver tap in left top corner */}
          <Navbar
            captain={captain}
            currentMode={currentMode}
            unreadNotifsCount={unreadNotifsCount}
            onOpenDrawer={() => setDrawerOpen(true)}
            onOpenNotifications={() => setActiveScreen('notifications')}
            onToggleMode={(m) => {
              setCurrentMode(m);
              setActiveScreen('home');
            }}
            onOpenPaymentPicker={() => setPaymentPickerOpen(true)}
            onToggleTheme={handleToggleTheme}
            isDarkTheme={isDarkTheme}
          />

          {/* Slide-out Navigation Drawer */}
          <Drawer
            isOpen={drawerOpen}
            activeScreen={activeScreen === 'notifications' || activeScreen === 'live_map' ? 'home' : activeScreen}
            captain={captain}
            lang={lang}
            onSelectScreen={(s) => setActiveScreen(s)}
            onClose={() => setDrawerOpen(false)}
            onSignOut={handleSignOut}
            onSelectMode={(m) => setCurrentMode(m)}
          />

          {/* Main App Screens */}
          <main className="flex-1 flex flex-col overflow-hidden relative">
            {activeScreen === 'home' && (
              currentMode === 'driver' ? (
                /* Driver Mode Dashboard (IMG_1057.png) */
                <HomeScreen
                  captain={captain}
                  config={config}
                  driverLocation={driverLocation}
                  activeRequest={activeRequest}
                  activeTrip={activeTrip}
                  demoMode={demoMode}
                  lang={lang}
                  onToggleDriverStatus={handleToggleDriverStatus}
                  onSimulateRequest={handleSimulateRequest}
                  onAcceptOffer={handleAcceptOffer}
                  onDeclineOffer={handleDeclineOffer}
                  onUpdateTripStatus={handleUpdateTripStatus}
                  onVerifyOtp={handleVerifyOtp}
                  onCompleteTrip={handleCompleteTrip}
                  onRateRider={handleRateRider}
                  onNavigateToWallet={() => setActiveScreen('wallet')}
                  onNavigateToDocuments={() => setActiveScreen('documents')}
                />
              ) : (
                /* Rider Mode Booking Screen (IMG_1056.png) */
                <RiderBookingScreen
                  config={config}
                  lang={lang}
                  onBookRide={handleRiderBookRide}
                  onOpenLiveMap={() => setActiveScreen('live_map')}
                />
              )
            )}

            {activeScreen === 'live_map' && (
              <div className="flex-1 flex flex-col relative h-full">
                <MapView
                  driverLocation={driverLocation}
                  pickup={activeTrip ? activeTrip.pickup : activeRequest ? activeRequest.pickup : null}
                  drop={activeTrip ? activeTrip.drop : activeRequest ? activeRequest.drop : null}
                  customerLiveLocation={activeTrip ? activeTrip.pickup.latLng : null}
                  showHotspots={true}
                  className="flex-1"
                />
              </div>
            )}

            {activeScreen === 'earnings' && (
              <EarningsScreen captain={captain} config={config} lang={lang} />
            )}

            {activeScreen === 'wallet' && (
              <WalletScreen
                captain={captain}
                config={config}
                lang={lang}
                onRefreshCaptain={fetchCaptain}
              />
            )}

            {activeScreen === 'history' && (
              <TripHistoryScreen captainId={captain.id} config={config} lang={lang} />
            )}

            {activeScreen === 'documents' && (
              <DocumentsScreen
                captain={captain}
                config={config}
                lang={lang}
                onRefreshCaptain={fetchCaptain}
              />
            )}

            {activeScreen === 'safety' && (
              <SafetyCenterScreen
                captain={captain}
                lang={lang}
                onRefreshCaptain={fetchCaptain}
              />
            )}

            {activeScreen === 'support' && (
              <SupportScreen captain={captain} lang={lang} />
            )}

            {activeScreen === 'settings' && (
              <SettingsScreen
                captain={captain}
                config={config}
                lang={lang}
                onLanguageChange={setLang}
                onSignOut={handleSignOut}
              />
            )}

            {activeScreen === 'notifications' && (
              <NotificationsScreen captainId={captain.id} lang={lang} />
            )}
          </main>

          {/* Bottom Navigation Bar with All Working Taps */}
          <nav className="bg-[#0e1628] border-t border-[#1f2b48] px-2 py-2 flex items-center justify-around z-30 select-none">
            {/* 1. Home tab */}
            <button
              onClick={() => setActiveScreen('home')}
              className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all ${
                activeScreen === 'home'
                  ? 'text-[#3b82f6] font-bold'
                  : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              <Home className="w-5 h-5" />
              <span className="text-[10px]">
                {currentMode === 'driver' ? 'Dashboard' : 'Ride'}
              </span>
            </button>

            {/* 2. Live Map tab */}
            <button
              onClick={() => setActiveScreen('live_map')}
              className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all ${
                activeScreen === 'live_map'
                  ? 'text-[#3b82f6] font-bold'
                  : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              <Map className="w-5 h-5" />
              <span className="text-[10px]">Live Map</span>
            </button>

            {/* 3. Earnings / Dues tab */}
            <button
              onClick={() => setActiveScreen(currentMode === 'driver' ? 'earnings' : 'wallet')}
              className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all ${
                activeScreen === 'earnings' || activeScreen === 'wallet'
                  ? 'text-[#3b82f6] font-bold'
                  : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              {currentMode === 'driver' ? (
                <DollarSign className="w-5 h-5" />
              ) : (
                <Wallet className="w-5 h-5" />
              )}
              <span className="text-[10px]">
                {currentMode === 'driver' ? 'Earnings' : 'Wallet'}
              </span>
            </button>

            {/* 4. Trip History tab */}
            <button
              onClick={() => setActiveScreen('history')}
              className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all ${
                activeScreen === 'history'
                  ? 'text-[#3b82f6] font-bold'
                  : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              <History className="w-5 h-5" />
              <span className="text-[10px]">History</span>
            </button>

            {/* 5. Safety SOS tab */}
            <button
              onClick={() => setActiveScreen('safety')}
              className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all ${
                activeScreen === 'safety'
                  ? 'text-[#ef4444] font-bold'
                  : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              <ShieldAlert className="w-5 h-5 text-rose-500" />
              <span className="text-[10px]">Safety</span>
            </button>
          </nav>

          {/* Payment Method Picker Modal */}
          {paymentPickerOpen && (
            <div className="fixed inset-0 z-1100 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="w-full max-w-sm bg-[#12192e] border border-[#1f2b48] rounded-3xl p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-[#1f2b48] pb-3">
                  <h3 className="font-bold text-sm text-white">भुक्तानी विधि छान्नुहोस् (Payment Method)</h3>
                  <button
                    onClick={() => setPaymentPickerOpen(false)}
                    className="w-7 h-7 rounded-full bg-[#1e293b] text-[#94a3b8] flex items-center justify-center"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2">
                  {[
                    { id: PaymentMethod.CASH, label: 'नगद भुक्तानी (Cash in Hand)', icon: '💵' },
                    { id: PaymentMethod.ESEWA, label: 'eSewa डिजिटल वालेट', icon: '🟢' },
                    { id: PaymentMethod.KHALTI, label: 'Khalti डिजिटल वालेट', icon: '🟣' },
                    { id: PaymentMethod.BANK, label: 'ConnectIPS / बैंक ट्रान्सफर', icon: '🏦' },
                  ].map((m) => (
                    <div
                      key={m.id}
                      onClick={() => {
                        setSelectedPayment(m.id as any);
                        setPaymentPickerOpen(false);
                      }}
                      className={`p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                        selectedPayment === m.id
                          ? 'bg-[#10b981]/20 border-[#10b981] text-white'
                          : 'bg-[#0b1222] border-[#1b2642] text-[#94a3b8] hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 text-xs font-bold">
                        <span className="text-base">{m.icon}</span>
                        <span>{m.label}</span>
                      </div>
                      {selectedPayment === m.id && (
                        <Check className="w-4 h-4 text-[#10b981]" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* iOS Bottom Indicator */}
          <div className="py-1 bg-[#0b1120] flex justify-center">
            <div className="w-32 h-1 bg-white/20 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
