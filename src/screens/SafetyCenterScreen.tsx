import React, { useState } from 'react';
import type { Captain, EmergencyContact } from '../shared/types';
import { UserRole, Language } from '../shared/enums';
import { api } from '../services/MockApi';
import { t } from '../shared/i18n';
import {
  ShieldAlert, Phone, UserPlus, Trash2, Share2, CheckCircle,
  AlertTriangle, ShieldCheck
} from 'lucide-react';

interface SafetyCenterScreenProps {
  captain: Captain;
  lang: Language;
  onRefreshCaptain: () => void;
}

export const SafetyCenterScreen: React.FC<SafetyCenterScreenProps> = ({
  captain,
  lang,
  onRefreshCaptain,
}) => {
  const [contacts, setContacts] = useState<EmergencyContact[]>(captain.emergencyContacts || []);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newRelation, setNewRelation] = useState('परिवार');
  const [addingContact, setAddingContact] = useState(false);
  const [sosSent, setSosSent] = useState(false);

  const handleTriggerSos = async () => {
    try {
      await api.raiseSos(
        undefined,
        captain.id,
        UserRole.CAPTAIN,
        { lat: 27.7172, lng: 85.324 },
      );
      setSosSent(true);
      setTimeout(() => setSosSent(false), 5000);
    } catch {
      // ignore
    }
  };

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newPhone) return;

    const updated = [...contacts, { name: newName, phone: newPhone, relation: newRelation }];
    setContacts(updated);
    captain.emergencyContacts = updated;
    setNewName('');
    setNewPhone('');
    setAddingContact(false);
    onRefreshCaptain();
  };

  const handleRemoveContact = (index: number) => {
    const updated = contacts.filter((_, i) => i !== index);
    setContacts(updated);
    captain.emergencyContacts = updated;
    onRefreshCaptain();
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#0B1020] text-white p-4 space-y-5 max-w-lg mx-auto w-full pb-10">
      {/* Big Emergency SOS Card */}
      <div className="bg-gradient-to-br from-[#3D0A0E] to-[#161B2E] p-6 rounded-3xl border-2 border-[#D0202E] shadow-2xl text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-[#D0202E]/20 text-[#D0202E] flex items-center justify-center mx-auto border-2 border-[#D0202E]">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div>
          <h3 className="text-xl font-bold text-white">आपतकालीन सुरक्षा बटन (SOS)</h3>
          <p className="text-xs text-[#98A2BF] mt-1">
            दुर्घटना वा संकट परेमा तुरुन्त थिच्नुहोस्। तपाईंको प्रत्यक्ष लोकेसन साझायात्री सुरक्षा युनिटमा पुग्नेछ।
          </p>
        </div>

        <button
          onClick={handleTriggerSos}
          className="w-full h-14 rounded-2xl bg-[#D0202E] hover:bg-rose-700 text-white font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-rose-900/40 active:scale-95 transition-all"
        >
          <AlertTriangle className="w-5 h-5" />
          <span>{sosSent ? 'SOS पठाइयो!' : 'तत्काल SOS पठाउनुहोस्'}</span>
        </button>

        {sosSent && (
          <div className="text-xs text-emerald-400 font-semibold flex items-center justify-center gap-1.5">
            <CheckCircle className="w-4 h-4" />
            <span>सुरक्षा टोलीलाई सूचित गरियो। सहायता आउँदैछ।</span>
          </div>
        )}
      </div>

      {/* Emergency Speed Dial */}
      <div className="bg-[#161B2E] p-5 rounded-3xl border border-[#2A3152] space-y-3">
        <h4 className="text-sm font-bold text-white">नेपाल सरकारी आपतकालीन नम्बरहरू</h4>
        <div className="grid grid-cols-2 gap-2.5">
          <a
            href="tel:100"
            className="h-13 bg-[#1E2440] hover:bg-[#2A3152] text-white rounded-2xl border border-[#2A3152] flex items-center justify-center gap-2 text-xs font-bold"
          >
            <Phone className="w-4 h-4 text-rose-400" />
            <span>नेपाल प्रहरी (100)</span>
          </a>

          <a
            href="tel:103"
            className="h-13 bg-[#1E2440] hover:bg-[#2A3152] text-white rounded-2xl border border-[#2A3152] flex items-center justify-center gap-2 text-xs font-bold"
          >
            <Phone className="w-4 h-4 text-[#5B7CF5]" />
            <span>ट्राफिक प्रहरी (103)</span>
          </a>

          <a
            href="tel:102"
            className="h-13 bg-[#1E2440] hover:bg-[#2A3152] text-white rounded-2xl border border-[#2A3152] flex items-center justify-center gap-2 text-xs font-bold"
          >
            <Phone className="w-4 h-4 text-emerald-400" />
            <span>एम्बुलेन्स सेवा (102)</span>
          </a>

          <a
            href="tel:101"
            className="h-13 bg-[#1E2440] hover:bg-[#2A3152] text-white rounded-2xl border border-[#2A3152] flex items-center justify-center gap-2 text-xs font-bold"
          >
            <Phone className="w-4 h-4 text-[#C9A24B]" />
            <span>दमकल (101)</span>
          </a>
        </div>
      </div>

      {/* Emergency Contacts Manager */}
      <div className="bg-[#161B2E] p-5 rounded-3xl border border-[#2A3152] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-white">मेरो आपतकालीन सम्पर्कहरू</h4>
            <p className="text-xs text-[#98A2BF]">संकटमा यी नम्बरहरूमा स्वचालित अलर्ट जानेछ</p>
          </div>
          <button
            onClick={() => setAddingContact(true)}
            className="p-2 rounded-xl bg-[#5B7CF5] text-white text-xs font-bold flex items-center gap-1"
          >
            <UserPlus className="w-4 h-4" />
          </button>
        </div>

        {addingContact && (
          <form onSubmit={handleAddContact} className="bg-[#10162B] p-4 rounded-2xl border border-[#2A3152] space-y-3">
            <input
              type="text"
              placeholder="नाम (Full Name)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full h-11 bg-[#161B2E] border border-[#2A3152] rounded-xl px-3 text-xs text-white"
              required
            />
            <input
              type="tel"
              placeholder="मोबाइल नम्बर (+977 98XXXXXXXX)"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              className="w-full h-11 bg-[#161B2E] border border-[#2A3152] rounded-xl px-3 text-xs text-white"
              required
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setAddingContact(false)}
                className="flex-1 h-10 rounded-xl bg-[#1E2440] text-xs font-semibold text-[#98A2BF]"
              >
                रद्द
              </button>
              <button
                type="submit"
                className="flex-1 h-10 rounded-xl bg-[#5B7CF5] text-xs font-bold text-white"
              >
                सुरक्षित गर्नुहोस्
              </button>
            </div>
          </form>
        )}

        <div className="space-y-2.5">
          {contacts.map((contact, idx) => (
            <div
              key={idx}
              className="bg-[#1E2440] p-3.5 rounded-2xl border border-[#2A3152] flex items-center justify-between"
            >
              <div>
                <div className="font-bold text-xs text-white">{contact.name}</div>
                <div className="text-[11px] text-[#98A2BF] font-mono-num">{contact.phone}</div>
                {contact.relation && (
                  <span className="text-[10px] bg-[#161B2E] text-[#C9A24B] px-1.5 py-0.5 rounded-md mt-0.5 inline-block">
                    {contact.relation}
                  </span>
                )}
              </div>

              <button
                onClick={() => handleRemoveContact(idx)}
                className="p-2 text-rose-400 hover:text-rose-300"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
