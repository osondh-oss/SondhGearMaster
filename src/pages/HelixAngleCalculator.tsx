import React, { useState, useMemo } from 'react';
import { Calculator, Ruler, CircleDot, Compass, Sigma } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { FormulaModal } from '../components/ui/FormulaModal';

interface HelixResult {
  toothDepth: number;
  pcd: number;
  helixAngleDeg: number;
}

const computeHelix = (moduleStr: string, hobDiameterStr: string, startStr: string): HelixResult | null => {
  const M = parseFloat(moduleStr);
  const D = parseFloat(hobDiameterStr);
  const S = parseFloat(startStr);
  if (!Number.isFinite(M) || M <= 0 || !Number.isFinite(D) || D <= 0 || !Number.isFinite(S) || S <= 0) {
    return null;
  }
  const toothDepth = M * 2.25;
  const pcd = D - toothDepth;
  if (pcd <= 0) return null;
  const helixAngleDeg = (Math.atan((M * S) / pcd) * 180) / Math.PI;
  return { toothDepth, pcd, helixAngleDeg };
};

export const HelixAngleCalculator: React.FC = () => {
  const { helixCalc, updateHelixCalc } = useAppStore();
  const { moduleVal, hobDiameter, start } = helixCalc;
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<boolean>(true);
  const [showFormula, setShowFormula] = useState<boolean>(false);

  const result = useMemo(
    () => (submitted ? computeHelix(moduleVal, hobDiameter, start) : null),
    [submitted, moduleVal, hobDiameter, start]
  );

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const M = parseFloat(moduleVal);
    const D = parseFloat(hobDiameter);
    const S = parseFloat(start);

    if (!Number.isFinite(M) || M <= 0) {
      setError('Please enter a valid positive number for Module (M).');
      setSubmitted(false);
      return;
    }
    if (!Number.isFinite(D) || D <= 0) {
      setError('Please enter a valid positive number for Hob Diameter (mm).');
      setSubmitted(false);
      return;
    }
    if (!Number.isFinite(S) || S <= 0) {
      setError('Please enter a valid positive number for Start.');
      setSubmitted(false);
      return;
    }

    const toothDepth = M * 2.25;
    const pcd = D - toothDepth;

    if (pcd <= 0) {
      setError('Hob Diameter (mm) must be greater than Tooth Depth (M × 2.25).');
      setSubmitted(false);
      return;
    }

    setError(null);
    setSubmitted(true);
  };

  return (
    <div className="max-w-4xl mx-auto min-h-full md:h-full flex flex-col gap-2.5 sm:gap-3 md:overflow-y-auto pb-4 md:pb-0">
      {/* Formula Modal / Bottom Sheet */}
      <FormulaModal
        open={showFormula}
        title="Helix Angle Formula"
        onClose={() => setShowFormula(false)}
        variables={[
          { symbol: 'M', description: 'Module of the cutter' },
          { symbol: 'Td', description: 'Tooth depth (M × 2.25)' },
          { symbol: 'PCD', description: 'Pitch circle diameter (Hob Diameter − Td)' },
          { symbol: 'Start', description: 'Number of hob starts' },
          { symbol: 'θ', description: 'Helix angle in degrees (°)' },
        ]}
      >
        <div className="space-y-1.5 text-xs sm:text-sm font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
          <div>Td = M × 2.25</div>
          <div>PCD = Hob Diameter − Td</div>
          <div>
            θ = tan<sup>−1</sup>((M × Start) / PCD)
          </div>
        </div>
      </FormulaModal>

      {/* Input Controls Card */}
      <form
        onSubmit={handleCalculate}
        className="ui-card px-3.5 py-3 shrink-0"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="helix-module" className="ui-label">
                Module (M)
              </label>
              <button
                type="button"
                onClick={() => setShowFormula(true)}
                aria-label="View formula"
                title="View formula"
                className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#0071E3]/10 dark:bg-[#2997FF]/15 text-[#0071E3] dark:text-[#2997FF] border border-[#0071E3]/20 dark:border-[#2997FF]/25 hover:bg-[#0071E3]/15 dark:hover:bg-[#2997FF]/25 active:scale-95 transition-all"
              >
                <Sigma className="w-3.5 h-3.5" />
              </button>
            </div>
            <input
              id="helix-module"
              name="module"
              type="number"
              step="any"
              min="0"
              value={moduleVal}
              onChange={(e) => updateHelixCalc({ moduleVal: e.target.value })}
              placeholder="e.g. 3"
              className="ui-input"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="helix-hob-diameter" className="ui-label">
              Hob Diameter (mm)
            </label>
            <input
              id="helix-hob-diameter"
              name="hobDiameter"
              type="number"
              step="any"
              min="0"
              value={hobDiameter}
              onChange={(e) => updateHelixCalc({ hobDiameter: e.target.value })}
              placeholder="e.g. 80"
              className="ui-input"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="helix-start" className="ui-label">
              Start
            </label>
            <input
              id="helix-start"
              name="start"
              type="number"
              step="any"
              min="0"
              value={start}
              onChange={(e) => updateHelixCalc({ start: e.target.value })}
              placeholder="e.g. 1"
              className="ui-input"
            />
          </div>
        </div>

        {error && (
          <div className="mt-3 rounded-lg bg-[#FF3B30]/10 border border-[#FF3B30]/20 px-3 py-2 text-xs font-medium text-[#D70015] dark:text-[#FF453A]">
            {error}
          </div>
        )}

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            className="btn-glass px-6 py-2.5 text-sm"
          >
            <Calculator className="w-4 h-4 relative z-10" />
            <span className="relative z-10">Calculate</span>
          </button>
        </div>
      </form>

      {/* Output KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 shrink-0">
        <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] px-4 py-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
            <Compass className="w-3.5 h-3.5 text-[#0071E3] dark:text-[#2997FF]" />
            Helix Angle (°)
          </div>
          <div className="mt-1.5 text-xl font-mono font-semibold text-[#0071E3] dark:text-[#2997FF] tabular-nums tracking-tight">
            {result ? `${result.helixAngleDeg.toFixed(4)}°` : '—'}
          </div>
        </div>

        <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] px-4 py-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
            <Ruler className="w-3.5 h-3.5 text-[#6E6E73] dark:text-[#A1A1AA]" />
            Tooth Depth (Td)
          </div>
          <div className="mt-1.5 text-xl font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums tracking-tight">
            {result ? result.toothDepth.toFixed(4) : '—'}
          </div>
        </div>

        <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] px-4 py-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
            <CircleDot className="w-3.5 h-3.5 text-[#34C759] dark:text-[#30D158]" />
            PCD
          </div>
          <div className="mt-1.5 text-xl font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums tracking-tight">
            {result ? result.pcd.toFixed(4) : '—'}
          </div>
        </div>
      </div>
    </div>
  );
};
