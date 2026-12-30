import React from 'react';
import type { GpsQuality } from '../shared/services/mapService';
import { Language } from '../shared/enums';
import { t } from '../shared/i18n';

interface GpsStatusChipProps {
  quality: GpsQuality;
  lang: Language;
  onClick?: () => void;
}

export const GpsStatusChip: React.FC<GpsStatusChipProps> = ({ quality, lang, onClick }) => {
  const config = {
    strong: {
      color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
      dot: 'bg-emerald-400',
      textKey: 'location.gpsStrong',
    },
    weak: {
      color: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
      dot: 'bg-amber-400 animate-pulse',
      textKey: 'location.gpsWeak',
    },
    off: {
      color: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
      dot: 'bg-rose-500',
      textKey: 'location.gpsOff',
    },
  }[quality];

  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors shadow-xs ${config.color}`}
    >
      <span className={`w-2 h-2 rounded-full ${config.dot}`} />
      <span>{t(lang, config.textKey)}</span>
    </button>
  );
};
