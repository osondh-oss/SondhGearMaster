import React, { useState, useEffect } from 'react';
import { useAppStore } from '../stores/useAppStore';
import { calculateGearCombinations } from '../engine/solver';
import { CalculationResultRow } from '../types';
import { MathFormula } from '../components/ui/MathFormula';

export const IndexCalculator: React.FC = () => {
  const { gears, formulaConfig } = useAppStore();

  const [useMachineConstant, setUseMachineConstant] = useState<boolean>(false);
  const [requiredTeeth, setRequiredTeeth] = useState<string>('14');
  const [machineConstant, setMachineConstant] = useState<string>(
    formulaConfig.defaultMachineConstant.toString()
  );

  const [results, setResults] = useState<CalculationResultRow[]>([]);
  const [copiedRank, setCopiedRank] = useState<number | null>(null);

  // Auto solve on initial render and whenever any input changes
  useEffect(() => {
    const N = parseFloat(requiredTeeth);
    if (!N || N <= 0) {
      setResults([]);
      return;
    }

    let targetRatio = N;
    if (useMachineConstant) {
      const K = parseFloat(machineConstant) || 24;
      targetRatio = K / N;
    }

    const solved = calculateGearCombinations(targetRatio, gears, 100);
    setResults(solved);
  }, [useMachineConstant, requiredTeeth, machineConstant, gears]);

  const handleCopyRow = (r: CalculationResultRow) => {
    const text = r.gearC
      ? `A=${r.gearA}T, B=${r.gearB}T, C=${r.gearC}T, D=${r.gearD}T (Value: ${r.calculatedValue.toFixed(8)})`
      : `A=${r.gearA}T, B=${r.gearB}T (Value: ${r.calculatedValue.toFixed(8)})`;

    navigator.clipboard.writeText(text);
    setCopiedRank(r.rank);
    setTimeout(() => setCopiedRank(null), 1500);
  };

  return (
    <div className="h-full flex flex-col space-y-3 overflow-hidden select-none">
      {/* Top Center Scientific Formula Banner */}
      <div className="bg-gradient-to-b from-[#111827] to-[#0F172A] border border-white/10 rounded-2xl px-6 py-3 text-center shrink-0 shadow-glass">
        <MathFormula
          useMachineConstant={useMachineConstant}
          machineConstant={parseFloat(machineConstant) || 24}
          type="index"
        />
      </div>

      {/* Modern High-Density Control Strip (No Button Needed - Instant Auto-Solve) */}
      <div className="bg-[#111827] border border-white/10 rounded-xl px-5 py-3 shrink-0 shadow-glass">
        <div className="flex flex-wrap items-center justify-between gap-6 text-xs font-mono">
          <div className="flex items-center gap-6">
            {/* Required Teeth Input */}
            <div className="flex items-center gap-2.5">
              <label className="text-slate-300 font-semibold whitespace-nowrap">Required Teeth (N):</label>
              <input
                type="number"
                min="1"
                value={requiredTeeth}
                onChange={(e) => setRequiredTeeth(e.target.value)}
                className="w-24 bg-[#0B1020] border border-slate-700/80 focus:border-blue-500 rounded-lg px-3 py-1.5 text-sm font-mono text-white font-bold focus:outline-none shadow-inner"
                placeholder="14"
              />
            </div>

            {/* Optional Machine Constant Checkbox */}
            <label className="flex items-center gap-2 cursor-pointer text-slate-300 hover:text-white transition-colors">
              <input
                type="checkbox"
                checked={useMachineConstant}
                onChange={(e) => setUseMachineConstant(e.target.checked)}
                className="w-4 h-4 rounded bg-[#0B1020] border-slate-700 text-blue-600 focus:ring-0 cursor-pointer"
              />
              <span className="font-semibold">Use Machine Constant</span>
            </label>

            {/* Machine Constant Input */}
            {useMachineConstant && (
              <div className="flex items-center gap-2.5 animate-in fade-in duration-150">
                <label className="text-slate-300 font-semibold whitespace-nowrap">Machine Constant (K):</label>
                <input
                  type="number"
                  step="any"
                  value={machineConstant}
                  onChange={(e) => setMachineConstant(e.target.value)}
                  className="w-20 bg-[#0B1020] border border-slate-700/80 focus:border-blue-500 rounded-lg px-3 py-1.5 text-sm font-mono text-blue-400 font-bold focus:outline-none shadow-inner"
                  placeholder="24"
                />
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Real-time Auto Solver</span>
          </div>
        </div>
      </div>

      {/* Hero Results Table (80% Height) */}
      <div className="flex-1 bg-[#111827] border border-white/10 rounded-2xl overflow-hidden shadow-glass flex flex-col min-h-0">
        <div className="px-5 py-2.5 bg-slate-900/90 border-b border-white/10 flex items-center justify-between text-xs font-mono shrink-0">
          <span className="text-slate-200 font-bold tracking-wide">Gear Combination Results ({results.length})</span>
          <span className="text-slate-400">
            Target Ratio:{' '}
            <strong className="text-cyan-400 font-bold font-mono">
              {(useMachineConstant
                ? (parseFloat(machineConstant) || 24) / (parseFloat(requiredTeeth) || 1)
                : parseFloat(requiredTeeth) || 1
              ).toFixed(8)}
            </strong>
          </span>
        </div>

        {/* Scrollable Results Table with Sticky Header */}
        <div className="flex-1 overflow-y-auto">
          {results.length > 0 ? (
            <table className="w-full text-left text-xs font-mono border-collapse">
              <thead className="sticky top-0 bg-[#0B1020] text-slate-400 uppercase text-[10px] z-10 border-b border-white/10 font-bold tracking-wider">
                <tr>
                  <th className="py-2.5 px-5">Rank</th>
                  <th className="py-2.5 px-5">Gear A</th>
                  <th className="py-2.5 px-5">Gear B</th>
                  <th className="py-2.5 px-5">Gear C</th>
                  <th className="py-2.5 px-5">Gear D</th>
                  <th className="py-2.5 px-5">Calculated Value</th>
                  <th className="py-2.5 px-5 text-right">Error %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {results.map((res) => (
                  <tr
                    key={res.rank}
                    onClick={() => handleCopyRow(res)}
                    className="hover:bg-blue-600/15 cursor-pointer transition-colors group"
                    title="Click to copy combination"
                  >
                    <td className="py-2.5 px-5 text-slate-400 font-bold">#{res.rank}</td>
                    <td className="py-2.5 px-5 text-blue-400 font-bold text-sm">{res.gearA}T</td>
                    <td className="py-2.5 px-5 text-blue-400 font-bold text-sm">{res.gearB}T</td>
                    <td className="py-2.5 px-5 text-cyan-400 font-bold text-sm">{res.gearC ? `${res.gearC}T` : '-'}</td>
                    <td className="py-2.5 px-5 text-cyan-400 font-bold text-sm">{res.gearD ? `${res.gearD}T` : '-'}</td>
                    <td className="py-2.5 px-5 text-white font-bold">{res.calculatedValue.toFixed(8)}</td>
                    <td className="py-2.5 px-5 text-right font-bold flex items-center justify-end gap-2">
                      {res.errorPercentage < 0.000001 ? (
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                          EXACT 0.000000%
                        </span>
                      ) : (
                        <span className={res.errorPercentage < 0.001 ? 'text-cyan-400' : 'text-slate-300'}>
                          {res.errorPercentage.toFixed(6)}%
                        </span>
                      )}
                      {copiedRank === res.rank && (
                        <span className="text-[10px] bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded font-bold">
                          Copied!
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-500 text-xs italic">
              No matching gear combinations found for required teeth input.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
