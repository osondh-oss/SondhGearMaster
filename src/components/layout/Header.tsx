import React from 'react';
import { Cog } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="h-16 bg-[#0B1020] border-b border-slate-800/90 px-6 flex items-center justify-between select-none shrink-0 shadow-sm">
      {/* Left: Brand Logo & Title matching exact screenshot */}
      <div className="flex items-center gap-3.5">
        {/* Squircle Icon Badge with Glowing Cyan/Blue Border */}
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-600 via-cyan-400 to-emerald-400 p-[1.5px] shadow-glow">
          <div className="w-full h-full bg-[#0B1020] rounded-[14px] flex items-center justify-center">
            <Cog className="w-5 h-5 text-cyan-400" />
          </div>
        </div>

        {/* Brand Text Stack */}
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-extrabold text-white tracking-tight font-sans">
              SONDH <span className="text-blue-500">GearMaster</span>
            </h1>
            <span className="px-2 py-0.5 rounded-lg border border-cyan-500/60 bg-cyan-500/10 text-cyan-400 text-xs font-mono font-bold tracking-wider">
              PRO
            </span>
          </div>
          <p className="text-[10px] text-slate-400 font-mono font-bold tracking-[0.22em] uppercase">
            SONDH ENGINEERING WORKS
          </p>
        </div>
      </div>
    </header>
  );
};
