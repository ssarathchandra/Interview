import React, { useId } from 'react';

interface ScoreRingProps {
  /** 0-100 */
  value: number;
  size?: number;
  stroke?: number;
  /** Small caption rendered under the number. */
  caption?: string;
  /** `dark` renders a track and text suited for ink backgrounds. */
  tone?: 'light' | 'dark';
}

/** Circular progress gauge with a brand gradient stroke. */
export const ScoreRing: React.FC<ScoreRingProps> = ({
  value,
  size = 120,
  stroke = 10,
  caption,
  tone = 'light',
}) => {
  const gradientId = `ring-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const isDark = tone === 'dark';

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={isDark ? '#a99bff' : '#7a68fb'} />
            <stop offset="100%" stopColor={isDark ? '#5eead4' : '#06b6d4'} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          stroke={isDark ? 'rgba(255,255,255,0.1)' : '#e8eaf3'}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          stroke={`url(#${gradientId})`}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 900ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={`font-display font-extrabold leading-none tracking-tight ${
            isDark ? 'text-white' : 'text-slate-900'
          }`}
          style={{ fontSize: size * 0.27 }}
        >
          {clamped}
          <span className="font-semibold opacity-60" style={{ fontSize: size * 0.14 }}>
            %
          </span>
        </span>
        {caption && (
          <span
            className={`mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${
              isDark ? 'text-ink-300' : 'text-slate-500'
            }`}
          >
            {caption}
          </span>
        )}
      </div>
    </div>
  );
};

export default ScoreRing;
