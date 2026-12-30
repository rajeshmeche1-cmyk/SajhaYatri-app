import React from 'react';

interface LogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ size = 'sm', showTagline = true, className = '' }) => {
  const sizeMap = {
    xs: { badge: 'w-8 h-8', title: 'text-sm', sub: 'text-[9px]' },
    sm: { badge: 'w-10 h-10', title: 'text-base', sub: 'text-[10px]' },
    md: { badge: 'w-12 h-12', title: 'text-lg', sub: 'text-xs' },
    lg: { badge: 'w-16 h-16', title: 'text-xl', sub: 'text-sm' },
    xl: { badge: 'w-24 h-24', title: 'text-2xl', sub: 'text-base' },
  };

  const current = sizeMap[size];

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* Official circular emblem with gold border, navy disc, Nepal mountains, flag, bike and car */}
      <div className={`relative ${current.badge} shrink-0 rounded-full border-[1.5px] border-[#C9A24B] shadow-md bg-[#0A1F4D] flex items-center justify-center overflow-hidden`}>
        <svg viewBox="0 0 120 120" className="w-full h-full" fill="none">
          {/* Inner navy disc */}
          <circle cx="60" cy="60" r="56" fill="#0A1F4D" />

          {/* Mountains silhouette */}
          <polygon points="25,65 42,40 58,65" fill="#C8D0DC" opacity="0.6" />
          <polygon points="46,65 65,34 84,65" fill="#FFFFFF" opacity="0.9" />
          <polygon points="72,65 88,44 102,65" fill="#C8D0DC" opacity="0.7" />

          {/* Traditional Nepali Pagoda Roof */}
          <path d="M52 64 L60 52 L68 64 Z" fill="#D0202E" />
          <rect x="56" y="64" width="8" height="6" fill="#C9A24B" />

          {/* Outer swooshes (Crimson & Royal Blue) */}
          <path
            d="M 22 75 C 15 45, 40 18, 75 16 C 98 15, 108 30, 106 42"
            stroke="#D0202E"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M 28 85 C 18 60, 36 28, 70 24 C 92 21, 104 36, 98 52"
            stroke="#2F54C9"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M 38 95 C 28 80, 42 42, 75 35"
            stroke="#C8D0DC"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Motorbike & Car silhouette */}
          <path d="M 40 82 Q 46 74, 58 74 L 66 74 Q 74 76, 78 82 Z" fill="#FFFFFF" opacity="0.9" />
          <circle cx="48" cy="83" r="3" fill="#0A1F4D" />
          <circle cx="70" cy="83" r="3" fill="#0A1F4D" />

          <circle cx="82" cy="81" r="3.5" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="94" cy="81" r="3.5" stroke="#FFFFFF" strokeWidth="1.5" />
          <path d="M 82 81 L 87 75 L 91 75 L 94 81" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />

          {/* Nepal Flag */}
          <path d="M 86 36 L 96 42 L 89 47 L 97 53 L 86 53 Z" fill="#D0202E" stroke="#2F54C9" strokeWidth="0.8" />
          <line x1="86" y1="34" x2="86" y2="58" stroke="#FFFFFF" strokeWidth="1.2" />

          {/* Gold accent rim */}
          <circle cx="60" cy="60" r="57" stroke="#C9A24B" strokeWidth="2" strokeDasharray="3 1.5" />
        </svg>
      </div>

      {showTagline && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center tracking-tight">
            <span className={`font-bold text-white ${current.title}`}>
              Sajha{' '}
            </span>
            <span className={`font-bold text-[#3B6CF6] underline decoration-[#60A5FA] decoration-2 underline-offset-2 ml-1 ${current.title}`}>
              Yatri
            </span>
          </div>
          <span className={`text-[#F59E0B] font-semibold tracking-normal mt-0.5 ${current.sub}`}>
            हाम्रो साझा यात्रा
          </span>
        </div>
      )}
    </div>
  );
};
