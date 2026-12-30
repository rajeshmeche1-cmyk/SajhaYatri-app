import React, { useState } from 'react';
import type { Place, AppConfig, LatLng } from '../shared/types';
import { DEMO_PLACES } from '../shared/config';
import { calculateFare } from '../shared/utils/fare';
import { VehicleType, PaymentMethod, Language } from '../shared/enums';
import { formatNpr } from '../shared/i18n';
import {
  Zap, Calendar, Clock, Tag, Flame, Plus, ChevronRight,
  MapPin, Navigation, Info, TrendingDown, Check, Bike, Car, ShieldCheck
} from 'lucide-react';

interface RiderBookingScreenProps {
  config: AppConfig;
  lang: Language;
  onBookRide: (pickup: Place, drop: Place, vehicle: VehicleType) => void;
  onOpenLiveMap?: () => void;
}

export const RiderBookingScreen: React.FC<RiderBookingScreenProps> = ({
  config,
  lang,
  onBookRide,
  onOpenLiveMap,
}) => {
  const [activeTab, setActiveTab] = useState<'ride_now' | 'schedule'>('ride_now');
  const [meterType, setMeterType] = useState<'smart_meter' | 'name_price'>('smart_meter');
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleType>(VehicleType.BIKE);

  const [pickup, setPickup] = useState<Place>({
    latLng: DEMO_PLACES.thamel,
    addressText: 'Thamel Tourist Hub',
    landmark: 'Bhagwati Marg, Kathmandu',
  });

  const [drop, setDrop] = useState<Place>({
    latLng: DEMO_PLACES.airport,
    addressText: 'Tribhuvan International Airport (TIA Gate 1)',
    landmark: 'Domestic Terminal Departure',
  });

  const [stops, setStops] = useState<Place[]>([]);
  const [showLocationPicker, setShowLocationPicker] = useState<'pickup' | 'drop' | null>(null);

  // Fare estimate using SHARED calculateFare
  const fare = calculateFare({
    vehicleType: selectedVehicle,
    distanceMeters: 5600,
    durationSeconds: 960,
    hour: new Date().getHours(),
    peakMultiplier: 1.25,
  }, config);

  const handleAddStop = () => {
    if (stops.length < (config.maxStops || 2)) {
      setStops([
        ...stops,
        {
          latLng: DEMO_PLACES.baneshwor,
          addressText: 'New Baneshwor Chowk (Stop 1)',
          landmark: 'Near Eyeplex Mall',
        },
      ]);
    }
  };

  const samplePlaces = [
    { name: 'Thamel Tourist Hub', landmark: 'Chaksibari Marg', coords: DEMO_PLACES.thamel },
    { name: 'Tribhuvan International Airport (TIA Gate 1)', landmark: 'Ring Road', coords: DEMO_PLACES.airport },
    { name: 'Patan Durbar Square', landmark: 'Mangal Bazaar, Lalitpur', coords: DEMO_PLACES.patan },
    { name: 'New Baneshwor Chowk', landmark: 'Near Eyeplex Mall', coords: DEMO_PLACES.baneshwor },
    { name: 'Kalanki Chowk', landmark: 'Underpass, Kathmandu', coords: { lat: 27.6933, lng: 85.2818 } },
    { name: 'Boudhanath Stupa', landmark: 'Boudha, Kathmandu', coords: { lat: 27.7215, lng: 85.362 } },
  ];

  return (
    <div className="flex-1 flex flex-col bg-[#0b1120] text-white p-4 space-y-4 overflow-y-auto select-none pb-12">
      {/* 1. Location Inputs Card — exactly matching reference IMG_1056.png */}
      <div className="bg-[#12192e] border border-[#1f2b48] rounded-3xl p-5 shadow-2xl space-y-3 relative">
        {/* Top grey pill handle */}
        <div className="w-12 h-1 bg-[#233256] rounded-full mx-auto -mt-1 mb-2" />

        {/* Pickup Location Row */}
        <div
          onClick={() => setShowLocationPicker('pickup')}
          className="bg-[#0b1222] border border-[#1b2642] p-3.5 rounded-2xl flex items-center justify-between cursor-pointer hover:border-[#3b82f6]/60 transition-colors"
        >
          <div className="flex items-center gap-3">
            {/* Green target dot */}
            <div className="w-6 h-6 rounded-full bg-[#10b981]/20 border border-[#10b981] flex items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-full bg-[#10b981]" />
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold tracking-wider text-[#94a3b8]">
                PICKUP LOCATION
              </div>
              <div className="text-sm font-bold text-white mt-0.5">
                {pickup.addressText}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#64748b]" />
        </div>

        {/* Add Stop Button Pill */}
        <div className="flex justify-center -my-1 z-10 relative">
          <button
            onClick={handleAddStop}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1a2540] border border-[#233256] text-xs font-bold text-[#f59e0b] hover:bg-[#202e50] active:scale-95 transition-all shadow-md"
          >
            <Plus className="w-3.5 h-3.5 text-[#f59e0b]" />
            <span>+ Add Stop ({stops.length}/{config.maxStops || 2})</span>
          </button>
        </div>

        {/* Render Added Stops */}
        {stops.map((stop, i) => (
          <div
            key={i}
            className="bg-[#0b1222] border border-[#f59e0b]/40 p-3 rounded-2xl flex items-center justify-between"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-5 h-5 rounded-full bg-[#f59e0b]/20 text-[#f59e0b] flex items-center justify-center text-xs font-bold">
                {i + 1}
              </div>
              <div className="text-xs text-white font-medium">{stop.addressText}</div>
            </div>
            <button
              onClick={() => setStops(stops.filter((_, idx) => idx !== i))}
              className="text-xs text-rose-400 font-bold px-2"
            >
              हटाउनुहोस्
            </button>
          </div>
        ))}

        {/* Drop Location Row */}
        <div
          onClick={() => setShowLocationPicker('drop')}
          className="bg-[#0b1222] border border-[#1b2642] p-3.5 rounded-2xl flex items-center justify-between cursor-pointer hover:border-[#ef4444]/60 transition-colors"
        >
          <div className="flex items-center gap-3">
            {/* Red pin dot */}
            <div className="w-6 h-6 rounded-full bg-[#ef4444]/20 border border-[#ef4444] flex items-center justify-center">
              <MapPin className="w-3.5 h-3.5 text-[#ef4444]" />
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold tracking-wider text-[#94a3b8]">
                WHERE TO?
              </div>
              <div className="text-sm font-bold text-white mt-0.5 truncate max-w-[240px]">
                {drop.addressText}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#64748b]" />
        </div>
      </div>

      {/* 2. Action Tabs: Ride Now / Schedule Ahead — matching reference IMG_1056.png */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          onClick={() => setActiveTab('ride_now')}
          className={`h-13 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg ${
            activeTab === 'ride_now'
              ? 'bg-gradient-to-r from-[#2563eb] to-[#3b82f6] text-white shadow-blue-600/30 ring-2 ring-[#3b82f6]/40'
              : 'bg-[#12192e] border border-[#1f2b48] text-[#94a3b8] hover:text-white'
          }`}
        >
          <Zap className="w-4 h-4 fill-current" />
          <span>Ride Now</span>
        </button>

        <button
          onClick={() => setActiveTab('schedule')}
          className={`h-13 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
            activeTab === 'schedule'
              ? 'bg-gradient-to-r from-[#2563eb] to-[#3b82f6] text-white shadow-blue-600/30'
              : 'bg-[#12192e] border border-[#1f2b48] text-[#94a3b8] hover:text-white'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Schedule Ahead</span>
        </button>
      </div>

      {/* 3. Pricing Mechanism Cards — matching reference IMG_1056.png */}
      <div className="grid grid-cols-2 gap-2.5">
        {/* Card A: Fixed Smart Meter (Active) */}
        <button
          onClick={() => setMeterType('smart_meter')}
          className={`p-4 rounded-3xl text-left border transition-all relative ${
            meterType === 'smart_meter'
              ? 'bg-[#00c48c] border-[#00c48c] text-white shadow-xl shadow-emerald-950/40'
              : 'bg-[#12192e] border-[#1f2b48] text-[#94a3b8]'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <Clock className={`w-4 h-4 ${meterType === 'smart_meter' ? 'text-white' : 'text-[#94a3b8]'}`} />
            <span
              className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                meterType === 'smart_meter'
                  ? 'bg-white/20 text-white'
                  : 'bg-[#1f2b48] text-[#94a3b8]'
              }`}
            >
              Active
            </span>
          </div>
          <div className="font-extrabold text-sm leading-tight">
            Fixed Smart Meter
          </div>
        </button>

        {/* Card B: Name Your Price (Coming Soon) */}
        <button
          onClick={() => setMeterType('name_price')}
          className={`p-4 rounded-3xl text-left border transition-all relative ${
            meterType === 'name_price'
              ? 'bg-[#1e2d4d] border-[#3b82f6] text-white'
              : 'bg-[#12192e] border-[#1f2b48] text-[#94a3b8]'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <Tag className="w-4 h-4 text-[#94a3b8]" />
            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#423410]/70 border border-[#f59e0b]/40 text-[#f59e0b]">
              Coming soon
            </span>
          </div>
          <div className="font-extrabold text-sm leading-tight text-[#94a3b8]">
            Name Your Price
          </div>
        </button>
      </div>

      {/* Vehicle Type Selector (Bike vs Car) */}
      <div className="bg-[#12192e] border border-[#1f2b48] rounded-3xl p-3 flex gap-2">
        <button
          onClick={() => setSelectedVehicle(VehicleType.BIKE)}
          className={`flex-1 py-2.5 px-3 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold transition-all ${
            selectedVehicle === VehicleType.BIKE
              ? 'bg-[#3b82f6] text-white shadow-md'
              : 'text-[#94a3b8] hover:text-white'
          }`}
        >
          <Bike className="w-4 h-4" />
          <span>Bike (मोटरसाइकल) • रु {fare.total}</span>
        </button>

        <button
          onClick={() => setSelectedVehicle(VehicleType.CAR)}
          className={`flex-1 py-2.5 px-3 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold transition-all ${
            selectedVehicle === VehicleType.CAR
              ? 'bg-[#3b82f6] text-white shadow-md'
              : 'text-[#94a3b8] hover:text-white'
          }`}
        >
          <Car className="w-4 h-4" />
          <span>Car / Taxi • रु {Math.round(fare.total * 1.8)}</span>
        </button>
      </div>

      {/* 4. Peak Demand Adjustment Card — matching reference IMG_1056.png */}
      <div className="bg-[#1b1928] border border-[#78350f]/60 rounded-3xl p-4 shadow-xl space-y-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#f59e0b]/20 flex items-center justify-center text-[#f59e0b]">
              <Flame className="w-4 h-4 fill-current" />
            </div>
            <div>
              <div className="text-xs font-bold text-[#f59e0b]">
                Peak Demand Adjustment
              </div>
              <div className="text-[11px] text-[#94a3b8] mt-0.5">
                High rider demand near Thamel Tourist Hub (अधिकतम १.२५x)
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#78350f]/80 text-[#f59e0b] border border-[#f59e0b]/40">
              1.25x Max Cap
            </span>
            <span className="text-[10px] text-[#f59e0b] hover:underline cursor-pointer flex items-center gap-0.5">
              <span>Details</span>
              <Info className="w-3 h-3" />
            </span>
          </div>
        </div>

        {/* Expected Drop & Regular Fare Row */}
        <div className="pt-2 border-t border-[#3d2417] flex items-center justify-between text-[11px]">
          <div className="flex items-center gap-1 text-[#60a5fa]">
            <Clock className="w-3.5 h-3.5" />
            <span>Expected drop in ~8-12 mins</span>
          </div>

          <div className="flex items-center gap-1 text-[#10b981] font-semibold">
            <TrendingDown className="w-3.5 h-3.5" />
            <span>Regular ~रु 210</span>
          </div>
        </div>
      </div>

      {/* Big Action: Book Ride Now */}
      <button
        onClick={() => onBookRide(pickup, drop, selectedVehicle)}
        className="w-full h-14 rounded-2xl bg-gradient-to-r from-[#2563eb] to-[#3b82f6] hover:opacity-95 text-white font-extrabold text-base flex items-center justify-center gap-2 shadow-2xl shadow-blue-600/40 active:scale-98 transition-all"
      >
        <Zap className="w-5 h-5 fill-current" />
        <span>यात्रा अनुरोध गर्नुहोस् (Request Ride: {formatNpr(fare.total, lang)})</span>
      </button>

      {/* Location Picker Modal */}
      {showLocationPicker && (
        <div className="fixed inset-0 z-1100 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#12192e] border border-[#1f2b48] rounded-3xl p-5 shadow-2xl space-y-3">
            <h3 className="font-bold text-sm text-white">
              {showLocationPicker === 'pickup' ? 'पिकअप स्थान छान्नुहोस्' : 'गन्तव्य स्थान छान्नुहोस्'}
            </h3>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {samplePlaces.map((pl, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    const chosen = {
                      latLng: pl.coords,
                      addressText: pl.name,
                      landmark: pl.landmark,
                    };
                    if (showLocationPicker === 'pickup') setPickup(chosen);
                    else setDrop(chosen);
                    setShowLocationPicker(null);
                  }}
                  className="p-3 rounded-2xl bg-[#0b1222] border border-[#1b2642] hover:border-[#3b82f6] cursor-pointer"
                >
                  <div className="font-bold text-xs text-white">{pl.name}</div>
                  <div className="text-[11px] text-[#94a3b8]">{pl.landmark}</div>
                </div>
              ))}
            </div>
            <button
              onClick={() => setShowLocationPicker(null)}
              className="w-full h-10 rounded-xl bg-[#1a2540] text-xs font-bold text-white"
            >
              रद्द
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
