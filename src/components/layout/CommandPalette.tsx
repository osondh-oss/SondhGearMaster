import React, { useState, useEffect } from 'react';
import {
  Search,
  Calculator,
  GitFork,
  Code2,
  Boxes,
  Cpu,
  History,
  FileSpreadsheet,
  Settings,
  X,
  ArrowRight,
} from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose, onNavigate }) => {
  const [query, setQuery] = useState('');

  // Keyboard shortcut listener for ESC to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const commands = [
    { id: 'index-calculator', title: 'Index / Change Gear Calculator', desc: 'Calculate gear ratio combinations for hobbing machines', icon: Calculator, category: 'Calculators' },
    { id: 'diff-calculator', title: 'Differential Gear Calculator', desc: 'Calculate ratio for helical lead, module, and helix angle', icon: GitFork, category: 'Calculators' },
    { id: 'formula-builder', title: 'Visual Formula Builder', desc: 'Construct and edit custom gear math expressions', icon: Code2, category: 'Tools' },
    { id: 'inventory', title: 'Gear Inventory Management', desc: 'Manage gear stock, set counts, conditions, and locations', icon: Boxes, category: 'Data' },
    { id: 'machines', title: 'Machine Profiles Library', desc: 'View and create machine parameters and index constants', icon: Cpu, category: 'Data' },
    { id: 'history', title: 'Calculation History Log', desc: 'Review, search, and recalculate past gear results', icon: History, category: 'Records' },
    { id: 'reports', title: 'Generate PDF & Excel Reports', desc: 'Export engineering calculation sheets and shop prints', icon: FileSpreadsheet, category: 'Export' },
    { id: 'settings', title: 'System Settings', icon: Settings, desc: 'Configure themes, decimal precision, and backups', category: 'System' },
  ];

  const filteredCommands = commands.filter(
    (c) =>
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      c.desc.toLowerCase().includes(query.toLowerCase()) ||
      c.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-24 p-4 animate-in fade-in duration-200">
      <div className="bg-[#111827] border border-white/15 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3 border-b border-white/10 gap-3">
          <Search className="w-5 h-5 text-blue-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or jump to module..."
            className="w-full bg-transparent text-slate-100 placeholder:text-slate-500 focus:outline-none text-sm font-medium"
          />
          {query && (
            <button onClick={() => setQuery('')} className="text-slate-500 hover:text-slate-300">
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="bg-slate-800 border border-slate-700 text-slate-400 text-[10px] px-1.5 py-0.5 rounded font-mono">
            ESC
          </kbd>
        </div>

        {/* Command List */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filteredCommands.length > 0 ? (
            filteredCommands.map((cmd) => {
              const Icon = cmd.icon;
              return (
                <button
                  key={cmd.id}
                  onClick={() => {
                    onNavigate(cmd.id);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-blue-600/15 border border-transparent hover:border-blue-500/30 transition-all text-left group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-800 group-hover:bg-blue-600/30 text-blue-400">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-200 group-hover:text-blue-300">
                        {cmd.title}
                      </div>
                      <div className="text-[11px] text-slate-400">{cmd.desc}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono">
                      {cmd.category}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              );
            })
          ) : (
            <div className="p-8 text-center text-slate-400 text-xs">
              No matching commands or modules found.
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="px-4 py-2 bg-slate-900/60 border-t border-white/5 text-[10px] text-slate-500 flex justify-between">
          <span>Use ↑ ↓ keys to navigate</span>
          <span>Sondh GearMaster Pro Command Center</span>
        </div>
      </div>
    </div>
  );
};
