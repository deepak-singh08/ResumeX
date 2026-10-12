import React from 'react';

interface ResumeXLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
  theme?: 'blue' | 'amber';
  subtitle?: string;
}

export const ResumeXLogo: React.FC<ResumeXLogoProps> = ({
  size = 'md',
  showText = true,
  className = '',
  theme = 'blue',
  subtitle
}) => {
  const sizeMap = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-13 h-13',
    xl: 'w-16 h-16'
  };

  const textMap = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl'
  };

  const isAmber = theme === 'amber';

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      {/* Modern High-Tech Vector Logo Emblem */}
      <div className={`relative ${sizeMap[size]} shrink-0 group`}>
        {/* Ambient Glow Backdrop */}
        <div
          className={`absolute -inset-1 rounded-2xl blur-md opacity-60 group-hover:opacity-90 transition duration-300 ${
            isAmber
              ? 'bg-gradient-to-r from-amber-500 to-orange-500'
              : 'bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-400'
          }`}
        />

        {/* Vector SVG Emblem - Never crops, never breaks, razor sharp */}
        <svg
          viewBox="0 0 48 48"
          fill="none"
          className="relative w-full h-full drop-shadow-md transform transition-transform group-hover:scale-105 duration-200"
        >
          <defs>
            <linearGradient id={`rx-bg-${theme}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isAmber ? "#291805" : "#0c1322"} />
              <stop offset="50%" stopColor={isAmber ? "#451a03" : "#172554"} />
              <stop offset="100%" stopColor={isAmber ? "#1c0b02" : "#030712"} />
            </linearGradient>

            <linearGradient id={`rx-border-${theme}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isAmber ? "#fbbf24" : "#38bdf8"} stopOpacity="0.9" />
              <stop offset="50%" stopColor={isAmber ? "#f97316" : "#6366f1"} stopOpacity="0.4" />
              <stop offset="100%" stopColor={isAmber ? "#ea580c" : "#2563eb"} stopOpacity="0.9" />
            </linearGradient>

            <linearGradient id={`rx-neon-${theme}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isAmber ? "#fde047" : "#38bdf8"} />
              <stop offset="100%" stopColor={isAmber ? "#f97316" : "#2563eb"} />
            </linearGradient>

            <linearGradient id={`rx-accent-${theme}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isAmber ? "#fb923c" : "#818cf8"} />
              <stop offset="100%" stopColor={isAmber ? "#ef4444" : "#06b6d4"} />
            </linearGradient>
          </defs>

          {/* Rounded Squircle Container */}
          <rect
            x="1.5"
            y="1.5"
            width="45"
            height="45"
            rx="12"
            fill={`url(#rx-bg-${theme})`}
            stroke={`url(#rx-border-${theme})`}
            strokeWidth="1.5"
          />

          {/* Minimalist Resume Document Sheet */}
          <path
            d="M12 11C12 9.89543 12.8954 9 14 9H24.5L32 16.5V37C32 38.1046 31.1046 39 30 39H14C12.8954 39 12 38.1046 12 37V11Z"
            fill={isAmber ? "#3c1b06" : "#1e293b"}
            fillOpacity="0.85"
            stroke={isAmber ? "#78350f" : "#334155"}
            strokeWidth="1.2"
          />
          {/* Folded Sheet Corner */}
          <path
            d="M24 9V16.5H32"
            stroke={isAmber ? "#9a3412" : "#475569"}
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Resume Data Indicator Lines */}
          <line x1="16" y1="15" x2="21" y2="15" stroke={isAmber ? "#fbbf24" : "#38bdf8"} strokeWidth="1.6" strokeLinecap="round" />
          <line x1="16" y1="20" x2="23" y2="20" stroke={isAmber ? "#d97706" : "#64748b"} strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.7" />
          <line x1="16" y1="25" x2="20" y2="25" stroke={isAmber ? "#d97706" : "#64748b"} strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.7" />

          {/* Futuristic Glowing "X" Crosshair */}
          <line
            x1="22"
            y1="19"
            x2="35"
            y2="33"
            stroke={`url(#rx-neon-${theme})`}
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <line
            x1="35"
            y1="19"
            x2="22"
            y2="33"
            stroke={`url(#rx-accent-${theme})`}
            strokeWidth="3.6"
            strokeLinecap="round"
          />

          {/* Central Match Fusion Glow Dot */}
          <circle cx="28.5" cy="26" r="2.2" fill="#ffffff" />
        </svg>
      </div>

      {/* Brand Typography */}
      {showText && (
        <div className="flex flex-col">
          <span className={`font-extrabold tracking-tight text-white font-sans ${textMap[size]} leading-none`}>
            Resume<span className={isAmber ? 'text-amber-400' : 'text-blue-500'}>X</span>
          </span>
          {subtitle && (
            <span className="text-[10px] text-slate-400 tracking-wide font-medium mt-0.5">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
