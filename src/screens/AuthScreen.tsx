import React, { useState } from 'react';
import { Logo } from '../components/Logo';
import { Language, UserRole } from '../shared/enums';
import { t } from '../shared/i18n';
import { api } from '../services/MockApi';
import { Phone, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface AuthScreenProps {
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  onLoginSuccess: (captainId: string) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  lang,
  onLanguageChange,
  onLoginSuccess,
}) => {
  const [phone, setPhone] = useState('9841234567');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || phone.length < 9) {
      setError('कृपया सही मोबाइल नम्बर प्रविष्ट गर्नुहोस् (Please enter valid 10-digit number)');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await api.sendOtp(`+977${phone}`);
      setStep('otp');
      setOtp('123456'); // Pre-fill demo OTP for delightful quick test
    } catch (err: any) {
      setError(err?.message || 'ओटीपी पठाउन सकिएन');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.verifyOtp(`+977${phone}`, otp, UserRole.CAPTAIN);
      onLoginSuccess(res.userId);
    } catch (err: any) {
      setError(err?.message || 'गलत ओटीपी। कृपया 123456 प्रयोग गर्नुहोस्।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#06122E] via-[#0A1F4D] to-[#0B1020] text-white flex flex-col justify-between p-5 max-w-md mx-auto">
      {/* Language Toggle at top */}
      <div className="flex justify-between items-center pt-2">
        <div className="text-[11px] font-bold tracking-wider uppercase text-[#C9A24B] px-2.5 py-1 rounded-full bg-[#C9A24B]/10 border border-[#C9A24B]/30">
          चालक संस्करण (Driver App)
        </div>

        <div className="flex items-center gap-1 bg-[#161B2E] p-1 rounded-full border border-[#2A3152]">
          <button
            onClick={() => onLanguageChange(Language.NE)}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
              lang === Language.NE ? 'bg-[#5B7CF5] text-white' : 'text-[#98A2BF]'
            }`}
          >
            नेपाली
          </button>
          <button
            onClick={() => onLanguageChange(Language.EN)}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
              lang === Language.EN ? 'bg-[#5B7CF5] text-white' : 'text-[#98A2BF]'
            }`}
          >
            English
          </button>
        </div>
      </div>

      {/* Hero Branding */}
      <div className="my-auto py-8 text-center flex flex-col items-center">
        <Logo size="xl" showTagline={false} className="justify-center mb-5" />

        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          साझा<span className="text-[#5B7CF5]">यात्रा</span> क्याप्टेन
        </h1>
        <p className="text-[#C9A24B] font-semibold text-sm mt-1">
          हाम्रो साझा यात्रा • आफ्नै सवारी, आफ्नै आम्दानी
        </p>
        <p className="text-xs text-[#98A2BF] mt-2 max-w-xs">
          काठमाडौँ उपत्यकाको विश्वसनीय चालक-साथी डिजिटल राइड-सेयरिङ प्लेटफर्म
        </p>

        {/* Card for Phone/OTP */}
        <div className="w-full bg-[#161B2E] border border-[#2A3152] rounded-3xl p-6 mt-8 shadow-2xl text-left">
          {step === 'phone' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#98A2BF] mb-2">
                  मोबाइल नम्बर प्रविष्ट गर्नुहोस् (Mobile Number)
                </label>
                <div className="flex items-center gap-2 bg-[#0B1020] border-2 border-[#2A3152] focus-within:border-[#5B7CF5] rounded-2xl px-3.5 h-14 transition-colors">
                  <div className="flex items-center gap-1.5 text-sm font-bold text-white border-r border-[#2A3152] pr-2.5">
                    <span>🇳🇵</span>
                    <span>+977</span>
                  </div>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="98XXXXXXXX"
                    maxLength={10}
                    className="flex-1 bg-transparent text-white font-mono-num font-bold text-base focus:outline-none"
                    autoFocus
                  />
                </div>
              </div>

              {error && <p className="text-xs text-rose-400">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-14 rounded-2xl bg-gradient-to-r from-[#2F54C9] to-[#5B7CF5] hover:opacity-95 text-white font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 active:scale-95 transition-all"
              >
                <span>{loading ? t(lang, 'common.loading') : 'ओटीपी कोड पठाउनुहोस्'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <div className="text-[11px] text-[#98A2BF] text-center bg-[#1E2440]/60 p-2 rounded-xl">
                💡 डेमो लगइन: सिधै <span className="text-white font-bold">123456</span> ओटीपी प्रयोग गर्न सक्नुहुन्छ
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold uppercase text-[#98A2BF]">
                    ६ अंकको एसएमएस ओटीपी (Verification Code)
                  </label>
                  <button
                    type="button"
                    onClick={() => setStep('phone')}
                    className="text-xs text-[#5B7CF5] hover:underline"
                  >
                    नम्बर बदल्नुहोस्
                  </button>
                </div>
                <div className="text-xs text-[#98A2BF] mb-3">
                  +977 {phone} मा कोड पठाइएको छ
                </div>

                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="123456"
                  className="w-full h-14 bg-[#0B1020] border-2 border-[#5B7CF5] rounded-2xl text-center text-3xl font-mono-num font-bold tracking-widest text-white focus:outline-none"
                  autoFocus
                />
              </div>

              {error && <p className="text-xs text-rose-400">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-14 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:opacity-95 text-white font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 active:scale-95 transition-all"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>{loading ? t(lang, 'common.loading') : 'लगइन सम्पन्न गर्नुहोस्'}</span>
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Compliance / Government standard disclaimer footer */}
      <div className="text-center pt-4 border-t border-[#2A3152]/60 text-[11px] text-[#98A2BF] space-y-1">
        <div className="flex items-center justify-center gap-1.5 text-[#C9A24B]">
          <ShieldCheck className="w-4 h-4" />
          <span className="font-semibold">नेपाल सरकार यातायात व्यवस्था मापदण्ड पालना</span>
        </div>
        <p>उमेर १८ वर्ष पूरा र कम्तीमा १ वर्ष पुरानो सवारी चालक अनुमतिपत्र आवश्यक।</p>
      </div>
    </div>
  );
};
