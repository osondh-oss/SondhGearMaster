import React from 'react';
import { useAppStore } from '../../stores/useAppStore';

export const Header: React.FC = () => {
  const { theme, toggleTheme } = useAppStore();

  return (
    <header className="min-h-14 sm:min-h-16 pt-[env(safe-area-inset-top)] bg-white dark:bg-[#111113] border-b border-black/[0.08] dark:border-white/[0.08] px-4 sm:px-6 flex items-center justify-between select-none shrink-0 transition-colors duration-200">
      {/* Left: Brand Logo & Title */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden shrink-0 shadow-sm border border-black/[0.08] dark:border-white/[0.12]">
          <img
            src="/icons/icon-192.png"
            alt="Sondh GearMaster Pro"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="leading-tight">
          <div className="flex items-center gap-2">
            <h1 className="text-sm sm:text-[17px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tracking-tight font-sans">
              Sondh <span className="font-normal text-[#6E6E73] dark:text-[#A1A1AA]">GearMaster</span>
            </h1>
            <span className="px-1.5 py-0.5 rounded-md bg-black/[0.05] dark:bg-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F7] text-[9px] sm:text-[10px] font-mono font-semibold tracking-wider border border-black/[0.06] dark:border-white/[0.08]">
              PRO
            </span>
          </div>
          <p className="text-[9px] sm:text-[10px] text-[#6E6E73] dark:text-[#71717A] font-medium tracking-[0.14em] uppercase mt-0.5">
            Sondh Engineering Works
          </p>
        </div>
      </div>

      {/* Right: Tactile Glass Theme Switcher */}
      <button
        type="button"
        role="switch"
        aria-checked={theme === 'dark'}
        data-theme={theme}
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        title="Toggle Light / Dark Mode"
        className="theme-switch"
      >
        <span className="theme-switch-label theme-switch-label-dark">DARK</span>
        <span className="theme-switch-label theme-switch-label-light">DAY</span>
        <span className="theme-switch-thumb">
          <span className="theme-switch-notch" />
        </span>
      </button>
    </header>
  );
};
