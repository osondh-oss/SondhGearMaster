import React from 'react';
import { useAppStore } from '../../stores/useAppStore';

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
  const { theme } = useAppStore();
  const isDark = theme === 'dark';

  if (type === 'differential') {
    return (
      <div className={`flex items-center justify-center font-mono text-xs sm:text-base py-1 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
        <div className="flex flex-col items-center px-2">
          <span className={`border-b font-bold px-2 pb-0.5 ${isDark ? 'text-blue-400 border-slate-600' : 'text-blue-600 border-slate-300'}`}>
            K × sin(Helix °)
          </span>
          <span className={`pt-0.5 font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Module (M) × Starts (S)</span>
        </div>
        <span className={`font-sans font-bold px-2 sm:px-3 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>=</span>
        <div className="font-bold tracking-wider">
          <span className={isDark ? 'text-blue-400' : 'text-blue-600'}>(A / B)</span> ×{' '}
          <span className={isDark ? 'text-cyan-400' : 'text-cyan-600'}>(C / D)</span>
        </div>
      </div>
    );
  }

  // Index Formula
  return (
    <div className={`flex items-center justify-center font-mono text-xs sm:text-base py-1 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
      {useMachineConstant ? (
        <div className="flex flex-col items-center px-2">
          <span className={`border-b font-bold px-2 pb-0.5 ${isDark ? 'text-blue-400 border-slate-600' : 'text-blue-600 border-slate-300'}`}>
            Machine Constant ({machineConstant})
          </span>
          <span className={`pt-0.5 font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Required Teeth (N)</span>
        </div>
      ) : (
        <div className={`px-2 font-bold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>Required Teeth (N)</div>
      )}

      <span className={`font-sans font-bold px-2 sm:px-3 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>=</span>

      <div className="font-bold tracking-wider">
        <span className={isDark ? 'text-blue-400' : 'text-blue-600'}>(A / B)</span> ×{' '}
        <span className={isDark ? 'text-cyan-400' : 'text-cyan-600'}>(C / D)</span>
      </div>
    </div>
  );
};
