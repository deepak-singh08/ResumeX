import React from 'react';

interface ResumeXLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  showText?: boolean;
  showTagline?: boolean;
  className?: string;
  theme?: 'blue' | 'amber';
  subtitle?: string;
}

export const ResumeXLogo: React.FC<ResumeXLogoProps> = ({
  size = 'md',
  showText = true,
  showTagline = false,
  className = '',
  theme = 'blue',
  subtitle
}) => {
  const sizeMap = {
    xs: 'w-6 h-6',
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-18 h-18',
    '2xl': 'w-24 h-24'
  };

  const textMap = {
    xs: 'text-sm',
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl',
    '2xl': 'text-4xl'
  };

  const isAmber = theme === 'amber';

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      {/* Official ResumeX Vector Logo Emblem */}
      <div className={`relative ${sizeMap[size]} shrink-0 group`}>
        {/* Ambient Glow Backdrop */}
        <div
          className={`absolute -inset-1 rounded-2xl blur-md opacity-50 group-hover:opacity-85 transition duration-300 ${
            isAmber
              ? 'bg-gradient-to-r from-amber-500 to-orange-500'
              : 'bg-gradient-to-r from-cyan-500 via-blue-600 to-emerald-400'
          }`}
        />

        {/* Vector SVG Emblem - Exact replica of uploaded ResumeX Brand Icon */}
        <svg
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative w-full h-full drop-shadow-lg transform transition-transform group-hover:scale-105 duration-200"
        >
          <defs>
            <radialGradient id={`rx-bg-${theme}`} cx="50%" cy="38%" r="65%">
              <stop offset="0%" stopColor={isAmber ? "#291805" : "#0f172a"} />
              <stop offset="65%" stopColor={isAmber ? "#1c0b02" : "#080d19"} />
              <stop offset="100%" stopColor={isAmber ? "#0f0501" : "#030611"} />
            </radialGradient>

            <linearGradient id={`rx-border-${theme}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isAmber ? "#fbbf24" : "#38bdf8"} stopOpacity="0.7" />
              <stop offset="50%" stopColor={isAmber ? "#f97316" : "#1e293b"} stopOpacity="0.3" />
              <stop offset="100%" stopColor={isAmber ? "#ea580c" : "#10b981"} stopOpacity="0.7" />
            </linearGradient>

            <linearGradient id={`rx-cyan-${theme}`} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={isAmber ? "#f59e0b" : "#00d2ff"} />
              <stop offset="60%" stopColor={isAmber ? "#fbbf24" : "#3a7bd5"} />
              <stop offset="100%" stopColor="#ffffff" />
            </linearGradient>

            <linearGradient id={`rx-arrow-${theme}`} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={isAmber ? "#d97706" : "#059669"} />
              <stop offset="45%" stopColor={isAmber ? "#f59e0b" : "#10b981"} />
              <stop offset="100%" stopColor={isAmber ? "#fde68a" : "#34d399"} />
            </linearGradient>

            <linearGradient id={`rx-backslash-${theme}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isAmber ? "#f59e0b" : "#10b981"} />
              <stop offset="100%" stopColor={isAmber ? "#b45309" : "#047857"} />
            </linearGradient>

            <linearGradient id={`rx-rbody-${theme}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="75%" stopColor="#f8fafc" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>

            <filter id={`rx-shadow-${theme}`} x="-20%" y="-20%" width="150%" height="150%">
              <feDropShadow dx="1.5" dy="3" stdDeviation="2.5" floodColor="#000000" floodOpacity="0.7" />
            </filter>

            <filter id={`rx-glow-${theme}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="3.5" floodColor={isAmber ? "#f59e0b" : "#10b981"} floodOpacity="0.5" />
            </filter>
          </defs>

          {/* Squircle Base Container */}
          <rect
            x="2"
            y="2"
            width="116"
            height="116"
            rx="30"
            fill={`url(#rx-bg-${theme})`}
            stroke={`url(#rx-border-${theme})`}
            strokeWidth="2"
          />

          {/* Internal Emblem Group */}
          <g transform="translate(14, 18)">
            {/* X Backslash (bottom-left to top-right pass behind) */}
            <path
              d="M44 38 L68 64 C69.5 65.5 72 65.5 73.5 64 C75 62.5 75 60 73.5 58.5 L50 33 Z"
              fill={`url(#rx-backslash-${theme})`}
              filter={`url(#rx-shadow-${theme})`}
            />

            {/* Cyan Swoosh on R's Lower Left Foot */}
            <path
              d="M8 38 C8 48 12 58 20 62 C22 63 24 61.5 24 59.5 C24 52 24 45 24 38 Z"
              fill={`url(#rx-cyan-${theme})`}
            />

            {/* Main Stylized White "R" */}
            <path
              d="M8 10 
                 C8 7 10 5 13 5 
                 L35 5 
                 C45 5 52 11 52 21 
                 C52 29 46 34 38 36 
                 L48 58 
                 C49 60.5 47 63 44 63 
                 L37 63 
                 C35 63 33.5 61.8 32.5 60 
                 L24 41 
                 L24 59 
                 C24 61.2 22.2 63 20 63 
                 L12 63 
                 C9.8 63 8 61.2 8 59 
                 Z"
              fill={`url(#rx-rbody-${theme})`}
              filter={`url(#rx-shadow-${theme})`}
            />

            {/* Inside the R Loop: Resume Profile ID Card */}
            <rect
              x="18"
              y="11"
              width="26"
              height="20"
              rx="3.5"
              fill="#090d16"
              stroke="#1e293b"
              strokeWidth="1.4"
            />

            {/* User Avatar inside Resume Card */}
            <circle cx="25" cy="18" r="2.8" fill="#ffffff" />
            <path d="M21 27 C21 23.5 23 22.5 25 22.5 C27 22.5 29 23.5 29 27 Z" fill="#ffffff" />

            {/* Text Lines inside Resume Card */}
            <line x1="31" y1="17" x2="40" y2="17" stroke={isAmber ? "#fbbf24" : "#38bdf8"} strokeWidth="1.8" strokeLinecap="round" />
            <line x1="31" y1="21.5" x2="38.5" y2="21.5" stroke="#94a3b8" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="31" y1="26" x2="39.5" y2="26" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round" />

            {/* Upward Growth Arrow (Slash of the "X") */}
            <g filter={`url(#rx-glow-${theme})`}>
              <path
                d="M36 62 
                   C34.5 63.5 32 63.5 30.5 62 
                   C29 60.5 29 58 30.5 56.5 
                   L56 26 
                   L51 26 
                   C49.5 26 48.8 24.2 49.8 23.2 
                   L62 10.5 
                   C63 9.5 64.8 10.2 64.8 11.8 
                   L64.8 24 
                   C64.8 25.5 63 26.2 62 25.2 
                   L62 20 
                   L36 62 Z"
                fill={`url(#rx-arrow-${theme})`}
              />
            </g>
          </g>
        </svg>
      </div>

      {/* Brand Typography & Official Tagline */}
      {showText && (
        <div className="flex flex-col">
          <div className="flex items-center">
            <span className={`font-black tracking-tight text-white font-sans ${textMap[size]} leading-tight`}>
              Resume<span className={isAmber ? 'text-amber-400' : 'text-emerald-400'}>X</span>
            </span>
          </div>

          {/* Official Tagline from brand design */}
          {(showTagline || subtitle) && (
            <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-400 font-medium tracking-wide mt-0.5">
              {subtitle ? (
                <span>{subtitle}</span>
              ) : (
                <>
                  <span>Analyze</span>
                  <span className="text-emerald-400 font-bold">•</span>
                  <span>Improve</span>
                  <span className="text-cyan-400 font-bold">•</span>
                  <span className="text-slate-300">Get Hired</span>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
