import React, { useState, useEffect } from 'react';
import type { Captain, AppConfig, WalletTransaction } from '../shared/types';
import { PaymentMethod, WalletTxType, Language } from '../shared/enums';
import { api } from '../services/MockApi';
import { formatNpr, t } from '../shared/i18n';
import { isBlockedByDues } from '../shared/utils/fare';
import {
  Wallet, AlertTriangle, ArrowUpRight, ArrowDownLeft, ShieldCheck,
  CheckCircle2, CreditCard, Banknote, RefreshCw
} from 'lucide-react';

interface WalletScreenProps {
  captain: Captain;
  config: AppConfig;
  lang: Language;
  onRefreshCaptain: () => void;
}

export const WalletScreen: React.FC<WalletScreenProps> = ({
  captain,
  config,
  lang,
  onRefreshCaptain,
}) => {
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [payAmount, setPayAmount] = useState(captain.duesOwed > 0 ? captain.duesOwed.toString() : '200');
  const [payMethod, setPayMethod] = useState<PaymentMethod>(PaymentMethod.ESEWA);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const blocked = isBlockedByDues(captain.duesOwed, config);

  const fetchTxs = async () => {
    try {
      const list = await api.getTransactions(captain.id);
      setTransactions(list);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchTxs();
  }, [captain.id]);

  const handlePayDues = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseInt(payAmount, 10);
    if (!amountNum || amountNum <= 0) return;

    setLoading(true);
    try {
      await api.payDues(captain.id, amountNum, payMethod);
      setSuccessMsg(`रु ${amountNum} कमिसन भुक्तानी सफल भयो!`);
      onRefreshCaptain();
      await fetchTxs();
      setTimeout(() => {
        setPayModalOpen(false);
        setSuccessMsg('');
      }, 1500);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#0B1020] text-white p-4 space-y-5 max-w-lg mx-auto w-full pb-10">
      {/* Commission Dues Header Card */}
      <div
        className={`p-6 rounded-3xl border shadow-2xl relative overflow-hidden ${
          blocked
            ? 'bg-gradient-to-br from-[#3D0A0E] to-[#161B2E] border-rose-500'
            : 'bg-gradient-to-br from-[#0A1F4D] to-[#161B2E] border-[#C9A24B]/50'
        }`}
      >
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-[#98A2BF]">प्लेटफर्म कमिसन बाँकी (Commission Dues Owed)</span>
          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
            blocked ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' : 'bg-emerald-500/20 text-emerald-400'
          }`}>
            {blocked ? 'अनलाइन अवरुद्ध (BLOCKED)' : 'सक्रिय (ACTIVE)'}
          </span>
        </div>

        <div className="text-4xl font-extrabold font-mono-num text-white mt-2">
          {formatNpr(captain.duesOwed, lang)}
        </div>

        <div className="text-xs text-[#98A2BF] mt-1 flex items-center justify-between">
          <span>अधिकतम सीमा (Threshold Limit):</span>
          <span className="font-mono-num font-bold text-white">{formatNpr(config.duesLimit, lang)}</span>
        </div>

        {/* Limit Warning bar */}
        <div className="mt-4 pt-3 border-t border-[#2A3152]">
          <div className="w-full bg-[#1B3772] h-2 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${
                blocked ? 'bg-rose-500' : 'bg-[#C9A24B]'
              }`}
              style={{
                width: `${Math.min(100, (captain.duesOwed / config.duesLimit) * 100)}%`,
              }}
            />
          </div>

          {blocked && (
            <div className="flex items-center gap-1.5 text-xs text-rose-400 font-semibold mt-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{t(lang, 'captain.duesBlocked')}</span>
            </div>
          )}
        </div>

        {/* Pay Dues Button */}
        <button
          onClick={() => setPayModalOpen(true)}
          className="w-full h-13 mt-5 rounded-2xl bg-gradient-to-r from-[#C9A24B] to-amber-600 hover:opacity-95 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-900/30 active:scale-95 transition-all"
        >
          <CreditCard className="w-4 h-4" />
          <span>कमिसन रकम भुक्तानी गर्नुहोस् (Pay Dues)</span>
        </button>
      </div>

      {/* Pay Dues Flow Modal */}
      {payModalOpen && (
        <div className="fixed inset-0 z-1100 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#161B2E] border border-[#2A3152] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#2A3152] pb-3">
              <h3 className="font-bold text-base text-white">कमिसन चुक्ता गर्नुहोस्</h3>
              <button
                onClick={() => setPayModalOpen(false)}
                className="text-[#98A2BF] hover:text-white text-xs font-bold"
              >
                रद्द
              </button>
            </div>

            {successMsg ? (
              <div className="p-4 bg-emerald-500/20 border border-emerald-500/40 rounded-2xl flex items-center gap-3 text-emerald-400 text-sm font-semibold">
                <CheckCircle2 className="w-6 h-6 shrink-0" />
                <span>{successMsg}</span>
              </div>
            ) : (
              <form onSubmit={handlePayDues} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#98A2BF] mb-1.5">
                    भुक्तानी रकम (NPR)
                  </label>
                  <input
                    type="number"
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    min={50}
                    className="w-full h-13 bg-[#0B1020] border-2 border-[#5B7CF5] rounded-2xl px-4 text-2xl font-mono-num font-bold text-white focus:outline-none"
                  />
                </div>

                {/* Payment Gateway Options */}
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#98A2BF] mb-2">
                    भुक्तानी विधि छान्नुहोस्
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setPayMethod(PaymentMethod.ESEWA)}
                      className={`p-3 rounded-2xl border text-center font-bold text-xs transition-all ${
                        payMethod === PaymentMethod.ESEWA
                          ? 'bg-emerald-600/30 border-emerald-500 text-emerald-400'
                          : 'bg-[#1E2440] border-[#2A3152] text-[#98A2BF]'
                      }`}
                    >
                      <div className="text-base mb-0.5">🟢</div>
                      <span>eSewa</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPayMethod(PaymentMethod.KHALTI)}
                      className={`p-3 rounded-2xl border text-center font-bold text-xs transition-all ${
                        payMethod === PaymentMethod.KHALTI
                          ? 'bg-purple-600/30 border-purple-500 text-purple-400'
                          : 'bg-[#1E2440] border-[#2A3152] text-[#98A2BF]'
                      }`}
                    >
                      <div className="text-base mb-0.5">🟣</div>
                      <span>Khalti</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPayMethod(PaymentMethod.BANK)}
                      className={`p-3 rounded-2xl border text-center font-bold text-xs transition-all ${
                        payMethod === PaymentMethod.BANK
                          ? 'bg-blue-600/30 border-blue-500 text-blue-400'
                          : 'bg-[#1E2440] border-[#2A3152] text-[#98A2BF]'
                      }`}
                    >
                      <div className="text-base mb-0.5">🏦</div>
                      <span>ConnectIPS</span>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-14 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-bold text-base flex items-center justify-center gap-2 active:scale-95 transition-transform"
                >
                  <ShieldCheck className="w-5 h-5" />
                  <span>{loading ? t(lang, 'common.loading') : `रु ${payAmount} तुरुन्त तिर्नुहोस्`}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Transaction History */}
      <div className="bg-[#161B2E] p-5 rounded-3xl border border-[#2A3152] space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-[#5B7CF5]" />
            <h3 className="font-bold text-sm text-white">वालेट कारोबार इतिहास</h3>
          </div>
          <span className="text-xs text-[#98A2BF]">{transactions.length} रेकर्डहरू</span>
        </div>

        <div className="space-y-3">
          {transactions.map((tx) => {
            const isCredit = tx.amount > 0;
            return (
              <div
                key={tx.id}
                className="bg-[#1E2440] p-3.5 rounded-2xl border border-[#2A3152] flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      isCredit
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-rose-500/20 text-rose-400'
                    }`}
                  >
                    {isCredit ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">
                      {tx.note || tx.type}
                    </div>
                    <div className="text-[11px] text-[#98A2BF] mt-0.5">
                      {new Date(tx.createdAt).toLocaleDateString()} • विधि: {tx.method?.toUpperCase() || 'CASH'}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div
                    className={`font-mono-num font-bold text-sm ${
                      isCredit ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {isCredit ? `+रु ${tx.amount}` : `-रु ${Math.abs(tx.amount)}`}
                  </div>
                  <div className="text-[10px] text-[#98A2BF] mt-0.5 font-mono-num">
                    बाँकी: रु {tx.balanceAfter}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
