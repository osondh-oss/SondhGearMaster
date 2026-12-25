import React, { useMemo, useState, useEffect } from 'react';
import { ChevronDown, Sigma } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { calculateGearCombinations } from '../engine/solver';
import { CalculationResultRow } from '../types';
import { MathFormula } from '../components/ui/MathFormula';
import { FormulaModal } from '../components/ui/FormulaModal';
import { ResultsTable } from '../components/ui/ResultsTable';

export const DiffCalculator: React.FC = () => {
  const { inventories, diffSelectedInventoryId, setDiffInventory, diffCalc, updateDiffCalc } = useAppStore();
  const { diffConstant, helixAngle, moduleVal, hobStarts } = diffCalc;

  const selectedInventory = useMemo(
    () => inventories.find((inv) => inv.id === diffSelectedInventoryId) ?? inventories[0],
    [inventories, diffSelectedInventoryId]
  );
  const gears = selectedInventory?.gears ?? [];

  const [results, setResults] = useState<CalculationResultRow[]>([]);
  const [showFormula, setShowFormula] = useState<boolean>(false);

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

  return (
    <div className="min-h-full md:h-full flex flex-col gap-2.5 sm:gap-3 md:overflow-hidden pb-4 md:pb-0">
      {/* Formula Modal / Bottom Sheet */}
      <FormulaModal
        open={showFormula}
        title="Differential Change Gear Formula"
        onClose={() => setShowFormula(false)}
        variables={[
          { symbol: 'K', description: 'Differential machine constant' },
          { symbol: 'β', description: 'Helix angle in degrees (°)' },
          { symbol: 'M', description: 'Normal module' },
          { symbol: 'S', description: 'Number of hob starts' },
        ]}
      >
        <MathFormula
          useMachineConstant={true}
          machineConstant={parseFloat(diffConstant) || 9.549296}
          type="differential"
        />
      </FormulaModal>

      {/* Controls Card */}
      <div className="ui-card px-3.5 py-3 shrink-0">
        <div className="flex flex-wrap items-end justify-between gap-2.5">
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-end gap-2.5 flex-1">
            <div className="flex flex-col gap-1 col-span-2 sm:col-span-1">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="diff-inventory-select" className="ui-label">
                  Inventory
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
              <div className="relative">
                <select
                  id="diff-inventory-select"
                  value={selectedInventory?.id ?? ''}
                  onChange={(e) => setDiffInventory(e.target.value)}
                  className="ui-select sm:w-48"
                >
                  {inventories.map((inv) => (
                    <option key={inv.id} value={inv.id}>
                      {inv.name} ({inv.gears.length})
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#6E6E73] dark:text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="diff-constant" className="ui-label">
                Constant (K)
              </label>
              <input
                id="diff-constant"
                name="diffConstant"
                type="number"
                step="any"
                value={diffConstant}
                onChange={(e) => updateDiffCalc({ diffConstant: e.target.value })}
                className="ui-input sm:w-28"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="diff-helix" className="ui-label">
                Helix Angle (°)
              </label>
              <input
                id="diff-helix"
                name="helixAngle"
                type="number"
                step="any"
                value={helixAngle}
                onChange={(e) => updateDiffCalc({ helixAngle: e.target.value })}
                className="ui-input sm:w-28"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="diff-module" className="ui-label">
                Module (M)
              </label>
              <input
                id="diff-module"
                name="moduleVal"
                type="number"
                step="any"
                value={moduleVal}
                onChange={(e) => updateDiffCalc({ moduleVal: e.target.value })}
                className="ui-input sm:w-28"
              />
            </div>

            <div className="flex flex-col gap-1">
              <span className="ui-label">
                Hob Starts (S)
              </span>
              <div className="inline-flex h-10 p-1 rounded-xl bg-[#E5E5EA]/70 dark:bg-[#27272A]">
                {['1', '2', '3'].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => updateDiffCalc({ hobStarts: s })}
                    className={`flex-1 sm:flex-none px-3.5 rounded-lg text-xs font-mono font-semibold transition-all ${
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
