import React, { useState, useEffect } from 'react';
import type { Trip, AppConfig } from '../shared/types';
import { TripStatus, Language } from '../shared/enums';
import { api } from '../services/MockApi';
import { formatNpr, t } from '../shared/i18n';
import {
  History, Calendar, MapPin, ChevronRight, Download, Star, CheckCircle,
  X, Banknote, ShieldCheck
} from 'lucide-react';

interface TripHistoryScreenProps {
  captainId: string;
  config: AppConfig;
  lang: Language;
}

export const TripHistoryScreen: React.FC<TripHistoryScreenProps> = ({ captainId, config, lang }) => {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [filter, setFilter] = useState<'all' | 'completed' | 'cancelled'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrips = async () => {
      setLoading(true);
      try {
        const list = await api.listTrips({ captainId });
        setTrips(list);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    fetchTrips();
  }, [captainId]);

  const filteredTrips = trips.filter((t) => {
    if (filter === 'completed') return t.status === TripStatus.COMPLETED;
    if (filter === 'cancelled') return t.status.startsWith('cancelled');
    return true;
  });

  return (
    <div className="flex-1 overflow-y-auto bg-[#0B1020] text-white p-4 space-y-4 max-w-lg mx-auto w-full pb-10">
      {/* Filter Tabs */}
      <div className="flex bg-[#161B2E] p-1.5 rounded-2xl border border-[#2A3152]">
        <button
          onClick={() => setFilter('all')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
            filter === 'all' ? 'bg-[#5B7CF5] text-white' : 'text-[#98A2BF]'
          }`}
        >
          सबै यात्राहरू ({trips.length})
        </button>
        <button
          onClick={() => setFilter('completed')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
            filter === 'completed' ? 'bg-[#5B7CF5] text-white' : 'text-[#98A2BF]'
          }`}
        >
          सम्पन्न
        </button>
        <button
          onClick={() => setFilter('cancelled')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
            filter === 'cancelled' ? 'bg-[#5B7CF5] text-white' : 'text-[#98A2BF]'
          }`}
        >
          रद्द भएका
        </button>
      </div>

      {/* Trips List */}
      <div className="space-y-3">
        {filteredTrips.map((trip) => (
          <div
            key={trip.id}
            onClick={() => setSelectedTrip(trip)}
            className="bg-[#161B2E] hover:bg-[#1E2440] p-4 rounded-3xl border border-[#2A3152] transition-colors cursor-pointer space-y-3 shadow-lg"
          >
            <div className="flex items-center justify-between border-b border-[#2A3152] pb-2.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white uppercase">
                  #{trip.id.substring(0, 10).toUpperCase()}
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-bold">
                  {trip.status === TripStatus.COMPLETED ? 'सम्पन्न' : trip.status}
                </span>
              </div>
              <span className="text-sm font-bold font-mono-num text-emerald-400">
                {formatNpr(trip.captainNet, lang)} खुद
              </span>
            </div>

            {/* Route summary */}
            <div className="space-y-1.5 text-xs">
              <div className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">P:</span>
                <span className="text-[#C8D0DC] truncate">{trip.pickup.addressText}</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-rose-400 font-bold">D:</span>
                <span className="text-[#C8D0DC] truncate">{trip.drop.addressText}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1 text-[11px] text-[#98A2BF]">
              <span>{new Date(trip.createdAt).toLocaleDateString()}</span>
              <div className="flex items-center gap-1 font-semibold text-[#5B7CF5]">
                <span>रसिद हेर्नुहोस् (Receipt)</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Receipt & Details Modal */}
      {selectedTrip && (
        <div className="fixed inset-0 z-1100 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#161B2E] border border-[#2A3152] rounded-3xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#2A3152] pb-3">
              <div>
                <h3 className="font-bold text-base text-white">डिजिटल यात्रा रसिद</h3>
                <span className="text-[11px] text-[#98A2BF]">सवारी: {selectedTrip.vehicleType.toUpperCase()}</span>
              </div>
              <button
                onClick={() => setSelectedTrip(null)}
                className="w-8 h-8 rounded-full bg-[#1E2440] text-[#98A2BF] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Fare Breakdown Table */}
            <div className="bg-[#10162B] p-4 rounded-2xl border border-[#2A3152] space-y-2 text-xs">
              <div className="flex justify-between text-[#98A2BF]">
                <span>आधार भाडा (Base Fare):</span>
                <span className="font-mono-num text-white">{formatNpr(selectedTrip.fare.baseFare, lang)}</span>
              </div>
              <div className="flex justify-between text-[#98A2BF]">
                <span>दूरी भाडा (Distance Fare):</span>
                <span className="font-mono-num text-white">{formatNpr(selectedTrip.fare.distanceFare, lang)}</span>
              </div>
              <div className="flex justify-between text-[#98A2BF]">
                <span>समय भाडा (Time Fare):</span>
                <span className="font-mono-num text-white">{formatNpr(selectedTrip.fare.timeFare, lang)}</span>
              </div>
              {selectedTrip.fare.nightCharge > 0 && (
                <div className="flex justify-between text-[#98A2BF]">
                  <span>रात्रिकालीन शुल्क:</span>
                  <span className="font-mono-num text-white">{formatNpr(selectedTrip.fare.nightCharge, lang)}</span>
                </div>
              )}
              <div className="border-t border-[#2A3152] pt-2 flex justify-between font-bold text-sm text-white">
                <span>कुल संकलन (Gross Fare):</span>
                <span className="font-mono-num">{formatNpr(selectedTrip.fare.total, lang)}</span>
              </div>
              <div className="flex justify-between text-rose-400 font-semibold">
                <span>साझायात्री कमिसन ({config.commissionPercent}%):</span>
                <span className="font-mono-num">-{formatNpr(selectedTrip.commissionAmount, lang)}</span>
              </div>
              <div className="border-t border-[#2A3152] pt-2 flex justify-between font-extrabold text-base text-emerald-400">
                <span>चालक खुद आम्दानी (Captain Net):</span>
                <span className="font-mono-num">{formatNpr(selectedTrip.captainNet, lang)}</span>
              </div>
            </div>

            {/* Route GPS Points & Stats */}
            <div className="bg-[#1E2440] p-4 rounded-2xl border border-[#2A3152] text-xs space-y-2">
              <div className="font-bold text-white">यात्रा विवरण (Telemetry Log):</div>
              <div className="flex justify-between text-[#98A2BF]">
                <span>मापन दूरी (GPS):</span>
                <span className="font-mono-num text-white">{(selectedTrip.distanceMeters / 1000).toFixed(2)} km</span>
              </div>
              <div className="flex justify-between text-[#98A2BF]">
                <span>यात्रा समय:</span>
                <span className="font-mono-num text-white">{Math.round(selectedTrip.durationSeconds / 60)} मिनेट</span>
              </div>
              <div className="flex justify-between text-[#98A2BF]">
                <span>सुरु कोड (OTP):</span>
                <span className="font-mono-num text-white">{selectedTrip.startOtp}</span>
              </div>
              <div className="flex justify-between text-[#98A2BF]">
                <span>भुक्तानी विधि:</span>
                <span className="font-bold uppercase text-white">{selectedTrip.paymentMethod}</span>
              </div>
            </div>

            <button
              onClick={() => {
                window.print();
              }}
              className="w-full h-12 rounded-xl bg-[#5B7CF5] text-white font-bold text-xs flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>रसिद डाउनलोड / प्रिन्ट गर्नुहोस् (Download PDF)</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
