import React from 'react';
import { Calculator, GitFork, Boxes } from 'lucide-react';

interface MobileNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ activeTab, onTabChange }) => {
  const items = [
    { id: 'index', label: 'Index', icon: Calculator },
    { id: 'differential', label: 'Differential', icon: GitFork },
    { id: 'inventory', label: 'Inventory', icon: Boxes },
  ];

  return (
    <nav className="md:hidden bg-[#111827] border-t border-white/10 px-3 py-1 flex items-center justify-around shrink-0 select-none z-50 shadow-lg">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`flex flex-col items-center justify-center py-1 px-4 rounded-xl transition-all ${
              isActive
                ? 'text-blue-400 bg-blue-600/15 border border-blue-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Icon className={`w-5 h-5 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
            <span className="text-[10px] font-mono font-bold tracking-tight mt-0.5">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
