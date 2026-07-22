import React from 'react';
import { Calculator, GitFork, Boxes, ShieldCheck } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange }) => {
  const items = [
    { id: 'index', label: 'Index Calculator', icon: Calculator, badge: 'CORE' },
    { id: 'differential', label: 'Differential Calc', icon: GitFork, badge: 'CORE' },
    { id: 'inventory', label: 'Gear Inventory', icon: Boxes, badge: 'DATA' },
  ];

  return (
    <aside className="hidden md:flex w-56 bg-[#111827] border-r border-white/10 p-3 flex-col justify-between shrink-0 select-none shadow-glass">
      {/* Navigation List */}
      <div className="space-y-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                isActive
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/40 shadow-glow'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>

              {item.badge && (
                <span
                  className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border shrink-0 ${
                    item.badge === 'CORE'
                      ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
                      : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Industrial License Bottom Card */}
      <div className="bg-[#0B1020] border border-slate-800 rounded-xl p-3">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200 mb-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Industrial License</span>
        </div>
        <p className="text-[10px] text-slate-400 leading-tight">
          Registered to <strong className="text-slate-300">Sondh Engineering Works</strong>.
        </p>
      </div>
    </aside>
  );
};
