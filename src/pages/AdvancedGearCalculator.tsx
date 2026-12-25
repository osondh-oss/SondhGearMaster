import React, { useState } from 'react';
import {
  Calculator,
  RotateCcw,
  Sigma,
  AlertTriangle,
  CircleDot,
  Ruler,
  Compass,
  Hash,
} from 'lucide-react';
import { FormulaModal } from '../components/ui/FormulaModal';

type CalcMode = 'diameters' | 'module' | 'teeth' | 'helixAngle';
type KnownDiameter = 'D' | 'd' | 'f';

interface DMSValue {
  degrees: number;
  minutes: number;
  seconds: number;
  decimalDegrees: number;
}

type CalcResult =
  | {
      mode: 'diameters';
      D: number;
      d: number;
      f: number;
    }
  | {
      mode: 'module';
      M: number;
      knownDiameter: KnownDiameter;
    }
  | {
      mode: 'teeth';
      Z: number;
      isFractional: boolean;
      knownDiameter: KnownDiameter;
    }
  | {
      mode: 'helixAngle';
      pitchDiameter: number;
      beta: DMSValue;
      knownDiameter: KnownDiameter;
    };

const MODE_OPTIONS: { id: CalcMode; label: string; shortLabel: string }[] = [
  { id: 'diameters', label: 'Find D, d & f', shortLabel: 'D, d & f' },
  { id: 'module', label: 'Find M (Module)', shortLabel: 'Module (M)' },
  { id: 'teeth', label: 'Find Z (Teeth)', shortLabel: 'Teeth (Z)' },
  { id: 'helixAngle', label: 'Find β (Helix Angle)', shortLabel: 'Helix Angle (β)' },
];

const DIAMETER_OPTIONS: { id: KnownDiameter; label: string; desc: string }[] = [
  { id: 'D', label: 'D (Tip / Outer)', desc: 'Outside diameter' },
  { id: 'd', label: 'd (Pitch)', desc: 'Pitch circle diameter' },
  { id: 'f', label: 'f (Root)', desc: 'Root diameter' },
];

const toRadians = (deg: number): number => (deg * Math.PI) / 180;

const parseAngleToDegrees = (
  degStr: string,
  minStr: string,
  secStr: string
): { value: number } | { error: string } => {
  if (degStr.trim() === '' && minStr.trim() === '' && secStr.trim() === '') {
    return { error: 'Please enter a valid Helix Angle (β) in Degrees, Minutes, and Seconds.' };
  }

  const deg = degStr.trim() === '' ? 0 : parseFloat(degStr);
  const min = minStr.trim() === '' ? 0 : parseFloat(minStr);
  const sec = secStr.trim() === '' ? 0 : parseFloat(secStr);

  if (!Number.isFinite(deg) || deg < 0) {
    return { error: 'Degrees must be a valid number ≥ 0.' };
  }
  if (!Number.isFinite(min) || min < 0 || min >= 60) {
    return { error: 'Minutes must be between 0 and 59.' };
  }
  if (!Number.isFinite(sec) || sec < 0 || sec >= 60) {
    return { error: 'Seconds must be between 0 and 59.999.' };
  }

  const totalDeg = deg + min / 60 + sec / 3600;
  if (totalDeg >= 90) {
    return { error: 'Helix Angle (β) must be strictly less than 90°.' };
  }

  return { value: totalDeg };
};

const decimalDegreesToDMS = (decimalDegrees: number): DMSValue => {
  let degrees = Math.floor(decimalDegrees);
  const minutesFloat = (decimalDegrees - degrees) * 60;
  let minutes = Math.floor(minutesFloat);
  let seconds = (minutesFloat - minutes) * 60;

  if (Number(seconds.toFixed(3)) >= 60) {
    seconds = 0;
    minutes += 1;
    if (minutes >= 60) {
      minutes = 0;
      degrees += 1;
    }
  }

  return { degrees, minutes, seconds, decimalDegrees };
};

const formatThreeDecimals = (val: number): string => val.toFixed(3);

export const AdvancedGearCalculator: React.FC = () => {
  const [mode, setMode] = useState<CalcMode>('diameters');
  const [knownDiameter, setKnownDiameter] = useState<KnownDiameter>('D');

  const [moduleVal, setModuleVal] = useState('');
  const [teethVal, setTeethVal] = useState('');
  const [diameterVal, setDiameterVal] = useState('');
  const [degreesVal, setDegreesVal] = useState('');
  const [minutesVal, setMinutesVal] = useState('');
  const [secondsVal, setSecondsVal] = useState('');

  const [result, setResult] = useState<CalcResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showFormula, setShowFormula] = useState(false);

  const clearFeedback = () => {
    setResult(null);
    setError(null);
  };

  const handleModeChange = (nextMode: CalcMode) => {
    setMode(nextMode);
    clearFeedback();
  };

  const handleKnownDiameterChange = (next: KnownDiameter) => {
    setKnownDiameter(next);
    clearFeedback();
  };

  const handleReset = () => {
    setModuleVal('');
    setTeethVal('');
    setDiameterVal('');
    setDegreesVal('');
    setMinutesVal('');
    setSecondsVal('');
    clearFeedback();
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'diameters') {
      const M = parseFloat(moduleVal);
      const Z = parseFloat(teethVal);
      if (!Number.isFinite(M) || M <= 0) {
        setResult(null);
        setError('Please enter a valid positive number for Module (M).');
        return;
      }
      if (!Number.isFinite(Z) || Z <= 0) {
        setResult(null);
        setError('Please enter a valid positive number for Number of Teeth (Z).');
        return;
      }

      const angleParsed = parseAngleToDegrees(degreesVal, minutesVal, secondsVal);
      if ('error' in angleParsed) {
        setResult(null);
        setError(angleParsed.error);
        return;
      }

      const cosBeta = Math.cos(toRadians(angleParsed.value));
      if (cosBeta <= 0) {
        setResult(null);
        setError('Invalid helix angle: cos(β) must be greater than 0.');
        return;
      }

      const d = (Z * M) / cosBeta;
      const D = d + 2 * M;
      const f = d - 2.5 * M;

      setResult({ mode: 'diameters', D, d, f });
      return;
    }

    if (mode === 'module') {
      const Z = parseFloat(teethVal);
      const diam = parseFloat(diameterVal);

      if (!Number.isFinite(Z) || Z <= 0) {
        setResult(null);
        setError('Please enter a valid positive number for Number of Teeth (Z).');
        return;
      }
      if (!Number.isFinite(diam) || diam <= 0) {
        setResult(null);
        setError(`Please enter a valid positive number for ${knownDiameter} (mm).`);
        return;
      }

      const angleParsed = parseAngleToDegrees(degreesVal, minutesVal, secondsVal);
      if ('error' in angleParsed) {
        setResult(null);
        setError(angleParsed.error);
        return;
      }

      const cosBeta = Math.cos(toRadians(angleParsed.value));
      let M: number;

      if (knownDiameter === 'D') {
        M = diam / (Z / cosBeta + 2);
      } else if (knownDiameter === 'd') {
        M = (diam * cosBeta) / Z;
      } else {
        const denom = Z / cosBeta - 2.5;
        if (denom <= 0) {
          setResult(null);
          setError('Invalid inputs: (Z / cos β) − 2.5 must be greater than 0 when f is known.');
          return;
        }
        M = diam / denom;
      }

      if (!Number.isFinite(M) || M <= 0) {
        setResult(null);
        setError('Calculated Module (M) must be a positive finite value.');
        return;
      }

      setResult({ mode: 'module', M, knownDiameter });
      return;
    }

    if (mode === 'teeth') {
      const M = parseFloat(moduleVal);
      const diam = parseFloat(diameterVal);

      if (!Number.isFinite(M) || M <= 0) {
        setResult(null);
        setError('Please enter a valid positive number for Module (M).');
        return;
      }
      if (!Number.isFinite(diam) || diam <= 0) {
        setResult(null);
        setError(`Please enter a valid positive number for ${knownDiameter} (mm).`);
        return;
      }

      const angleParsed = parseAngleToDegrees(degreesVal, minutesVal, secondsVal);
      if ('error' in angleParsed) {
        setResult(null);
        setError(angleParsed.error);
        return;
      }

      const cosBeta = Math.cos(toRadians(angleParsed.value));
      let Z: number;

      if (knownDiameter === 'D') {
        Z = ((diam - 2 * M) * cosBeta) / M;
      } else if (knownDiameter === 'd') {
        Z = (diam * cosBeta) / M;
      } else {
        Z = ((diam + 2.5 * M) * cosBeta) / M;
      }

      if (!Number.isFinite(Z) || Z <= 0) {
        setResult(null);
        setError('Calculated Number of Teeth (Z) must be greater than 0. Check your diameter and module values.');
        return;
      }

      const isFractional = Math.abs(Z - Math.round(Z)) > 1e-6;
      setResult({ mode: 'teeth', Z, isFractional, knownDiameter });
      return;
    }

    // mode === 'helixAngle'
    const M = parseFloat(moduleVal);
    const Z = parseFloat(teethVal);
    const diam = parseFloat(diameterVal);

    if (!Number.isFinite(M) || M <= 0) {
      setResult(null);
      setError('Please enter a valid positive number for Module (M).');
      return;
    }
    if (!Number.isFinite(Z) || Z <= 0) {
      setResult(null);
      setError('Please enter a valid positive number for Number of Teeth (Z).');
      return;
    }
    if (!Number.isFinite(diam) || diam <= 0) {
      setResult(null);
      setError(`Please enter a valid positive number for ${knownDiameter} (mm).`);
      return;
    }

    let d: number;
    if (knownDiameter === 'D') {
      d = diam - 2 * M;
    } else if (knownDiameter === 'd') {
      d = diam;
    } else {
      d = diam + 2.5 * M;
    }

    if (d <= 0) {
      setResult(null);
      setError('Derived pitch diameter (d) must be greater than 0.');
      return;
    }

    const ratio = (Z * M) / d;
    if (ratio < -1 || ratio > 1) {
      setResult(null);
      setError(
        `Invalid geometry: (Z × M) / d = ${ratio.toFixed(4)} is outside the valid range [−1, 1] for acos.`
      );
      return;
    }

    const betaDeg = (Math.acos(ratio) * 180) / Math.PI;
    setResult({
      mode: 'helixAngle',
      pitchDiameter: d,
      beta: decimalDegreesToDMS(betaDeg),
      knownDiameter,
    });
  };

  return (
    <div className="max-w-4xl mx-auto min-h-full md:h-full flex flex-col gap-2.5 sm:gap-3 md:overflow-y-auto pb-4 md:pb-0">
      {/* Formula Reference Modal */}
      <FormulaModal
        open={showFormula}
        title="Advanced Gear Calculator Formulas"
        onClose={() => setShowFormula(false)}
        variables={[
          { symbol: 'M', description: 'Normal module (mm)' },
          { symbol: 'Z', description: 'Number of teeth' },
          { symbol: 'β', description: 'Helix angle (not pressure angle)' },
          { symbol: 'D', description: 'Outer / tip diameter (d + 2M)' },
          { symbol: 'd', description: 'Pitch diameter ((Z × M) / cos β)' },
          { symbol: 'f', description: 'Root diameter (d − 2.5M)' },
        ]}
      >
        <div className="space-y-2 text-xs font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
          <div className="text-[11px] uppercase tracking-wider text-[#6E6E73] dark:text-[#A1A1AA]">
            Assumptions: Standard external helical gear, addendum = 1M, dedendum = 1.25M, zero profile shift
          </div>
          <div>d = (Z × M / cos β)</div>
          <div>D = (Z × M / cos β) + 2M</div>
          <div>f = (Z × M / cos β) − 2.5M</div>
          <div className="pt-1 border-t border-black/[0.06] dark:border-white/[0.08]">
            β (decimal deg) = Degrees + (Minutes / 60) + (Seconds / 3600)
          </div>
        </div>
      </FormulaModal>

      {/* Mode Selector Card */}
      <div className="ui-card px-3.5 py-3 shrink-0">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div>
            <h2 className="text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              Advanced Gear Calculator
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowFormula(true)}
            aria-label="View formula"
            title="View formulas"
            className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#0071E3]/10 dark:bg-[#2997FF]/15 text-[#0071E3] dark:text-[#2997FF] border border-[#0071E3]/20 dark:border-[#2997FF]/25 hover:bg-[#0071E3]/15 dark:hover:bg-[#2997FF]/25 active:scale-95 transition-all shrink-0"
          >
            <Sigma className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="tablist" aria-label="Calculation mode">
          {MODE_OPTIONS.map((opt) => {
            const isActive = mode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleModeChange(opt.id)}
                className={`px-3 py-2 rounded-xl text-xs font-medium transition-all border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                  isActive
                    ? 'bg-[#0071E3] dark:bg-[#2997FF] text-white border-transparent shadow-sm font-semibold'
                    : 'bg-[#F5F5F7] dark:bg-[#1C1C1F] text-[#1D1D1F] dark:text-[#E4E4E7] border-black/[0.06] dark:border-white/[0.08] hover:bg-black/[0.06] dark:hover:bg-white/[0.08]'
                }`}
              >
                <span className="hidden sm:inline">{opt.label}</span>
                <span className="sm:hidden">{opt.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Input Form */}
      <form onSubmit={handleCalculate} className="ui-card px-3.5 py-3 shrink-0 space-y-3">
        {/* Known Diameter Selector for M, Z, and β modes */}
        {mode !== 'diameters' && (
          <div className="flex flex-col gap-1.5">
            <span className="ui-label">Known Diameter</span>
            <div className="grid grid-cols-3 gap-2">
              {DIAMETER_OPTIONS.map((opt) => {
                const isActive = knownDiameter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleKnownDiameterChange(opt.id)}
                    className={`px-2.5 py-2 rounded-xl text-left transition-all border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                      isActive
                        ? 'bg-[#0071E3]/10 dark:bg-[#2997FF]/15 text-[#0071E3] dark:text-[#2997FF] border-[#0071E3]/40 dark:border-[#2997FF]/40'
                        : 'bg-[#F5F5F7] dark:bg-[#1C1C1F] text-[#6E6E73] dark:text-[#A1A1AA] border-black/[0.06] dark:border-white/[0.08] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]'
                    }`}
                  >
                    <div className="text-xs font-semibold">{opt.label}</div>
                    <div className="text-[10px] opacity-80 hidden sm:block">{opt.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Primary Numeric Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {mode !== 'module' && (
            <div className="flex flex-col gap-1">
              <label htmlFor="adv-module" className="ui-label">
                Normal Module (M)
              </label>
              <input
                id="adv-module"
                type="number"
                step="any"
                min="0"
                value={moduleVal}
                onChange={(e) => {
                  setModuleVal(e.target.value);
                  clearFeedback();
                }}
                placeholder="e.g. 6.5"
                className="ui-input"
              />
            </div>
          )}

          {mode !== 'teeth' && (
            <div className="flex flex-col gap-1">
              <label htmlFor="adv-teeth" className="ui-label">
                Number of Teeth (Z)
              </label>
              <input
                id="adv-teeth"
                type="number"
                step="any"
                min="0"
                value={teethVal}
                onChange={(e) => {
                  setTeethVal(e.target.value);
                  clearFeedback();
                }}
                placeholder="e.g. 65.5"
                className="ui-input"
              />
            </div>
          )}

          {mode !== 'diameters' && (
            <div className="flex flex-col gap-1">
              <label htmlFor="adv-diameter" className="ui-label">
                {knownDiameter === 'D' && 'Outer / Tip Diameter D (mm)'}
                {knownDiameter === 'd' && 'Pitch Diameter d (mm)'}
                {knownDiameter === 'f' && 'Root Diameter f (mm)'}
              </label>
              <input
                id="adv-diameter"
                type="number"
                step="any"
                min="0"
                value={diameterVal}
                onChange={(e) => {
                  setDiameterVal(e.target.value);
                  clearFeedback();
                }}
                placeholder={
                  knownDiameter === 'D'
                    ? 'e.g. 454.851'
                    : knownDiameter === 'd'
                    ? 'e.g. 441.851'
                    : 'e.g. 425.601'
                }
                className="ui-input"
              />
            </div>
          )}
        </div>

        {/* Helix Angle Input (DMS) */}
        {mode !== 'helixAngle' && (
          <div className="flex flex-col gap-1.5">
            <span className="ui-label">Helix Angle (β) — Degrees, Minutes, Seconds</span>
            <div className="grid grid-cols-3 gap-2.5">
              <div className="flex flex-col gap-1">
                <label htmlFor="adv-deg" className="text-[10px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
                  Degrees (°)
                </label>
                <input
                  id="adv-deg"
                  type="number"
                  step="any"
                  min="0"
                  max="89"
                  value={degreesVal}
                  onChange={(e) => {
                    setDegreesVal(e.target.value);
                    clearFeedback();
                  }}
                  placeholder="15"
                  className="ui-input"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="adv-min" className="text-[10px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
                  Minutes (′)
                </label>
                <input
                  id="adv-min"
                  type="number"
                  step="any"
                  min="0"
                  max="59"
                  value={minutesVal}
                  onChange={(e) => {
                    setMinutesVal(e.target.value);
                    clearFeedback();
                  }}
                  placeholder="30"
                  className="ui-input"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="adv-sec" className="text-[10px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
                  Seconds (″)
                </label>
                <input
                  id="adv-sec"
                  type="number"
                  step="any"
                  min="0"
                  max="59.999"
                  value={secondsVal}
                  onChange={(e) => {
                    setSecondsVal(e.target.value);
                    clearFeedback();
                  }}
                  placeholder="55"
                  className="ui-input"
                />
              </div>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-lg bg-[#FF3B30]/10 border border-[#FF3B30]/20 px-3 py-2 text-xs font-medium text-[#D70015] dark:text-[#FF453A]"
          >
            {error}
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium border border-black/[0.08] dark:border-white/[0.1] bg-[#F5F5F7] dark:bg-[#1C1C1F] text-[#1D1D1F] dark:text-[#E4E4E7] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
          <button type="submit" className="btn-glass px-6 py-2.5 text-sm">
            <Calculator className="w-4 h-4 relative z-10" />
            <span className="relative z-10">Calculate</span>
          </button>
        </div>
      </form>

      {/* Results Section */}
      <section aria-label="Calculation results" className="shrink-0">
        {result && result.mode === 'diameters' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] px-4 py-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
                <CircleDot className="w-3.5 h-3.5 text-[#0071E3] dark:text-[#2997FF]" />
                Outer Diameter (D)
              </div>
              <div className="mt-1.5 text-xl font-mono font-semibold text-[#0071E3] dark:text-[#2997FF] tabular-nums tracking-tight">
                {formatThreeDecimals(result.D)} <span className="text-xs font-normal opacity-75">mm</span>
              </div>
            </div>

            <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] px-4 py-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
                <CircleDot className="w-3.5 h-3.5 text-[#34C759] dark:text-[#30D158]" />
                Pitch Diameter (d)
              </div>
              <div className="mt-1.5 text-xl font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums tracking-tight">
                {formatThreeDecimals(result.d)} <span className="text-xs font-normal opacity-75">mm</span>
              </div>
            </div>

            <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] px-4 py-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
                <Ruler className="w-3.5 h-3.5 text-[#6E6E73] dark:text-[#A1A1AA]" />
                Root Diameter (f)
              </div>
              <div className="mt-1.5 text-xl font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums tracking-tight">
                {formatThreeDecimals(result.f)} <span className="text-xs font-normal opacity-75">mm</span>
              </div>
            </div>
          </div>
        )}

        {result && result.mode === 'module' && (
          <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] px-4 py-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
              <Ruler className="w-3.5 h-3.5 text-[#0071E3] dark:text-[#2997FF]" />
              Calculated Normal Module (M) · from {result.knownDiameter}
            </div>
            <div className="mt-1.5 text-2xl font-mono font-semibold text-[#0071E3] dark:text-[#2997FF] tabular-nums tracking-tight">
              {formatThreeDecimals(result.M)} <span className="text-xs font-normal opacity-75">mm</span>
            </div>
          </div>
        )}

        {result && result.mode === 'teeth' && (
          <div className="space-y-2.5">
            <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] px-4 py-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
                <Hash className="w-3.5 h-3.5 text-[#0071E3] dark:text-[#2997FF]" />
                Calculated Number of Teeth (Z) · from {result.knownDiameter}
              </div>
              <div className="mt-1.5 text-2xl font-mono font-semibold text-[#0071E3] dark:text-[#2997FF] tabular-nums tracking-tight">
                {formatThreeDecimals(result.Z)}
              </div>
            </div>

            {result.isFractional && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-xl bg-[#FF9500]/10 border border-[#FF9500]/30 px-3.5 py-2.5 text-xs text-[#9C5700] dark:text-[#FFB340]"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Warning:</strong> Calculated tooth count ({formatThreeDecimals(result.Z)}) is
                  fractional. It has not been automatically rounded.
                </span>
              </div>
            )}
          </div>
        )}

        {result && result.mode === 'helixAngle' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
            <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] px-4 py-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
                <Compass className="w-3.5 h-3.5 text-[#0071E3] dark:text-[#2997FF]" />
                Calculated Helix Angle (β)
              </div>
              <div className="mt-1.5 text-xl font-mono font-semibold text-[#0071E3] dark:text-[#2997FF] tabular-nums tracking-tight">
                {result.beta.degrees}° {result.beta.minutes}′ {result.beta.seconds.toFixed(3)}″
              </div>
              <div className="mt-0.5 text-[11px] font-mono text-[#6E6E73] dark:text-[#A1A1AA]">
                Decimal: {formatThreeDecimals(result.beta.decimalDegrees)}°
              </div>
            </div>

            <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#111113] px-4 py-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
                <CircleDot className="w-3.5 h-3.5 text-[#34C759] dark:text-[#30D158]" />
                Derived Pitch Diameter (d) · from {result.knownDiameter}
              </div>
              <div className="mt-1.5 text-xl font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums tracking-tight">
                {formatThreeDecimals(result.pitchDiameter)}{' '}
                <span className="text-xs font-normal opacity-75">mm</span>
              </div>
            </div>
          </div>
        )}

        {!result && (
          <div className="rounded-2xl border border-dashed border-black/[0.1] dark:border-white/[0.1] bg-white/60 dark:bg-[#111113]/60 px-4 py-5 text-center text-xs text-[#6E6E73] dark:text-[#A1A1AA]">
            Enter the required parameters above and click <strong>Calculate</strong> to display results.
          </div>
        )}
      </section>
    </div>
  );
};
