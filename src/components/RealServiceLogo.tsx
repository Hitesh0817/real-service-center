import React from 'react';

interface RealServiceLogoProps {
  className?: string;
  variant?: 'full' | 'icon' | 'horizontal';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isLightMode?: boolean;
}

export const RealServiceLogo: React.FC<RealServiceLogoProps> = ({
  className = '',
  variant = 'full',
  size = 'md',
  isLightMode = true,
}) => {
  // Icon sizes
  const iconSizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-24 h-24',
  };

  const EmblemSVG = ({ className: svgClass = 'w-full h-full' }: { className?: string }) => (
    <svg 
      viewBox="0 0 320 320" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={svgClass}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="rsRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0e2a6d"/>
          <stop offset="100%" stopColor="#0b245e"/>
        </linearGradient>
        <linearGradient id="rsSprayGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#4aa3e8"/>
          <stop offset="100%" stopColor="#2d8fd8"/>
        </linearGradient>
      </defs>

      <g transform="translate(160, 155)">
        {/* Dynamic circular loop / body */}
        <path 
          d="M -10,-95 
             C 14,-97 38,-85 45,-62 
             C 40,-59 34,-57 29,-61
             C 24,-76 10,-83 -8,-82
             C -44,-81 -70,-58 -78,-24
             C -82,-2 -78,26 -66,50
             C -46,82 -12,102 28,101
             C 64,99 96,76 109,42
             C 117,19 115,-8 104,-32
             C 98,-46 86,-58 74,-66
             C 77,-59 78,-51 75,-45
             C 85,-37 93,-26 98,-11
             C 107,18 99,54 77,78
             C 50,108 4,114 -34,99
             C -74,83 -99,50 -98,6
             C -96,-38 -66,-78 -10,-95 Z" 
          fill="url(#rsRingGrad)"
        />

        {/* Tilted Shower Head Disc (-21 degrees tilt) */}
        <g transform="translate(-6, -42) rotate(-21)">
          <path d="M -48,-2 C -48,-12 48,-12 48,-2 C 48,5 32,10 0,10 C -32,10 -48,5 -48,-2 Z" fill="#0e2a6d" />
          <ellipse cx="0" cy="-2" rx="48" ry="14" fill="#0e2a6d" />
          <ellipse cx="0" cy="0" rx="43" ry="12" fill="#ffffff" stroke="#0e2a6d" strokeWidth="2" />
          
          {/* Nozzle jets pattern */}
          <g fill="#0e2a6d">
            <circle cx="-30" cy="0" r="1.6"/>
            <circle cx="-20" cy="0" r="1.8"/>
            <circle cx="-10" cy="0" r="1.9"/>
            <circle cx="0" cy="0" r="2"/>
            <circle cx="10" cy="0" r="1.9"/>
            <circle cx="20" cy="0" r="1.8"/>
            <circle cx="30" cy="0" r="1.6"/>

            <circle cx="-24" cy="-4" r="1.4"/>
            <circle cx="-13" cy="-4.8" r="1.6"/>
            <circle cx="0" cy="-5.2" r="1.7"/>
            <circle cx="13" cy="-4.8" r="1.6"/>
            <circle cx="24" cy="-4" r="1.4"/>

            <circle cx="-24" cy="4" r="1.4"/>
            <circle cx="-13" cy="4.8" r="1.6"/>
            <circle cx="0" cy="5.2" r="1.7"/>
            <circle cx="13" cy="4.8" r="1.6"/>
            <circle cx="24" cy="4" r="1.4"/>
          </g>
        </g>

        {/* Diagonal Water Spray Streams */}
        <g stroke="url(#rsSprayGrad)" strokeWidth="3" strokeLinecap="round" opacity="0.96">
          <line x1="-40" y1="-24" x2="-22" y2="54" strokeDasharray="56 6" />
          <line x1="-30" y1="-20" x2="-11" y2="65" strokeDasharray="64 8" />
          <line x1="-20" y1="-17" x2="0" y2="73" />
          <line x1="-10" y1="-15" x2="11" y2="78" />
          <line x1="-1" y1="-14" x2="22" y2="80" />
          <line x1="8" y1="-14" x2="33" y2="78" />
          <line x1="18" y1="-16" x2="45" y2="73" />
          <line x1="27" y1="-18" x2="56" y2="65" />
          <line x1="37" y1="-21" x2="66" y2="54" />
          <line x1="45" y1="-24" x2="74" y2="41" />
        </g>
      </g>
    </svg>
  );

  if (variant === 'icon') {
    return (
      <div className={`relative flex items-center justify-center flex-shrink-0 ${iconSizeClasses[size]} ${className}`}>
        <EmblemSVG />
      </div>
    );
  }

  if (variant === 'horizontal') {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <div className={`relative flex items-center justify-center flex-shrink-0 ${iconSizeClasses[size]} rounded-xl bg-white p-1 shadow-sm border border-slate-200/80`}>
          <EmblemSVG />
        </div>
        <div className="flex flex-col text-left leading-none">
          <span className={`font-display font-black tracking-tight ${
            size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-xl' : 'text-base sm:text-lg'
          } ${isLightMode ? 'text-[#0e2a6d]' : 'text-white'}`}>
            REAL SERVICE
          </span>
          <span className={`font-mono font-bold tracking-[0.28em] text-[#4aa3e8] ${
            size === 'sm' ? 'text-[9px]' : size === 'lg' ? 'text-xs' : 'text-[11px]'
          }`}>
            CENTER
          </span>
        </div>
      </div>
    );
  }

  // Full stacked badge
  return (
    <div className={`flex flex-col items-center text-center ${className}`}>
      <div className={`relative flex items-center justify-center ${iconSizeClasses[size]} mb-1.5`}>
        <EmblemSVG />
      </div>
      <div className="font-display font-black tracking-wider text-[#0e2a6d] leading-tight text-sm">
        REAL SERVICE
      </div>
      <div className="font-mono font-bold tracking-[0.34em] text-[#4aa3e8] text-[10px] leading-tight mt-0.5">
        CENTER
      </div>
    </div>
  );
};
