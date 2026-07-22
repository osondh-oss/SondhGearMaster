import React, { useState } from 'react';
import { useAppStore } from '../stores/useAppStore';

export const FormulaPage: React.FC = () => {
  const { formulaConfig, updateFormulaConfig } = useAppStore();

  const [indexFormula, setIndexFormula] = useState(formulaConfig.indexFormula);
  const [diffFormula, setDiffFormula] = useState(formulaConfig.diffFormula);
  const [defaultK, setDefaultK] = useState(formulaConfig.defaultMachineConstant.toString());
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    updateFormulaConfig({
      indexFormula,
      diffFormula,
      defaultMachineConstant: parseFloat(defaultK) || 24,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4 pt-4 font-mono text-xs select-none">
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-white border-b border-slate-800 pb-2">
          Formula Settings
        </h2>

        {/* Index Formula */}
        <div className="space-y-1">
          <label className="text-slate-300 font-semibold block">Default Index Formula String:</label>
          <input
            type="text"
            value={indexFormula}
            onChange={(e) => setIndexFormula(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Differential Formula */}
        <div className="space-y-1">
          <label className="text-slate-300 font-semibold block">Differential Formula String:</label>
          <input
            type="text"
            value={diffFormula}
            onChange={(e) => setDiffFormula(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Default Machine Constant */}
        <div className="space-y-1">
          <label className="text-slate-300 font-semibold block">Default Machine Constant (K):</label>
          <input
            type="number"
            value={defaultK}
            onChange={(e) => setDefaultK(e.target.value)}
            className="w-32 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-blue-400 font-mono font-bold focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Save Button */}
        <div className="pt-2">
          <button
            onClick={handleSave}
            className="px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold transition-colors"
          >
            {saved ? 'Saved ✓' : 'Save Formula Settings'}
          </button>
        </div>
      </div>
    </div>
  );
};
