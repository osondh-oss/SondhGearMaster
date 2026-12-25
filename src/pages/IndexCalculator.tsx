import React, { useMemo, useState, useEffect } from 'react';
import { ChevronDown, Sigma } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { calculateGearCombinations } from '../engine/solver';
import { CalculationResultRow } from '../types';
import { MathFormula } from '../components/ui/MathFormula';
import { FormulaModal } from '../components/ui/FormulaModal';
import { ResultsTable } from '../components/ui/ResultsTable';

export const IndexCalculator: React.FC = () => {
  const { inventories, indexCalc, updateIndexCalc } = useAppStore();
  const { requiredTeeth, machineConstant, selectedInventoryId } = indexCalc;

  const selectedInventory = useMemo(
    () => inventories.find((inv) => inv.id === selectedInventoryId) ?? inventories[0],
    [inventories, selectedInventoryId]
  );
  const gears = selectedInventory?.gears ?? [];

  const [results, setResults] = useState<CalculationResultRow[]>([]);
  const [showFormula, setShowFormula] = useState<boolean>(false);

  const targetRatio = useMemo(() => {
    const N = parseFloat(requiredTeeth);
    if (!Number.isFinite(N) || N <= 0) return NaN;
    const K = parseFloat(machineConstant) || 24;
    return K / N;
  }, [requiredTeeth, machineConstant]);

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
        title="Index Change Gear Formula"
        onClose={() => setShowFormula(false)}
        variables={[
          { symbol: 'K', description: 'Machine index constant' },
          { symbol: 'N', description: 'Required number of teeth' },
          { symbol: 'A, B, C, D', description: 'Change gear tooth counts' },
        ]}
      >
        <MathFormula
          useMachineConstant={true}
          machineConstant={parseFloat(machineConstant) || 24}
          type="index"
        />
      </FormulaModal>

      {/* Controls Card */}
      <div className="ui-card px-3.5 py-3 shrink-0">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2.5">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:flex md:flex-wrap items-end gap-2.5 flex-1">
            <div className="flex flex-col gap-1 col-span-2 sm:col-span-1">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="index-inventory-select" className="ui-label">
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
                  id="index-inventory-select"
                  value={selectedInventory?.id ?? ''}
                  onChange={(e) => updateIndexCalc({ selectedInventoryId: e.target.value })}
                  className="ui-select md:w-48"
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
              <label htmlFor="index-required-teeth" className="ui-label">
                Required Teeth (N)
              </label>
              <input
                id="index-required-teeth"
                name="requiredTeeth"
                type="number"
                min="1"
                value={requiredTeeth}
                onChange={(e) => updateIndexCalc({ requiredTeeth: e.target.value })}
                className="ui-input md:w-32"
                placeholder="14"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="index-machine-constant" className="ui-label">
                Constant (K)
              </label>
              <input
                id="index-machine-constant"
                name="machineConstant"
                type="number"
                step="any"
                value={machineConstant}
                onChange={(e) => updateIndexCalc({ machineConstant: e.target.value })}
                className="ui-input md:w-32 text-[#0071E3] dark:text-[#2997FF]"
                placeholder="24"
              />
            </div>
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
