import React, { useState, useEffect } from 'react';
import { useAppStore } from '../stores/useAppStore';
import { calculateGearCombinations } from '../engine/solver';
import { CalculationResultRow } from '../types';
import { MathFormula } from '../components/ui/MathFormula';

export const DiffCalculator: React.FC = () => {
  const { gears, formulaConfig, theme } = useAppStore();
  const isDark = theme === 'dark';

  const [diffConstant, setDiffConstant] = useState<string>(
    formulaConfig.defaultDiffConstant.toString()
  );
  const [helixAngle, setHelixAngle] = useState<string>('15.5');
  const [moduleVal, setModuleVal] = useState<string>('3.0');
  const [hobStarts, setHobStarts] = useState<string>('1');

  const [results, setResults] = useState<CalculationResultRow[]>([]);
  const [copiedRank, setCopiedRank] = useState<number | null>(null);

  const radHelix = (parseFloat(helixAngle) * Math.PI) / 180;
  const targetRatio =
    (parseFloat(diffConstant) * Math.sin(radHelix)) / (parseFloat(moduleVal) * parseFloat(hobStarts));

  // Auto-solve whenever inputs change
  useEffect(() => {
    if (!targetRatio || isNaN(targetRatio) || targetRatio <= 0) {
      setResults([]);
      return;
    }
    const solved = calculateGearCombinations(targetRatio, gears, 100);
    setResults(solved);
  }, [diffConstant, helixAngle, moduleVal, hobStarts, gears]);

  const handleCopyRow = (r: CalculationResultRow) => {
    const text = `A=${r.gearA}T, B=${r.gearB}T, C=${r.gearC}T, D=${r.gearD}T (Ratio: ${r.calculatedValue.toFixed(8)})`;
    navigator.clipboard.writeText(text);
    setCopiedRank(r.rank);
    setTimeout(() => setCopiedRank(null), 1500);
  };

  return (
    <div className="h-full flex flex-col space-y-2.5 sm:space-y-3 overflow-hidden select-none">
      {/* Top Center Differential Formula Display */}
      <div
        className={`border rounded-xl sm:rounded-2xl px-3 py-2 sm:px-6 sm:py-3 text-center shrink-0 transition-colors ${
          isDark
            ? 'bg-gradient-to-b from-[#111827] to-[#0F172A] border-white/10 shadow-glass'
            : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <MathFormula useMachineConstant={true} machineConstant={parseFloat(diffConstant) || 9.549296} type="differential" />
      </div>

      {/* Control Strip */}
      <div
        className={`border rounded-xl px-3 py-2.5 sm:px-5 sm:py-3 shrink-0 transition-colors ${
          isDark ? 'bg-[#111827] border-white/10 shadow-glass' : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 flex-1">
            <div className="flex items-center gap-1.5">
              <label className={`font-semibold whitespace-nowrap ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Constant (K):</label>
              <input
                type="number"
                step="any"
                value={diffConstant}
                onChange={(e) => setDiffConstant(e.target.value)}
                className={`w-18 sm:w-20 border rounded-lg px-2 py-1.5 text-base sm:text-sm font-bold focus:outline-none focus:border-blue-500 ${
                  isDark ? 'bg-[#0B1020] border-slate-700/80 text-slate-100' : 'bg-slate-100 border-slate-300 text-slate-900'
                }`}
              />
            </div>

            <div className="flex items-center gap-1.5">
              <label className={`font-semibold whitespace-nowrap ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Helix (°):</label>
              <input
                type="number"
                step="any"
                value={helixAngle}
                onChange={(e) => setHelixAngle(e.target.value)}
                className={`w-14 sm:w-16 border rounded-lg px-2 py-1.5 text-base sm:text-sm font-bold focus:outline-none focus:border-blue-500 ${
                  isDark ? 'bg-[#0B1020] border-slate-700/80 text-slate-100' : 'bg-slate-100 border-slate-300 text-slate-900'
                }`}
              />
            </div>

            <div className="flex items-center gap-1.5">
              <label className={`font-semibold whitespace-nowrap ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Module (M):</label>
              <input
                type="number"
                step="any"
                value={moduleVal}
                onChange={(e) => setModuleVal(e.target.value)}
                className={`w-14 sm:w-16 border rounded-lg px-2 py-1.5 text-base sm:text-sm font-bold focus:outline-none focus:border-blue-500 ${
                  isDark ? 'bg-[#0B1020] border-slate-700/80 text-slate-100' : 'bg-slate-100 border-slate-300 text-slate-900'
                }`}
              />
            </div>

            <div className="flex items-center gap-1.5">
              <label className={`font-semibold whitespace-nowrap ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Starts (S):</label>
              <select
                value={hobStarts}
                onChange={(e) => setHobStarts(e.target.value)}
                className={`border rounded-lg px-2 py-1.5 text-base sm:text-sm font-bold focus:outline-none focus:border-blue-500 ${
                  isDark ? 'bg-[#0B1020] border-slate-700/80 text-slate-100' : 'bg-slate-100 border-slate-300 text-slate-900'
                }`}
              >
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
              </select>
            </div>
          </div>

          <div className={`hidden sm:flex items-center gap-2 text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Real-time Differential Solver</span>
          </div>
        </div>
      </div>

      {/* Hero Results Table */}
      <div
        className={`flex-1 border rounded-xl sm:rounded-2xl overflow-hidden flex flex-col min-h-0 transition-colors ${
          isDark ? 'bg-[#111827] border-white/10 shadow-glass' : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div
          className={`px-3.5 py-2 sm:px-5 sm:py-2.5 border-b flex items-center justify-between text-xs font-mono shrink-0 ${
            isDark ? 'bg-slate-900/90 border-white/10 text-slate-200' : 'bg-slate-100 border-slate-200 text-slate-800'
          }`}
        >
          <span className="font-bold tracking-wide text-[11px] sm:text-xs">Differential ({results.length})</span>
          <span className={`text-[11px] sm:text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Target: <strong className={`font-bold font-mono ${isDark ? 'text-cyan-400' : 'text-blue-600'}`}>{targetRatio.toFixed(8)}</strong>
          </span>
        </div>

        <div className="flex-1 overflow-auto -webkit-overflow-scrolling-touch">
          {results.length > 0 ? (
            <table className="w-full min-w-[560px] text-left text-xs font-mono border-collapse">
              <thead
                className={`sticky top-0 uppercase text-[10px] z-10 border-b font-bold tracking-wider ${
                  isDark ? 'bg-[#0B1020] text-slate-400 border-white/10' : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                <tr>
                  <th className="py-2.5 px-3.5">Rank</th>
                  <th className="py-2.5 px-3.5">Gear A</th>
                  <th className="py-2.5 px-3.5">Gear B</th>
                  <th className="py-2.5 px-3.5">Gear C</th>
                  <th className="py-2.5 px-3.5">Gear D</th>
                  <th className="py-2.5 px-3.5">Calculated Value</th>
                  <th className="py-2.5 px-3.5 text-right">Error %</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isDark ? 'divide-white/5' : 'divide-slate-100'}`}>
                {results.map((res) => (
                  <tr
                    key={res.rank}
                    onClick={() => handleCopyRow(res)}
                    className={`cursor-pointer transition-colors ${
                      isDark
                        ? 'hover:bg-blue-600/15 active:bg-blue-600/25'
                        : 'hover:bg-blue-50 active:bg-blue-100'
                    }`}
                    title="Tap to copy combination"
                  >
                    <td className={`py-2.5 px-3.5 font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>#{res.rank}</td>
                    <td className={`py-2.5 px-3.5 font-bold text-sm ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>{res.gearA}T</td>
                    <td className={`py-2.5 px-3.5 font-bold text-sm ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>{res.gearB}T</td>
                    <td className={`py-2.5 px-3.5 font-bold text-sm ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`}>{res.gearC ? `${res.gearC}T` : '-'}</td>
                    <td className={`py-2.5 px-3.5 font-bold text-sm ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`}>{res.gearD ? `${res.gearD}T` : '-'}</td>
                    <td className={`py-2.5 px-3.5 font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{res.calculatedValue.toFixed(8)}</td>
                    <td className="py-2.5 px-3.5 text-right font-bold flex items-center justify-end gap-2">
                      {res.errorPercentage < 0.000001 ? (
                        <span className={`px-1.5 py-0.5 rounded border text-[9px] font-bold ${
                          isDark ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-emerald-50 text-emerald-700 border-emerald-300'
                        }`}>
                          EXACT 0.00%
                        </span>
                      ) : (
                        <span className={res.errorPercentage < 0.001 ? (isDark ? 'text-cyan-400' : 'text-cyan-700') : (isDark ? 'text-slate-300' : 'text-slate-600')}>
                          {res.errorPercentage.toFixed(6)}%
                        </span>
                      )}
                      {copiedRank === res.rank && (
                        <span className={`text-[9px] px-1 py-0.5 rounded font-bold ${
                          isDark ? 'bg-blue-500/20 text-blue-300' : 'bg-blue-100 text-blue-800'
                        }`}>
                          Copied!
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-400 text-xs italic">
              No matching differential combinations found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
