import React from 'react';
import { LogoMark } from './Logo';

interface FullPageLoaderProps {
  label?: string;
}

export const FullPageLoader: React.FC<FullPageLoaderProps> = ({ label = 'Loading PrepMind AI' }) => (
  <div className="min-h-screen bg-[#f5f6fa] flex items-center justify-center font-sans">
    <div className="flex flex-col items-center gap-5">
      <div className="relative">
        <div className="absolute inset-0 rounded-2xl bg-indigo-500/30 blur-xl animate-pulse-subtle" />
        <LogoMark className="relative w-14 h-14" />
      </div>
      <div className="flex items-center gap-1.5" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className="w-1 h-5 rounded-full bg-indigo-500 origin-center animate-wave"
            style={{ animationDelay: `${i * 0.12}s` }}
          />
        ))}
      </div>
      <p className="text-sm font-medium text-slate-500" role="status">
        {label}…
      </p>
    </div>
  </div>
);

export default FullPageLoader;
