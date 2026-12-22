import React, { useMemo, useState, useEffect } from 'react';
import { Target, CheckCircle2, Activity, Boxes } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { calculateGearCombinations } from '../engine/solver';
import { CalculationResultRow } from '../types';
import { MathFormula } from '../components/ui/MathFormula';
import { ResultsTable } from '../components/ui/ResultsTable';

export const DiffCalculator: React.FC = () => {
  const { gears, formulaConfig } = useAppStore();

  const [diffConstant, setDiffConstant] = useState<string>(
    formulaConfig.defaultDiffConstant.toString()
  );
  const [helixAngle, setHelixAngle] = useState<string>('15.5');
  const [moduleVal, setModuleVal] = useState<string>('3.0');
  const [hobStarts, setHobStarts] = useState<string>('1');

  const [results, setResults] = useState<CalculationResultRow[]>([]);

  const targetRatio = useMemo(() => {
    const K = parseFloat(diffConstant);
    const angleDeg = parseFloat(helixAngle);
    const M = parseFloat(moduleVal);
    const S = parseFloat(hobStarts);
    if (!Number.isFinite(K) || !Number.isFinite(angleDeg) || !Number.isFinite(M) || !Number.isFinite(S) || M <= 0 || S <= 0) {
      return NaN;
    }
    const radHelix = (angleDeg * Math.PI) / 180;
    return (K * Math.sin(radHelix)) / (M * S);
  }, [diffConstant, helixAngle, moduleVal, hobStarts]);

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
          Differential Change Gear Formula
        </div>
        <MathFormula
          useMachineConstant={true}
          machineConstant={parseFloat(diffConstant) || 9.549296}
          type="differential"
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
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-end gap-3 flex-1">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="diff-constant"
                className="text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]"
              >
                Constant (K)
              </label>
              <input
                id="diff-constant"
                name="diffConstant"
                type="number"
                step="any"
                value={diffConstant}
                onChange={(e) => setDiffConstant(e.target.value)}
                className="w-full sm:w-28 rounded-lg border border-black/[0.12] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#18181B] px-2.5 py-1.5 text-sm font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30 focus:border-[#0071E3] transition-all"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="diff-helix"
                className="text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]"
              >
                Helix Angle (°)
              </label>
              <input
                id="diff-helix"
                name="helixAngle"
                type="number"
                step="any"
                value={helixAngle}
                onChange={(e) => setHelixAngle(e.target.value)}
                className="w-full sm:w-24 rounded-lg border border-black/[0.12] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#18181B] px-2.5 py-1.5 text-sm font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30 focus:border-[#0071E3] transition-all"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="diff-module"
                className="text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]"
              >
                Module (M)
              </label>
              <input
                id="diff-module"
                name="moduleVal"
                type="number"
                step="any"
                value={moduleVal}
                onChange={(e) => setModuleVal(e.target.value)}
                className="w-full sm:w-24 rounded-lg border border-black/[0.12] dark:border-white/[0.12] bg-[#F5F5F7] dark:bg-[#18181B] px-2.5 py-1.5 text-sm font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/30 focus:border-[#0071E3] transition-all"
              />
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
                Hob Starts (S)
              </span>
              <div className="inline-flex p-0.5 rounded-lg bg-[#E5E5EA]/70 dark:bg-[#27272A]">
                {['1', '2', '3'].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setHobStarts(s)}
                    className={`px-3.5 py-1.5 rounded-md text-xs font-mono font-semibold transition-all ${
                      hobStarts === s
                        ? 'bg-white dark:bg-[#111113] text-[#1D1D1F] dark:text-[#F5F5F7] shadow-sm'
                        : 'text-[#6E6E73] dark:text-[#A1A1AA] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA] pb-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#34C759] dark:bg-[#30D158]" />
            Real-time Differential Solver
          </div>
        </div>
      </div>

      {/* Results Table */}
      <ResultsTable
        title="Differential Combinations"
        results={results}
        targetValue={targetRatio}
        emptyMessage="No matching differential combinations found."
      />
    </div>
  );
};
