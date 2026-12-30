import React, { useState, useEffect } from 'react';
import type { Captain, EarningSummary, AppConfig } from '../shared/types';
import { Language } from '../shared/enums';
import { api } from '../services/MockApi';
import { formatNpr, t } from '../shared/i18n';
import {
  Calendar, TrendingUp, DollarSign, Clock, Award, Banknote,
  Smartphone, ChevronRight, BarChart2
} from 'lucide-react';

interface EarningsScreenProps {
  captain: Captain;
  config: AppConfig;
  lang: Language;
}

export const EarningsScreen: React.FC<EarningsScreenProps> = ({ captain, config, lang }) => {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [summary, setSummary] = useState<EarningSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEarnings = async () => {
      setLoading(true);
      try {
        const res = await api.getEarnings(captain.id, period);
        setSummary(res);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    fetchEarnings();
  }, [captain.id, period]);

  // Demo bar chart data
  const chartBars = period === 'daily'
    ? [
        { label: '६-९ बिहान', amount: 320, height: 45 },
        { label: '९-१२ दिउँसो', amount: 480, height: 75 },
        { label: '१२-३ दिउँसो', amount: 240, height: 35 },
        { label: '३-६ साँझ', amount: 620, height: 95 },
        { label: '६-९ राति', amount: 510, height: 80 },
      ]
    : period === 'weekly'
    ? [
        { label: 'आइत', amount: 1200, height: 60 },
        { label: 'सोम', amount: 1450, height: 75 },
        { label: 'मङ्गल', amount: 1100, height: 55 },
        { label: 'बुध', amount: 1600, height: 85 },
        { label: 'बिही', amount: 1850, height: 95 },
        { label: 'शुक्र', amount: 2100, height: 100 },
        { label: 'शनि', amount: 950, height: 50 },
      ]
    : [
        { label: 'हप्ता १', amount: 9400, height: 75 },
        { label: 'हप्ता २', amount: 11200, height: 88 },
        { label: 'हप्ता ३', amount: 8900, height: 68 },
        { label: 'हप्ता ४', amount: 12400, height: 98 },
      ];

  return (
    <div className="flex-1 overflow-y-auto bg-[#0B1020] text-white p-4 space-y-5 max-w-lg mx-auto w-full pb-10">
      {/* Period Tab Switcher */}
      <div className="flex bg-[#161B2E] p-1.5 rounded-2xl border border-[#2A3152]">
        <button
          onClick={() => setPeriod('daily')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
            period === 'daily'
              ? 'bg-[#5B7CF5] text-white shadow-md'
              : 'text-[#98A2BF] hover:text-white'
          }`}
        >
          {t(lang, 'common.today')} (दैनिक)
        </button>
        <button
          onClick={() => setPeriod('weekly')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
            period === 'weekly'
              ? 'bg-[#5B7CF5] text-white shadow-md'
              : 'text-[#98A2BF] hover:text-white'
          }`}
        >
          {t(lang, 'common.week')} (साप्ताहिक)
        </button>
        <button
          onClick={() => setPeriod('monthly')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
            period === 'monthly'
              ? 'bg-[#5B7CF5] text-white shadow-md'
              : 'text-[#98A2BF] hover:text-white'
          }`}
        >
          {t(lang, 'common.month')} (मासिक)
        </button>
      </div>

      {/* Main Net Earnings Card */}
      <div className="bg-gradient-to-br from-[#0A1F4D] to-[#161B2E] p-6 rounded-3xl border border-[#5B7CF5]/50 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-36 h-36 bg-[#5B7CF5]/10 rounded-full blur-2xl" />

        <div className="flex items-center justify-between text-xs text-[#98A2BF] font-semibold">
          <span>{t(lang, 'trip.net')} (तपाईंको कुल खुद आम्दानी)</span>
          <span className="flex items-center gap-1 text-emerald-400">
            <TrendingUp className="w-4 h-4" />
            +१२% वृद्धि
          </span>
        </div>

        <div className="text-4xl font-extrabold font-mono-num text-white mt-2">
          {summary ? formatNpr(summary.netEarning, lang) : '…'}
        </div>

        {/* Breakdown bar: Gross vs Commission vs Bonus */}
        <div className="mt-5 pt-4 border-t border-[#2A3152] grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="text-[10px] uppercase font-bold text-[#98A2BF]">
              {t(lang, 'trip.gross')}
            </div>
            <div className="text-sm font-bold font-mono-num text-white mt-0.5">
              {summary ? formatNpr(summary.grossFare, lang) : '…'}
            </div>
          </div>

          <div>
            <div className="text-[10px] uppercase font-bold text-rose-400">
              {t(lang, 'trip.commission')} ({config.commissionPercent}%)
            </div>
            <div className="text-sm font-bold font-mono-num text-rose-400 mt-0.5">
              -{summary ? formatNpr(summary.commission, lang) : '…'}
            </div>
          </div>

          <div>
            <div className="text-[10px] uppercase font-bold text-[#C9A24B]">
              बोनस र इन्सेन्टिभ
            </div>
            <div className="text-sm font-bold font-mono-num text-[#C9A24B] mt-0.5">
              +{summary ? formatNpr(summary.bonuses, lang) : '…'}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Bar Chart Representation */}
      <div className="bg-[#161B2E] p-5 rounded-3xl border border-[#2A3152] space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-[#5B7CF5]" />
            <h3 className="font-bold text-sm text-white">आम्दानी विवरण विश्लेषण</h3>
          </div>
          <span className="text-[11px] text-[#98A2BF]">समय अनुसार</span>
        </div>

        {/* Visual Columns */}
        <div className="h-36 flex items-end justify-between gap-2 pt-4 px-1 border-b border-[#2A3152]">
          {chartBars.map((bar, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
              <span className="text-[9px] font-mono-num text-[#98A2BF] opacity-0 group-hover:opacity-100 transition-opacity">
                {formatNpr(bar.amount, lang)}
              </span>
              <div
                className="w-full max-w-[28px] rounded-t-lg bg-gradient-to-t from-[#2F54C9] to-[#5B7CF5] transition-all group-hover:brightness-125"
                style={{ height: `${bar.height}%` }}
              />
              <span className="text-[10px] text-[#98A2BF] whitespace-nowrap overflow-hidden text-ellipsis mt-1">
                {bar.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Trips and Hours stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#161B2E] p-4 rounded-2xl border border-[#2A3152] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-[#5B7CF5] flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-[#98A2BF]">{t(lang, 'captain.trips')}</div>
            <div className="text-lg font-bold font-mono-num text-white">
              {summary?.trips || 0} यात्राहरू
            </div>
          </div>
        </div>

        <div className="bg-[#161B2E] p-4 rounded-2xl border border-[#2A3152] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-[#C9A24B] flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-[#98A2BF]">{t(lang, 'captain.onlineHours')}</div>
            <div className="text-lg font-bold font-mono-num text-white">
              {summary ? (summary.onlineSeconds / 3600).toFixed(1) : 0} घन्टा
            </div>
          </div>
        </div>
      </div>

      {/* Payment Collections: Cash vs Digital */}
      <div className="bg-[#161B2E] p-5 rounded-3xl border border-[#2A3152] space-y-3">
        <h3 className="text-sm font-bold text-white">भुक्तानी संकलन विधि (Cash vs Digital)</h3>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Banknote className="w-4 h-4 text-emerald-400" />
              <span>नगद संकलन (Cash in Hand)</span>
            </div>
            <span className="font-mono-num font-bold text-white">
              {summary ? formatNpr(summary.cashCollected, lang) : '…'}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-[#5B7CF5]" />
              <span>डिजिटल वालेट (eSewa / Khalti)</span>
            </div>
            <span className="font-mono-num font-bold text-white">
              {summary ? formatNpr(summary.digitalCollected, lang) : '…'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
