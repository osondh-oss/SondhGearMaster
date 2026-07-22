import React from 'react';
import { Cog, Sun, Moon } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';

export const Header: React.FC = () => {
  const { theme, toggleTheme } = useAppStore();

  return (
    <header className="h-14 sm:h-16 bg-[#0B1020] dark:bg-[#0B1020] light:bg-white border-b border-slate-800/90 dark:border-slate-800/90 light:border-slate-200 px-3.5 sm:px-6 flex items-center justify-between select-none shrink-0 shadow-sm transition-colors duration-200">
      {/* Left: Brand Logo & Title */}
      <div className="flex items-center gap-2.5 sm:gap-3.5">
        {/* Squircle Icon Badge */}
        <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-blue-600 via-cyan-400 to-emerald-400 p-[1.5px] shadow-glow">
          <div className="w-full h-full bg-[#0B1020] dark:bg-[#0B1020] light:bg-slate-900 rounded-[10px] sm:rounded-[14px] flex items-center justify-center">
            <Cog className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400" />
          </div>
        </div>

        {/* Brand Text Stack */}
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <h1 className="text-sm sm:text-lg font-extrabold text-white dark:text-white light:text-slate-900 tracking-tight font-sans">
              SONDH <span className="text-blue-500">GearMaster</span>
            </h1>
            <span className="px-1.5 py-0.5 rounded-md sm:rounded-lg border border-cyan-500/60 bg-cyan-500/10 text-cyan-400 text-[10px] sm:text-xs font-mono font-bold tracking-wider">
              PRO
            </span>
          </div>
          <p className="text-[8px] sm:text-[10px] text-slate-400 dark:text-slate-400 light:text-slate-500 font-mono font-bold tracking-[0.18em] sm:tracking-[0.22em] uppercase">
            SONDH ENGINEERING WORKS
          </p>
        </div>
      </div>

      {/* Right: Theme Switcher Toggle Button */}
      <button
        onClick={toggleTheme}
        className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-slate-800/80 dark:bg-slate-800/80 light:bg-slate-100 hover:bg-slate-700 dark:hover:bg-slate-700 light:hover:bg-slate-200 border border-slate-700/60 dark:border-slate-700/60 light:border-slate-300 text-slate-200 dark:text-slate-200 light:text-slate-700 font-mono text-xs font-semibold flex items-center gap-2 transition-all shadow-sm active:scale-95"
        title="Toggle Light / Dark Mode"
      >
        {theme === 'dark' ? (
          <>
            <Sun className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Light</span>
          </>
        ) : (
          <>
            <Moon className="w-4 h-4 text-blue-600" />
            <span className="hidden sm:inline">Dark</span>
          </>
        )}
      </button>
    </header>
  );
};
