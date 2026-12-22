import React, { useMemo, useState, useEffect } from 'react';
import { Target, CheckCircle2, Activity, Boxes } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { calculateGearCombinations } from '../engine/solver';
import { CalculationResultRow } from '../types';
import { MathFormula } from '../components/ui/MathFormula';
import { ResultsTable } from '../components/ui/ResultsTable';

export const IndexCalculator: React.FC = () => {
  const { gears, formulaConfig } = useAppStore();

  const [useMachineConstant, setUseMachineConstant] = useState<boolean>(false);
  const [requiredTeeth, setRequiredTeeth] = useState<string>('14');
  const [machineConstant, setMachineConstant] = useState<string>(
    formulaConfig.defaultMachineConstant.toString()
  );

  const [results, setResults] = useState<CalculationResultRow[]>([]);

  const targetRatio = useMemo(() => {
    const N = parseFloat(requiredTeeth);
    if (!Number.isFinite(N) || N <= 0) return NaN;
    if (useMachineConstant) {
      const K = parseFloat(machineConstant) || 24;
      return K / N;
    }
    return N;
  }, [useMachineConstant, requiredTeeth, machineConstant]);

  useEffect(() => {
    if (!Number.isFinite(targetRatio) || targetRatio <= 0) {
      setResults([]);
      return;
    }
    const timer = window.setTimeout(() => {
      setResults(calculateGearCombinations(targetRatio, gears, 100));
    }, 150);
    return () => window.clearTimeout(timer);
  }, [targetRatio, gears]);

  const exactCount = useMemo(
    () => results.filter((r) => r.errorPercentage < 0.000001).length,
    [results]
  );
  const bestError = results.length > 0 ? results[0].errorPercentage : null;

  return (
    <div className="min-h-full md:h-full flex flex-col gap-2.5 sm:gap-3 md:overflow-hidden pb-4 md:pb-0">
      {/* Formula Card (Solid, No Gradient) */}
      <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] px-4 py-3 sm:px-6 sm:py-3.5 text-center shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-widest bg-black/[0.04] dark:bg-white/[0.06] text-[#6E6E73] dark:text-[#A1A1AA] mb-1.5">
          Index Change Gear Formula
        </div>
        <MathFormula
          useMachineConstant={useMachineConstant}
          machineConstant={parseFloat(machineConstant) || 24}
          type="index"
        />
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 shrink-0">
        <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] px-4 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
            <Target className="w-3.5 h-3.5 text-[#0071E3] dark:text-[#2997FF]" />
            Target Ratio
          </div>
          <div className="mt-1 text-lg sm:text-xl font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums tracking-tight truncate">
            {Number.isFinite(targetRatio) ? targetRatio.toFixed(6) : '—'}
          </div>
        </div>

        <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] px-4 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#34C759] dark:text-[#30D158]" />
            Exact Matches
          </div>
          <div className="mt-1 text-lg sm:text-xl font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums tracking-tight">
            {exactCount}
          </div>
        </div>

        <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] px-4 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
            <Activity className="w-3.5 h-3.5 text-[#6E6E73] dark:text-[#A1A1AA]" />
            Best Error
          </div>
          <div className="mt-1 text-lg sm:text-xl font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums tracking-tight">
            {bestError === null ? '—' : bestError < 0.000001 ? '0.0000%' : `${bestError.toFixed(5)}%`}
          </div>
        </div>

        <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] px-4 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
            <Boxes className="w-3.5 h-3.5 text-[#6E6E73] dark:text-[#A1A1AA]" />
            Gear Stock
          </div>
          <div className="mt-1 text-lg sm:text-xl font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums tracking-tight">
            {gears.length} <span className="text-xs font-sans font-normal text-[#6E6E73] dark:text-[#71717A]">sizes</span>
          </div>
        </div>
      </div>

      {/* Controls Card */}
      <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] px-4 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)] shrink-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2.5">
              <label
                htmlFor="index-required-teeth"
                className="text-xs font-medium text-[#1D1D1F] dark:text-[#E4E4E7] whitespace-nowrap"
              >
                Required Teeth (N)
              </label>
              <input
                id="index-required-teeth"
                name="requiredTeeth"
                type="number"
                min="1"
                value={requiredTeeth}
                onChange={(e) => setRequiredTeeth(e.target.value)}
                className="w-24 rounded-lg border border-black/[0.12] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#18181B] px-3 py-1.5 text-sm font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30 focus:border-[#0071E3] transition-all"
                placeholder="14"
              />
            </div>

            {/* Apple-style Toggle Switch */}
            <button
              type="button"
              role="switch"
              aria-checked={useMachineConstant}
              onClick={() => setUseMachineConstant((v) => !v)}
              className="inline-flex items-center gap-2.5 text-xs font-medium text-[#1D1D1F] dark:text-[#E4E4E7] transition-colors"
            >
              <span
                className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors duration-200 ${
                  useMachineConstant ? 'bg-[#0071E3] dark:bg-[#2997FF]' : 'bg-[#D1D1D6] dark:bg-[#3F3F46]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform duration-200 mt-0.5 ${
                    useMachineConstant ? 'translate-x-4 ml-0.5' : 'translate-x-0.5'
                  }`}
                />
              </span>
              <span>Use Machine Constant (K)</span>
            </button>

            {useMachineConstant && (
              <div className="flex items-center gap-2">
                <label
                  htmlFor="index-machine-constant"
                  className="text-xs font-medium text-[#1D1D1F] dark:text-[#E4E4E7] whitespace-nowrap"
                >
                  Constant (K)
                </label>
                <input
                  id="index-machine-constant"
                  name="machineConstant"
                  type="number"
                  step="any"
                  value={machineConstant}
                  onChange={(e) => setMachineConstant(e.target.value)}
                  className="w-24 rounded-lg border border-black/[0.12] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#18181B] px-3 py-1.5 text-sm font-mono font-semibold text-[#0071E3] dark:text-[#2997FF] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30 focus:border-[#0071E3] transition-all"
                  placeholder="24"
                />
              </div>
            )}
          </div>

          <div className="hidden md:flex items-center gap-2 text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#34C759] dark:bg-[#30D158]" />
            Real-time Auto Solver
          </div>
        </div>
      </div>

      {/* Results Table */}
      <ResultsTable
        title="Gear Combinations"
        results={results}
        targetValue={targetRatio}
        emptyMessage="No matching gear combinations found."
      />
    </div>
  );
};
