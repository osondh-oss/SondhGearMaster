import React from 'react';

interface MathFormulaProps {
  useMachineConstant: boolean;
  machineConstant?: number;
  type?: 'index' | 'differential';
}

export const MathFormula: React.FC<MathFormulaProps> = ({
  useMachineConstant,
  machineConstant = 24,
  type = 'index',
}) => {
  if (type === 'differential') {
    return (
      <div className="flex items-center justify-center font-mono text-sm md:text-base text-slate-100 py-1">
        <div className="flex flex-col items-center px-2">
          <span className="text-blue-400 border-b border-slate-600 px-2 pb-0.5 font-bold">
            K × sin(Helix °)
          </span>
          <span className="text-slate-300 pt-0.5 font-bold">Module (M) × Starts (S)</span>
        </div>
        <span className="text-slate-500 font-sans font-bold px-3">=</span>
        <div className="font-bold text-emerald-400 tracking-wider">
          <span className="text-blue-400">(A / B)</span> × <span className="text-cyan-400">(C / D)</span>
        </div>
      </div>
    );
  }

  // Index Formula: With or Without Machine Constant
  return (
    <div className="flex items-center justify-center font-mono text-sm md:text-base text-slate-100 py-1">
      {useMachineConstant ? (
        <div className="flex flex-col items-center px-2">
          <span className="text-blue-400 border-b border-slate-600 px-2 pb-0.5 font-bold">
            Machine Constant ({machineConstant})
          </span>
          <span className="text-slate-300 pt-0.5 font-bold">Required Teeth (N)</span>
        </div>
      ) : (
        <div className="px-2 font-bold text-blue-400">Required Teeth (N)</div>
      )}

      <span className="text-slate-500 font-sans font-bold px-3">=</span>

      <div className="font-bold text-emerald-400 tracking-wider">
        <span className="text-blue-400">(A / B)</span> × <span className="text-cyan-400">(C / D)</span>
      </div>
    </div>
  );
};
