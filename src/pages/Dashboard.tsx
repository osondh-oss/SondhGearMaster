import React from 'react';
import {
  Calculator,
  GitFork,
  Boxes,
  Cpu,
  Clock,
  ArrowUpRight,
  ShieldCheck,
  Award,
  Sparkles,
  Zap,
  TrendingUp,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { useMachineStore } from '../stores/useMachineStore';
import { useInventoryStore } from '../stores/useInventoryStore';
import { useHistoryStore } from '../stores/useHistoryStore';

interface DashboardProps {
  onNavigate: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { machines, getSelectedMachine } = useMachineStore();
  const { getActiveInventory, getInventoryStats, inventories } = useInventoryStore();
  const { history } = useHistoryStore();

  const selectedMachine = getSelectedMachine();
  const activeInventory = getActiveInventory();
  const stats = getInventoryStats();

  // Prepare chart data for gear tooth distribution in active inventory
  const gearDistributionData = (activeInventory.gears || [])
    .slice(0, 15)
    .map((g) => ({
      teeth: `${g.teeth}T`,
      quantity: g.quantity,
      available: g.available,
    }));

  const recentHistory = history.slice(0, 5);

  return (
    <div className="space-y-6 pb-12">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#111827] via-[#162032] to-[#0F172A] border border-white/10 p-6 shadow-glass">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 right-1/4 -mb-10 w-60 h-60 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-mono font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Sondh Engineering Works
              </span>
              <span className="text-xs text-slate-400 font-mono">v1.0 Commercial Release</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Sondh GearMaster <span className="text-blue-500">Pro</span>
            </h2>
            <p className="text-slate-400 text-xs md:text-sm mt-1 max-w-2xl leading-relaxed">
              Industrial Gear Hobbing Index & Differential Change Gear Solver Engine. Calculate high-precision gear trains in milliseconds.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('index-calculator')}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-glow flex items-center gap-2"
            >
              <Calculator className="w-4 h-4" /> Index Calculator
            </button>

            <button
              onClick={() => onNavigate('diff-calculator')}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-slate-700 text-xs font-bold transition-all flex items-center gap-2"
            >
              <GitFork className="w-4 h-4" /> Differential Calc
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Machine Profile */}
        <div className="bg-[#111827] border border-white/10 rounded-16 p-4 shadow-glass hover:border-blue-500/30 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Active Machine</span>
            <div className="p-2 rounded-lg bg-blue-600/20 text-blue-400">
              <Cpu className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-base font-bold text-white truncate">{selectedMachine.name}</h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Constant K = {selectedMachine.indexConstant}
            </p>
          </div>
          <button
            onClick={() => onNavigate('machines')}
            className="mt-3 text-[11px] text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1"
          >
            Change Machine Profile <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>

        {/* Active Gear Inventory */}
        <div className="bg-[#111827] border border-white/10 rounded-16 p-4 shadow-glass hover:border-emerald-500/30 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Current Inventory</span>
            <div className="p-2 rounded-lg bg-emerald-600/20 text-emerald-400">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-base font-bold text-white truncate">{activeInventory.name}</h3>
            <p className="text-xs text-emerald-400 font-mono mt-0.5">
              {stats.totalQuantity} Gears Total ({stats.uniqueTeethCount} Unique)
            </p>
          </div>
          <button
            onClick={() => onNavigate('inventory')}
            className="mt-3 text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
          >
            Manage Gear Set <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>

        {/* Total Available Inventories */}
        <div className="bg-[#111827] border border-white/10 rounded-16 p-4 shadow-glass hover:border-cyan-500/30 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Inventory Sets</span>
            <div className="p-2 rounded-lg bg-cyan-600/20 text-cyan-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-xl font-extrabold text-white font-mono">{inventories.length} Sets</h3>
            <p className="text-xs text-slate-400 mt-0.5">Range: {stats.smallestGear}T to {stats.largestGear}T</p>
          </div>
          <button
            onClick={() => onNavigate('inventory')}
            className="mt-3 text-[11px] text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1"
          >
            View All Sets <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>

        {/* Saved Calculations */}
        <div className="bg-[#111827] border border-white/10 rounded-16 p-4 shadow-glass hover:border-amber-500/30 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Saved History</span>
            <div className="p-2 rounded-lg bg-amber-600/20 text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-xl font-extrabold text-white font-mono">{history.length} Calculations</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {history.filter((h) => h.isFavorite).length} Favorites
            </p>
          </div>
          <button
            onClick={() => onNavigate('history')}
            className="mt-3 text-[11px] text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1"
          >
            Open History Log <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Main Content Grid: Chart & Recent Log */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Inventory Distribution Chart */}
        <div className="lg:col-span-2 bg-[#111827] border border-white/10 rounded-16 p-5 shadow-glass space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div>
              <h3 className="text-sm font-bold text-slate-200">Active Inventory Gear Stock Distribution</h3>
              <p className="text-xs text-slate-400">
                Stock counts for teeth in <strong className="text-emerald-400">{activeInventory.name}</strong>
              </p>
            </div>
            <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded border border-cyan-500/20">
              {stats.uniqueTeethCount} Sizes
            </span>
          </div>

          <div className="h-64 w-full pt-2">
            {gearDistributionData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={gearDistributionData}>
                  <XAxis dataKey="teeth" stroke="#64748B" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#111827',
                      borderColor: 'rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      color: '#F8FAFC',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="quantity" fill="#3B82F6" radius={[4, 4, 0, 0]}>
                    {gearDistributionData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#3B82F6' : '#06B6D4'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                No gears in active inventory set.
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Machine Profiles Quick Card */}
        <div className="bg-[#111827] border border-white/10 rounded-16 p-5 shadow-glass space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <h3 className="text-sm font-bold text-slate-200">Registered Machine Library</h3>
            <button
              onClick={() => onNavigate('machines')}
              className="text-xs text-blue-400 hover:underline"
            >
              View All ({machines.length})
            </button>
          </div>

          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {machines.map((m) => (
              <div
                key={m.id}
                className={`p-3 rounded-xl border text-xs transition-all ${
                  m.id === selectedMachine.id
                    ? 'bg-blue-600/10 border-blue-500/40 text-slate-200'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between font-semibold text-slate-200">
                  <span>{m.name}</span>
                  <span className="font-mono text-[11px] text-cyan-400">K={m.indexConstant}</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">{m.manufacturer} — {m.model}</div>
                <div className="text-[10px] font-mono text-slate-500 mt-1 truncate">{m.indexFormula}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Calculations Table */}
      <div className="bg-[#111827] border border-white/10 rounded-16 p-5 shadow-glass space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div>
            <h3 className="text-sm font-bold text-slate-200">Recent Engineering Calculations</h3>
            <p className="text-xs text-slate-400">Latest change gear solutions executed</p>
          </div>
          <button
            onClick={() => onNavigate('history')}
            className="text-xs text-blue-400 hover:underline font-semibold"
          >
            Full Calculation History →
          </button>
        </div>

        {recentHistory.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-semibold uppercase text-[10px]">
                  <th className="py-2.5 px-3">Title / Type</th>
                  <th className="py-2.5 px-3">Target Value</th>
                  <th className="py-2.5 px-3">Top Gear Combo</th>
                  <th className="py-2.5 px-3">Error %</th>
                  <th className="py-2.5 px-3">Machine</th>
                  <th className="py-2.5 px-3 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {recentHistory.map((h) => {
                  const topResult = h.results[0];
                  return (
                    <tr key={h.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-2.5 px-3 font-semibold text-slate-200">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${
                              h.type === 'index'
                                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                                : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                            }`}
                          >
                            {h.type.toUpperCase()}
                          </span>
                          <span>{h.title}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-cyan-400">
                        {topResult?.targetValue ? topResult.targetValue.toFixed(6) : '-'}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-emerald-400 font-bold">
                        {topResult ? (
                          topResult.gearC ? (
                            `${topResult.gearA} / ${topResult.gearB} × ${topResult.gearC} / ${topResult.gearD}`
                          ) : (
                            `${topResult.gearA} / ${topResult.gearB}`
                          )
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-300">
                        {topResult ? `${topResult.errorPercentage.toFixed(5)}%` : '-'}
                      </td>
                      <td className="py-2.5 px-3 text-slate-400">{topResult?.machineName || '-'}</td>
                      <td className="py-2.5 px-3 text-right text-slate-400 text-[11px]">
                        {new Date(h.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-xs text-slate-500">
            No calculations logged yet. Run your first calculation in the Index or Differential Calculator module!
          </div>
        )}
      </div>
    </div>
  );
};
