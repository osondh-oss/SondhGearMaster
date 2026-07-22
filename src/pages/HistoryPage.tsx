import React, { useState } from 'react';
import { History, Search, Trash2, Star, FileText, FileSpreadsheet, RotateCcw } from 'lucide-react';
import { useHistoryStore } from '../stores/useHistoryStore';
import { exportResultsToExcel, generateEngineeringPDFReport } from '../utils/exportUtils';

export const HistoryPage: React.FC = () => {
  const { history, toggleFavoriteHistory, deleteHistoryItem, clearHistory } = useHistoryStore();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  const filteredHistory = history.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      (item.results[0]?.machineName || '').toLowerCase().includes(search.toLowerCase());

    const matchesType = filterType === 'all' || item.type === filterType;
    const matchesFav = !showFavoritesOnly || item.isFavorite;

    return matchesSearch && matchesType && matchesFav;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <History className="w-6 h-6 text-amber-400" />
            <h2 className="text-xl font-extrabold text-white">Calculation History Log</h2>
            <span className="text-xs bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded font-mono">
              {history.length} LOGGED RECORDS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Review past gear calculations, recalculate combinations, and re-export PDF shop sheets.
          </p>
        </div>

        {history.length > 0 && (
          <button
            onClick={clearHistory}
            className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold transition-all"
          >
            Clear Entire Log
          </button>
        )}
      </div>

      {/* Search & Filters */}
      <div className="bg-[#111827] border border-white/10 rounded-16 p-4 shadow-glass flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search history..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none"
            />
          </div>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
          >
            <option value="all">All Types</option>
            <option value="index">Index Calculations</option>
            <option value="differential">Differential Calculations</option>
          </select>
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={showFavoritesOnly}
            onChange={(e) => setShowFavoritesOnly(e.target.checked)}
            className="rounded bg-slate-900 border-slate-700 text-amber-500 focus:ring-0"
          />
          <span>Show Favorites Only</span>
        </label>
      </div>

      {/* History Log List */}
      <div className="space-y-4">
        {filteredHistory.length > 0 ? (
          filteredHistory.map((item) => {
            const topResult = item.results[0];
            return (
              <div
                key={item.id}
                className="bg-[#111827] border border-white/10 hover:border-slate-700 rounded-16 p-5 shadow-glass space-y-3 transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleFavoriteHistory(item.id)}
                      className="text-slate-500 hover:text-amber-400"
                    >
                      <Star className={`w-4 h-4 ${item.isFavorite ? 'fill-amber-400 text-amber-400' : ''}`} />
                    </button>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        item.type === 'index'
                          ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                          : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                      }`}
                    >
                      {item.type.toUpperCase()}
                    </span>
                    <h3 className="text-sm font-bold text-slate-100">{item.title}</h3>
                  </div>

                  <div className="text-[11px] text-slate-400 font-mono">
                    {new Date(item.createdAt).toLocaleString()}
                  </div>
                </div>

                {topResult && (
                  <div className="p-3 bg-[#0B1020] rounded-xl border border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs font-mono">
                    <div>
                      <span className="text-slate-500 text-[10px] block">Top Gear Solution</span>
                      <span className="text-emerald-400 font-bold">
                        {topResult.gearC
                          ? `${topResult.gearA} / ${topResult.gearB} × ${topResult.gearC} / ${topResult.gearD}`
                          : `${topResult.gearA} / ${topResult.gearB}`}
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-500 text-[10px] block">Calculated Ratio</span>
                      <span className="text-slate-200 font-bold">{topResult.calculatedValue.toFixed(8)}</span>
                    </div>

                    <div>
                      <span className="text-slate-500 text-[10px] block">Error %</span>
                      <span className="text-cyan-400 font-bold">{topResult.errorPercentage.toFixed(6)}%</span>
                    </div>

                    <div>
                      <span className="text-slate-500 text-[10px] block">Machine Used</span>
                      <span className="text-slate-300">{topResult.machineName}</span>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 text-xs">
                  <span className="text-slate-500 font-mono text-[11px]">
                    {item.results.length} Total Solutions Calculated
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => generateEngineeringPDFReport(item.results, topResult, item.title)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 font-semibold flex items-center gap-1"
                    >
                      <FileText className="w-3.5 h-3.5" /> Export PDF Report
                    </button>

                    <button
                      onClick={() => deleteHistoryItem(item.id)}
                      className="p-1.5 rounded bg-slate-800 hover:bg-rose-500/20 text-rose-400"
                      title="Delete History Record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="bg-[#111827] border border-white/10 rounded-16 p-12 text-center text-xs text-slate-500">
            No history entries match your current search filters.
          </div>
        )}
      </div>
    </div>
  );
};
