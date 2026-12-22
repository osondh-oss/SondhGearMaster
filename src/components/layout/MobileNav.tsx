import React from 'react';
import { AppTab } from '../../types';
import { NAV_ITEMS } from '../../constants/navigation';

interface MobileNavProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ activeTab, onTabChange }) => {
  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden px-3 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] flex items-center justify-around shrink-0 select-none z-50 transition-colors duration-200 bg-white/90 dark:bg-[#111113]/90 backdrop-blur-xl border-t border-black/[0.08] dark:border-white/[0.08]"
    >
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onTabChange(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`flex flex-col items-center justify-center py-1 px-4 rounded-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
              isActive
                ? 'text-[#0071E3] dark:text-[#2997FF]'
                : 'text-[#6E6E73] dark:text-[#A1A1AA] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] font-medium tracking-tight mt-0.5">
              {item.mobileLabel}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
