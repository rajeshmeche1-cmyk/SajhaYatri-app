import React, { useState, useEffect } from 'react';
import type { Captain, SupportTicket } from '../shared/types';
import { UserRole, Language, TicketStatus } from '../shared/enums';
import { api } from '../services/MockApi';
import { t } from '../shared/i18n';
import {
  Headphones, MessageSquare, Plus, ChevronDown, ChevronUp, CheckCircle,
  HelpCircle, AlertCircle, Send
} from 'lucide-react';

interface SupportScreenProps {
  captain: Captain;
  lang: Language;
}

export const SupportScreen: React.FC<SupportScreenProps> = ({ captain, lang }) => {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [activeTab, setActiveTab] = useState<'faq' | 'tickets'>('faq');
  const [showNewModal, setShowNewModal] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState<SupportTicket['category']>('complaint');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: 'कमिसन बाँकी रकम सीमा (Threshold) के हो?',
      a: 'साझायात्रीमा नगद यात्रामार्फत संकलन भएको १०% कमिसन रु १,००० सम्म पुगेपछि अनलाइन हुन रोकिन्छ। eSewa, Khalti वा बैंकमार्फत चुक्ता गरेपछि तुरुन्तै अनलाइन हुन सकिन्छ।',
    },
    {
      q: 'सुरु ओटीपी (Start OTP) यात्रुसँग कसरी माग्ने?',
      a: 'तपाईं पिकअप स्थानमा आइपुगेर यात्रु भेटिएपछि, यात्रा सुरु गर्न यात्रुको मोबाइल स्क्रिनमा देखिएको ४ अंकको कोड माग्नुहोस् र एपमा प्रविष्ट गर्नुहोस्।',
    },
    {
      q: 'यात्रु सम्पर्कमा नआए वा रद्द गर्नुपरे के गर्ने?',
      a: 'पिकअप स्थानमा आइपुगेर ३ मिनेटसम्म प्रतीक्षा गर्नुहोस्। निःशुल्क प्रतीक्षा समय सकिएपछि सम्पर्क नभएमा जरिवाना बिना रद्द गर्न सकिन्छ।',
    },
    {
      q: 'कागजात नवीकरण कसरी गर्ने?',
      a: 'मेनुबाट "कागजातहरू" खण्डमा जानुहोस् र म्याद थपिएको नयाँ लाइसेन्स वा ब्लुबुकको फोटो अपलोड गर्नुहोस्। अपरेसन टोलीले २ घन्टाभित्र प्रमाणीकरण गर्नेछ।',
    },
  ];

  const fetchTickets = async () => {
    try {
      const list = await api.listTickets({ openedBy: captain.id });
      setTickets(list);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [captain.id]);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !message) return;

    try {
      await api.createTicket({
        openedBy: captain.id,
        openedByRole: UserRole.CAPTAIN,
        category,
        subject,
        priority: 'normal',
        messages: [{ from: captain.name, text: message, at: new Date().toISOString() }],
      });
      setSubject('');
      setMessage('');
      setShowNewModal(false);
      await fetchTickets();
    } catch {
      // ignore
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#0B1020] text-white p-4 space-y-5 max-w-lg mx-auto w-full pb-10">
      {/* Tab Switcher */}
      <div className="flex bg-[#161B2E] p-1.5 rounded-2xl border border-[#2A3152]">
        <button
          onClick={() => setActiveTab('faq')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'faq' ? 'bg-[#5B7CF5] text-white shadow-md' : 'text-[#98A2BF]'
          }`}
        >
          प्रायः सोधिने प्रश्नहरू (FAQ)
        </button>
        <button
          onClick={() => setActiveTab('tickets')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'tickets' ? 'bg-[#5B7CF5] text-white shadow-md' : 'text-[#98A2BF]'
          }`}
        >
          सहयोग अनुरोधहरू ({tickets.length})
        </button>
      </div>

      {activeTab === 'faq' ? (
        <div className="space-y-3">
          <div className="bg-[#161B2E] p-4 rounded-3xl border border-[#2A3152] flex items-center justify-between">
            <div>
              <h4 className="font-bold text-sm text-white">२४/७ चालक सहयोग हेल्पलाइन</h4>
              <p className="text-xs text-[#98A2BF]">हाम्रो ग्राहक सेवा प्रतिनिधि सधैं तयार छ</p>
            </div>
            <a
              href="tel:014200000"
              className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs"
            >
              फोन: ०१-४२०००००
            </a>
          </div>

          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={index}
                className="bg-[#161B2E] rounded-2xl border border-[#2A3152] overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="w-full p-4 text-left flex items-center justify-between font-bold text-xs text-white"
                >
                  <span>{faq.q}</span>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-[#5B7CF5]" /> : <ChevronDown className="w-4 h-4 text-[#98A2BF]" />}
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-xs text-[#98A2BF] leading-relaxed border-t border-[#2A3152]/60 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-xs uppercase font-bold text-[#98A2BF]">मेरा सहयोग टिकटहरू</h4>
            <button
              onClick={() => setShowNewModal(true)}
              className="px-3 py-1.5 rounded-xl bg-[#5B7CF5] text-white font-bold text-xs flex items-center gap-1.5 shadow-md active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>नयाँ टिकट खोल्नुहोस्</span>
            </button>
          </div>

          {tickets.length === 0 ? (
            <div className="text-center py-10 bg-[#161B2E] rounded-3xl border border-[#2A3152] p-6 space-y-2">
              <Headphones className="w-10 h-10 text-[#98A2BF] mx-auto opacity-50" />
              <p className="text-xs text-[#98A2BF]">हालसम्म कुनै गुनासो वा टिकट दर्ता गरिएको छैन।</p>
            </div>
          ) : (
            tickets.map((tkt) => (
              <div
                key={tkt.id}
                className="bg-[#161B2E] p-4 rounded-2xl border border-[#2A3152] space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-sm">{tkt.subject}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-[#5B7CF5]">
                    {tkt.status}
                  </span>
                </div>
                <div className="text-[#98A2BF]">वर्ग: {tkt.category}</div>
                <div className="bg-[#1E2440] p-2.5 rounded-xl border border-[#2A3152] text-[#C8D0DC]">
                  {tkt.messages[0]?.text}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* New Ticket Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-1100 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#161B2E] border border-[#2A3152] rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-base text-white">नयाँ सहयोग टिकट दर्ता गर्नुहोस्</h3>

            <form onSubmit={handleCreateTicket} className="space-y-3">
              <div>
                <label className="block text-xs text-[#98A2BF] mb-1">समस्याको वर्ग</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full h-11 bg-[#0B1020] border border-[#2A3152] rounded-xl px-3 text-xs text-white"
                >
                  <option value="complaint">यात्रु सम्बन्धी गुनासो (Rider Issue)</option>
                  <option value="payment">भाडा तथा भुक्तानी समस्या (Payment)</option>
                  <option value="incident">सुरक्षा / घटना रिपोर्ट (Incident)</option>
                  <option value="lost_item">हराएको सामान (Lost Item)</option>
                  <option value="other">अन्य जिज्ञासा (Other)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-[#98A2BF] mb-1">विषय (Subject)</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="समस्याको छोटो शीर्षक..."
                  className="w-full h-11 bg-[#0B1020] border border-[#2A3152] rounded-xl px-3 text-xs text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-[#98A2BF] mb-1">विस्तृत विवरण</label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="घटना वा समस्याको विस्तृत जानकारी लेख्नुहोस्..."
                  className="w-full bg-[#0B1020] border border-[#2A3152] rounded-xl p-3 text-xs text-white"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="flex-1 h-11 rounded-xl bg-[#1E2440] text-xs font-semibold text-[#98A2BF]"
                >
                  रद्द
                </button>
                <button
                  type="submit"
                  className="flex-1 h-11 rounded-xl bg-[#5B7CF5] text-xs font-bold text-white flex items-center justify-center gap-1.5"
                >
                  <Send className="w-4 h-4" />
                  <span>पठाउनुहोस्</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
