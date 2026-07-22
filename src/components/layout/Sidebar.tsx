import React from 'react';
import { Calculator, GitFork, Boxes, ShieldCheck } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange }) => {
  const { theme } = useAppStore();
  const isDark = theme === 'dark';

  const items = [
    { id: 'index', label: 'Index Calculator', icon: Calculator, badge: 'CORE' },
    { id: 'differential', label: 'Differential Calc', icon: GitFork, badge: 'CORE' },
    { id: 'inventory', label: 'Gear Inventory', icon: Boxes, badge: 'DATA' },
  ];

  return (
    <aside
      className={`hidden md:flex w-56 p-3 flex-col justify-between shrink-0 select-none transition-colors duration-200 ${
        isDark
          ? 'bg-[#111827] border-r border-white/10 shadow-glass'
          : 'bg-white border-r border-slate-200 shadow-sm'
      }`}
    >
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
                  ? isDark
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/40 shadow-glow'
                    : 'bg-blue-50 text-blue-600 border border-blue-200 font-bold'
                  : isDark
                  ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive
                      ? isDark
                        ? 'text-blue-400'
                        : 'text-blue-600'
                      : isDark
                      ? 'text-slate-500 group-hover:text-slate-300'
                      : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>

              {item.badge && (
                <span
                  className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border shrink-0 ${
                    item.badge === 'CORE'
                      ? isDark
                        ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
                        : 'bg-cyan-50 text-cyan-700 border-cyan-200'
                      : isDark
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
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
      <div
        className={`rounded-xl p-3 border transition-colors ${
          isDark ? 'bg-[#0B1020] border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}
      >
        <div className="flex items-center gap-1.5 text-xs font-bold mb-1">
          <ShieldCheck className={`w-3.5 h-3.5 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`} />
          <span className={isDark ? 'text-slate-200' : 'text-slate-800'}>Industrial License</span>
        </div>
        <p className={`text-[10px] leading-tight ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          Registered to <strong className={isDark ? 'text-slate-300' : 'text-slate-700'}>Sondh Engineering Works</strong>.
        </p>
      </div>
    </aside>
  );
};
