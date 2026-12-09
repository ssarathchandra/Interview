import React, { useId } from 'react';

interface LogoMarkProps {
  className?: string;
}

/** Brand mark: a rounded square holding a voice waveform and a signal dot. */
export const LogoMark: React.FC<LogoMarkProps> = ({ className = 'w-9 h-9' }) => {
  const gradientId = `pm-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop stopColor="#8b7bff" />
          <stop offset="1" stopColor="#4e39d6" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill={`url(#${gradientId})`} />
      <rect x="10" y="17" width="3.6" height="8" rx="1.8" fill="#fff" fillOpacity=".75" />
      <rect x="16.2" y="11" width="3.6" height="18" rx="1.8" fill="#fff" />
      <rect x="22.4" y="14" width="3.6" height="12" rx="1.8" fill="#fff" fillOpacity=".9" />
      <circle cx="30.5" cy="20" r="2" fill="#67e8f9" />
    </svg>
  );
};

interface LogoProps {
  variant?: 'light' | 'dark';
  className?: string;
  markClassName?: string;
}

/** Mark + wordmark. `variant="dark"` is for use on dark (ink) backgrounds. */
export const Logo: React.FC<LogoProps> = ({ variant = 'light', className = '', markClassName }) => (
  <span className={`inline-flex items-center gap-2.5 ${className}`}>
    <LogoMark className={markClassName ?? 'w-9 h-9 shrink-0 drop-shadow-sm'} />
    <span
      className={`font-display text-[1.15rem] font-extrabold tracking-tight ${
        variant === 'dark' ? 'text-white' : 'text-slate-900'
      }`}
    >
      PrepMind<span className={variant === 'dark' ? 'text-indigo-300' : 'text-indigo-600'}>.ai</span>
    </span>
  </span>
);

export default Logo;
