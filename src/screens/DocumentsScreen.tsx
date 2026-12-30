import React, { useState } from 'react';
import type { Captain, CaptainDocument, AppConfig } from '../shared/types';
import { DocumentStatus, DocumentType, Language } from '../shared/enums';
import { api } from '../services/MockApi';
import { t } from '../shared/i18n';
import {
  FileCheck, AlertTriangle, CheckCircle, Clock, Upload, ShieldCheck,
  Calendar, Bike, Car, ChevronRight, AlertCircle
} from 'lucide-react';

interface DocumentsScreenProps {
  captain: Captain;
  config: AppConfig;
  lang: Language;
  onRefreshCaptain: () => void;
}

export const DocumentsScreen: React.FC<DocumentsScreenProps> = ({
  captain,
  config,
  lang,
  onRefreshCaptain,
}) => {
  const [uploadingType, setUploadingType] = useState<DocumentType | null>(null);

  const docLabels: Record<DocumentType, { labelNe: string; labelEn: string; desc: string }> = {
    [DocumentType.LICENSE]: {
      labelNe: 'सवारी चालक अनुमतिपत्र (Driving License)',
      labelEn: 'Driving License',
      desc: 'कम्तीमा १ वर्ष पुरानो अनुमतिपत्र हुनुपर्छ।',
    },
    [DocumentType.BLUEBOOK]: {
      labelNe: 'सवारी दर्ता किताब (Bluebook)',
      labelEn: 'Bluebook Vehicle Registration',
      desc: 'सवारी कर चुक्ता तथा नामसारी पृष्ठसहित।',
    },
    [DocumentType.VEHICLE_PHOTO]: {
      labelNe: 'सवारीको स्पष्ट तस्बिर (Vehicle Photo)',
      labelEn: 'Vehicle Photo',
      desc: 'नम्बर प्लेट प्रष्ट देखिने अगाडिको फोटो।',
    },
    [DocumentType.CITIZENSHIP_ID]: {
      labelNe: 'नागरिकता प्रमाणपत्र (Citizenship ID)',
      labelEn: 'Citizenship Certificate',
      desc: 'दुवै पट्टिको स्पष्ट फोटो।',
    },
    [DocumentType.PROFILE_PHOTO]: {
      labelNe: 'चालकको प्रोफाइल तस्बिर (Profile Photo)',
      labelEn: 'Profile Photo',
      desc: 'स्पष्ट अनुहार देखिने हालसालै खिचिएको फोटो।',
    },
  };

  const handleSimulateUpload = async (type: DocumentType) => {
    setUploadingType(type);
    try {
      await api.uploadDocument(captain.id, {
        type,
        status: DocumentStatus.PENDING,
        fileUrl: 'https://example.com/uploaded.jpg',
        expiresAt: new Date(Date.now() + 86400000 * 365 * 2).toISOString(),
      });
      onRefreshCaptain();
    } catch {
      // ignore
    } finally {
      setUploadingType(null);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#0B1020] text-white p-4 space-y-5 max-w-lg mx-auto w-full pb-10">
      {/* Overall Verification Status Banner */}
      <div className="bg-gradient-to-br from-[#0A1F4D] to-[#161B2E] p-5 rounded-3xl border border-[#2A3152] shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-sm text-white">कागजात प्रमाणीकरण स्थिति</h3>
          </div>
          <span className="text-xs bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-3 py-1 rounded-full font-bold">
            {captain.verification === DocumentStatus.APPROVED ? 'स्वीकृत (APPROVED)' : 'समीक्षामा (PENDING)'}
          </span>
        </div>

        <p className="text-xs text-[#98A2BF]">
          नेपाल सरकार यातायात व्यवस्था नियमावली बमोजिम सबै कागजात अनिवार्य प्रमाणित हुनुपर्दछ।
        </p>

        {/* Vehicle card */}
        <div className="bg-[#10162B] p-3.5 rounded-2xl border border-[#2A3152] flex items-center justify-between text-xs">
          <div>
            <div className="text-[#98A2BF]">सवारी दर्ता नम्बर:</div>
            <div className="font-mono-num font-bold text-white text-sm mt-0.5">
              {captain.vehicle.plateNumber}
            </div>
            <div className="text-[11px] text-[#98A2BF]">
              {captain.vehicle.make} {captain.vehicle.model} ({captain.vehicle.color})
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#1E2440] flex items-center justify-center text-[#5B7CF5]">
            <Bike className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Document List */}
      <div className="space-y-3">
        <div className="text-xs uppercase font-semibold text-[#98A2BF] px-1">
          आवश्यक कागजात सूची ({Object.keys(docLabels).length})
        </div>

        {Object.entries(docLabels).map(([typeKey, info]) => {
          const type = typeKey as DocumentType;
          const existing = captain.documents.find((d) => d.type === type);
          const isApproved = existing?.status === DocumentStatus.APPROVED;
          const isPending = existing?.status === DocumentStatus.PENDING;
          const isRejected = existing?.status === DocumentStatus.REJECTED;

          return (
            <div
              key={type}
              className="bg-[#161B2E] p-4 rounded-3xl border border-[#2A3152] space-y-3 shadow-md"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-bold text-sm text-white">{info.labelNe}</h4>
                  <p className="text-xs text-[#98A2BF] mt-0.5">{info.desc}</p>
                </div>

                <div className="shrink-0 ml-2">
                  {isApproved ? (
                    <span className="flex items-center gap-1 text-[11px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded-full font-bold">
                      <CheckCircle className="w-3.5 h-3.5" />
                      स्वीकृत
                    </span>
                  ) : isPending ? (
                    <span className="flex items-center gap-1 text-[11px] bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2.5 py-1 rounded-full font-bold">
                      <Clock className="w-3.5 h-3.5" />
                      समीक्षा हुँदै
                    </span>
                  ) : isRejected ? (
                    <span className="flex items-center gap-1 text-[11px] bg-rose-500/20 text-rose-400 border border-rose-500/30 px-2.5 py-1 rounded-full font-bold">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      अस्वीकृत
                    </span>
                  ) : (
                    <span className="text-[11px] bg-gray-500/20 text-gray-300 px-2 py-0.5 rounded-full">
                      अपलोड बाँकी
                    </span>
                  )}
                </div>
              </div>

              {existing?.expiresAt && (
                <div className="text-[11px] text-[#98A2BF] bg-[#1E2440] p-2 rounded-xl border border-[#2A3152] flex items-center justify-between">
                  <span>म्याद समाप्त हुने मिति:</span>
                  <span className="font-mono-num font-bold text-white">
                    {new Date(existing.expiresAt).toLocaleDateString()}
                  </span>
                </div>
              )}

              {/* Upload or Update button */}
              <button
                onClick={() => handleSimulateUpload(type)}
                disabled={uploadingType === type}
                className="w-full h-11 rounded-xl bg-[#1E2440] hover:bg-[#2A3152] text-white font-semibold text-xs flex items-center justify-center gap-2 border border-[#2A3152] active:scale-98 transition-all"
              >
                <Upload className="w-4 h-4 text-[#5B7CF5]" />
                <span>
                  {uploadingType === type
                    ? 'अपलोड हुँदैछ…'
                    : isApproved
                    ? 'नयाँ तस्बिर प्रतिस्थापन गर्नुहोस्'
                    : 'कागजात तस्बिर अपलोड गर्नुहोस्'}
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
