import React, { useState } from 'react';
import { X, Send, User } from 'lucide-react';
import { Language } from '../shared/enums';
import { t } from '../shared/i18n';

interface ChatModalProps {
  riderName: string;
  lang: Language;
  onClose: () => void;
}

export const ChatModal: React.FC<ChatModalProps> = ({ riderName, lang, onClose }) => {
  const [messages, setMessages] = useState<Array<{ from: 'captain' | 'rider'; text: string; time: string }>>([
    { from: 'rider', text: 'नमस्ते, म निलो ज्याकेट लगाएर हिमालयन जाभा अगाडि छु।', time: '14:20' },
  ]);
  const [inputText, setInputText] = useState('');

  const quickReplies = [
    'म आइपुगेँ (I have arrived)',
    'कहाँ हुनुहुन्छ? (Where are you?)',
    '२ मिनेटमा पुग्छु (Arriving in 2 mins)',
    'जाममा परेको छु (Stuck in traffic)',
  ];

  const handleSend = (textToSend?: string) => {
    const msg = textToSend || inputText;
    if (!msg.trim()) return;

    setMessages((prev) => [
      ...prev,
      {
        from: 'captain',
        text: msg,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    if (!textToSend) setInputText('');

    // Simulate reply after 2 seconds
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          from: 'rider',
          text: 'हस दाइ, म देख्दैछु। आउँदैछु।',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-1100 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#161B2E] border border-[#2A3152] rounded-3xl shadow-2xl flex flex-col h-[520px] overflow-hidden">
        {/* Header */}
        <div className="bg-[#0A1F4D] px-4 py-3 border-b border-[#2A3152] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#2F54C9] text-white flex items-center justify-center font-bold text-sm">
              <User className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">{riderName}</div>
              <div className="text-[10px] text-emerald-400">सक्रिय च्याट (In-app Chat)</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#1E2440] text-[#98A2BF] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Messages Body */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${m.from === 'captain' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[78%] px-3.5 py-2 rounded-2xl text-xs leading-relaxed ${
                  m.from === 'captain'
                    ? 'bg-[#5B7CF5] text-white rounded-br-none'
                    : 'bg-[#1E2440] text-[#F1F4FB] border border-[#2A3152] rounded-bl-none'
                }`}
              >
                {m.text}
              </div>
              <span className="text-[9px] text-[#98A2BF] mt-0.5 px-1">{m.time}</span>
            </div>
          ))}
        </div>

        {/* Quick reply chips */}
        <div className="px-3 py-2 bg-[#10162B] border-t border-[#2A3152] overflow-x-auto flex gap-1.5 no-scrollbar">
          {quickReplies.map((qr, i) => (
            <button
              key={i}
              onClick={() => handleSend(qr)}
              className="whitespace-nowrap px-2.5 py-1 rounded-full bg-[#1E2440] hover:bg-[#2A3152] text-[11px] text-[#98A2BF] hover:text-white border border-[#2A3152] transition-colors"
            >
              {qr}
            </button>
          ))}
        </div>

        {/* Input box */}
        <div className="p-3 bg-[#0B1020] border-t border-[#2A3152] flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="सन्देश लेख्नुहोस्..."
            className="flex-1 h-11 bg-[#161B2E] border border-[#2A3152] rounded-xl px-3 text-xs text-white focus:outline-none focus:border-[#5B7CF5]"
          />
          <button
            onClick={() => handleSend()}
            className="w-11 h-11 rounded-xl bg-[#5B7CF5] text-white flex items-center justify-center hover:opacity-90 active:scale-95"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
