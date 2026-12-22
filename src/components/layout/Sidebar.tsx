import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { AppTab } from '../../types';
import { NAV_ITEMS } from '../../constants/navigation';

interface SidebarProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange }) => {
  return (
    <aside
      aria-label="Primary navigation"
      className="hidden md:flex w-60 p-3.5 flex-col justify-between shrink-0 select-none transition-colors duration-200 bg-[#FBFBFD] dark:bg-[#111113] border-r border-black/[0.08] dark:border-white/[0.08]"
    >
      <div className="space-y-4">
        <div className="px-3 pt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#86868B] dark:text-[#71717A]">
          Workspace
        </div>
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                  isActive
                    ? 'bg-white dark:bg-[#1C1C1F] text-[#1D1D1F] dark:text-[#F5F5F7] border border-black/[0.08] dark:border-white/[0.1] shadow-sm font-semibold'
                    : 'text-[#6E6E73] dark:text-[#A1A1AA] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] hover:bg-black/[0.04] dark:hover:bg-white/[0.05] border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive
                        ? 'text-[#0071E3] dark:text-[#2997FF]'
                        : 'text-[#86868B] dark:text-[#71717A] group-hover:text-[#1D1D1F] dark:group-hover:text-[#D4D4D8]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>

                <span
                  className={`text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded-md shrink-0 ${
                    isActive
                      ? 'bg-black/[0.05] dark:bg-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F7]'
                      : 'text-[#86868B] dark:text-[#71717A]'
                  }`}
                >
                  {item.badge}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Industrial License Footer Card */}
      <div className="rounded-2xl p-3.5 border transition-colors bg-[#F5F5F7] dark:bg-[#18181B] border-black/[0.06] dark:border-white/[0.08]">
        <div className="flex items-center gap-1.5 text-xs font-semibold mb-1 text-[#1D1D1F] dark:text-[#F5F5F7]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#34C759] dark:text-[#30D158]" />
          <span>Industrial License</span>
        </div>
        <p className="text-[11px] leading-relaxed text-[#6E6E73] dark:text-[#A1A1AA]">
          Registered to <strong className="font-semibold text-[#1D1D1F] dark:text-[#E4E4E7]">Sondh Engineering Works</strong>.
        </p>
      </div>
    </aside>
  );
};
