import React, { useMemo, useState } from 'react';
import { RotateCcw, Sigma, AlertTriangle } from 'lucide-react';
import { FormulaModal } from '../components/ui/FormulaModal';
import { useAppStore } from '../stores/useAppStore';

type TargetMode = 'diameters' | 'module' | 'teeth' | 'helixAngle';
type KnownDiameter = 'D' | 'd' | 'f';

const toRadians = (deg: number): number => (deg * Math.PI) / 180;

const parseAngle = (degStr: string, minStr: string, secStr: string) => {
  const deg = degStr.trim() === '' ? 0 : parseFloat(degStr);
  const min = minStr.trim() === '' ? 0 : parseFloat(minStr);
  const sec = secStr.trim() === '' ? 0 : parseFloat(secStr);
  if (!Number.isFinite(deg) || !Number.isFinite(min) || !Number.isFinite(sec)) {
    return { valid: false, deg: 0, error: 'Angle values must be valid numbers.' };
  }
  if (deg < 0 || min < 0 || min >= 60 || sec < 0 || sec >= 60) {
    return { valid: false, deg: 0, error: 'Use Deg ≥ 0, Min 0–59, Sec 0–59.999.' };
  }
  const total = deg + min / 60 + sec / 3600;
  if (total >= 90) {
    return { valid: false, deg: 0, error: 'Helix Angle (β) must be less than 90°.' };
  }
  return { valid: true, deg: total, error: null };
};

const decimalDegreesToDMS = (decimalDegrees: number) => {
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
  return { degrees, minutes, seconds };
};

const fmt3 = (v: number) => (Number.isFinite(v) ? v.toFixed(3) : '0.000');

const RadioDot: React.FC<{ active: boolean; label: string; onClick: () => void }> = ({
  active,
  label,
  onClick,
}) => (
  <button
    type="button"
    role="radio"
    aria-checked={active}
    aria-label={label}
    onClick={onClick}
    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
      active
        ? 'border-[#0071E3] dark:border-[#2997FF] bg-[#0071E3]/10 dark:bg-[#2997FF]/15'
        : 'border-black/20 dark:border-white/25 hover:border-[#0071E3]/60 dark:hover:border-[#2997FF]/60'
    }`}
  >
    {active && <span className="w-2.5 h-2.5 rounded-full bg-[#0071E3] dark:bg-[#2997FF]" />}
  </button>
);

const DIAMETER_META: { key: KnownDiameter; label: string }[] = [
  { key: 'D', label: 'Outer' },
  { key: 'd', label: 'Pitch' },
  { key: 'f', label: 'Root' },
];

export const AdvancedGearCalculator: React.FC = () => {
  const { advancedGearCalc, updateAdvancedGearCalc } = useAppStore();
  const { target, knownDiameter, moduleVal, teethVal, DVal, dVal, fVal, degVal, minVal, secVal } =
    advancedGearCalc;

  const setTarget = (next: TargetMode) => updateAdvancedGearCalc({ target: next });
  const setKnownDiameter = (next: KnownDiameter) => updateAdvancedGearCalc({ knownDiameter: next });
  const setModuleVal = (val: string) => updateAdvancedGearCalc({ moduleVal: val });
  const setTeethVal = (val: string) => updateAdvancedGearCalc({ teethVal: val });
  const setDVal = (val: string) => updateAdvancedGearCalc({ DVal: val });
  const setdVal = (val: string) => updateAdvancedGearCalc({ dVal: val });
  const setfVal = (val: string) => updateAdvancedGearCalc({ fVal: val });
  const setDegVal = (val: string) => updateAdvancedGearCalc({ degVal: val });
  const setMinVal = (val: string) => updateAdvancedGearCalc({ minVal: val });
  const setSecVal = (val: string) => updateAdvancedGearCalc({ secVal: val });

  const [showFormula, setShowFormula] = useState(false);

  const handleReset = () => {
    updateAdvancedGearCalc({
      moduleVal: '',
      teethVal: '',
      DVal: '',
      dVal: '',
      fVal: '',
      degVal: '',
      minVal: '',
      secVal: '',
    });
  };

  const computed = useMemo(() => {
    const num = (s: string) => (s.trim() === '' ? 0 : parseFloat(s));
    const M = num(moduleVal);
    const Z = num(teethVal);
    const D = num(DVal);
    const d = num(dVal);
    const f = num(fVal);
    const knownVal = knownDiameter === 'D' ? D : knownDiameter === 'd' ? d : f;

    let warning: string | null = null;
    let error: string | null = null;

    if (target === 'diameters') {
      const ang = parseAngle(degVal, minVal, secVal);
      if (!ang.valid) {
        return { D: 0, d: 0, f: 0, M: 0, Z: 0, deg: 0, min: 0, sec: 0, warning: null, error: ang.error };
      }
      if (!Number.isFinite(M) || !Number.isFinite(Z) || M <= 0 || Z <= 0) {
        return { D: 0, d: 0, f: 0, M: 0, Z: 0, deg: 0, min: 0, sec: 0, warning: null, error: null };
      }
      const mt = M / Math.cos(toRadians(ang.deg));
      return {
        D: (Z + 2) * mt,
        d: Z * mt,
        f: (Z - 2.5) * mt,
        M,
        Z,
        deg: 0,
        min: 0,
        sec: 0,
        warning,
        error,
      };
    }

    if (target === 'module') {
      const ang = parseAngle(degVal, minVal, secVal);
      if (!ang.valid) {
        return { D, d, f, M: 0, Z, deg: 0, min: 0, sec: 0, warning: null, error: ang.error };
      }
      if (!Number.isFinite(Z) || !Number.isFinite(knownVal) || Z <= 0 || knownVal <= 0) {
        return { D, d, f, M: 0, Z, deg: 0, min: 0, sec: 0, warning: null, error: null };
      }
      const cosB = Math.cos(toRadians(ang.deg));
      let calcM = 0;
      if (knownDiameter === 'D') {
        calcM = (knownVal * cosB) / (Z + 2);
      } else if (knownDiameter === 'd') {
        calcM = (knownVal * cosB) / Z;
      } else {
        const denom = Z - 2.5;
        if (denom <= 0) {
          error = 'z − 2.5 must be > 0 when f is known.';
        } else {
          calcM = (knownVal * cosB) / denom;
        }
      }
      return { D, d, f, M: calcM > 0 ? calcM : 0, Z, deg: 0, min: 0, sec: 0, warning, error };
    }

    if (target === 'teeth') {
      const ang = parseAngle(degVal, minVal, secVal);
      if (!ang.valid) {
        return { D, d, f, M, Z: 0, deg: 0, min: 0, sec: 0, warning: null, error: ang.error };
      }
      if (!Number.isFinite(M) || !Number.isFinite(knownVal) || M <= 0 || knownVal <= 0) {
        return { D, d, f, M, Z: 0, deg: 0, min: 0, sec: 0, warning: null, error: null };
      }
      const cosB = Math.cos(toRadians(ang.deg));
      let calcZ = 0;
      if (knownDiameter === 'D') {
        calcZ = (knownVal * cosB) / M - 2;
      } else if (knownDiameter === 'd') {
        calcZ = (knownVal * cosB) / M;
      } else {
        calcZ = (knownVal * cosB) / M + 2.5;
      }
      if (calcZ > 0 && Math.abs(calcZ - Math.round(calcZ)) > 1e-6) {
        warning = `Calculated Z (${calcZ.toFixed(3)}) is fractional and has not been rounded.`;
      }
      if (calcZ < 0) {
        error = 'Calculated Z is negative. Check diameter and module.';
        calcZ = 0;
      }
      return { D, d, f, M, Z: calcZ, deg: 0, min: 0, sec: 0, warning, error };
    }

    // target === 'helixAngle'
    if (!Number.isFinite(M) || !Number.isFinite(Z) || !Number.isFinite(knownVal) || M <= 0 || Z <= 0 || knownVal <= 0) {
      return { D, d, f, M, Z, deg: 0, min: 0, sec: 0, warning: null, error: null };
    }
    const ratio =
      knownDiameter === 'D'
        ? ((Z + 2) * M) / knownVal
        : knownDiameter === 'd'
        ? (Z * M) / knownVal
        : ((Z - 2.5) * M) / knownVal;
    if (ratio < -1 || ratio > 1) {
      return {
        D,
        d,
        f,
        M,
        Z,
        deg: 0,
        min: 0,
        sec: 0,
        warning: null,
        error: `Computed cos(β) = ${ratio.toFixed(4)} is outside [−1, 1] for acos.`,
      };
    }
    const dms = decimalDegreesToDMS((Math.acos(ratio) * 180) / Math.PI);
    return {
      D,
      d,
      f,
      M,
      Z,
      deg: dms.degrees,
      min: dms.minutes,
      sec: dms.seconds,
      warning: null,
      error: null,
    };
  }, [target, knownDiameter, moduleVal, teethVal, DVal, dVal, fVal, degVal, minVal, secVal]);

  const cardClass = (active: boolean) =>
    `relative rounded-2xl border px-4 py-3.5 transition-all overflow-hidden ${
      active
        ? 'bg-[#0071E3]/[0.06] dark:bg-[#2997FF]/[0.1] border-[#0071E3]/40 dark:border-[#2997FF]/40 shadow-sm'
        : 'bg-white dark:bg-[#111113] border-black/[0.08] dark:border-white/[0.08] shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
    }`;

  const activeBar = (active: boolean) =>
    active ? (
      <span
        aria-hidden="true"
        className="absolute left-0 top-3 bottom-3 w-[3px] rounded-r-full bg-[#0071E3] dark:bg-[#2997FF]"
      />
    ) : null;

  const pillInputClass =
    'w-full rounded-xl px-3 py-2 text-sm font-mono font-semibold tabular-nums bg-[#F5F5F7] dark:bg-[#1C1C1F] border border-black/[0.06] dark:border-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/40 dark:focus:ring-[#2997FF]/40 focus:border-[#0071E3] dark:focus:border-[#2997FF] transition-all';

  return (
    <div className="max-w-lg mx-auto min-h-full md:h-full flex flex-col gap-2.5 md:overflow-y-auto pb-6 md:pb-2">
      <FormulaModal
        open={showFormula}
        title="Gear Diameters Formulas"
        onClose={() => setShowFormula(false)}
        variables={[
          { symbol: 'm', description: 'Normal module (mm)' },
          { symbol: 'z', description: 'Number of teeth' },
          { symbol: 'β', description: 'Helix angle (deg, min, sec)' },
          { symbol: 'D', description: 'Outer / tip diameter (d + 2m)' },
          { symbol: 'd', description: 'Pitch diameter ((z × m) / cos β)' },
          { symbol: 'f', description: 'Root diameter (d − 2.5m)' },
        ]}
      >
        <div className="space-y-1.5 text-xs font-mono font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
          <div>mₜ = m / cos β</div>
          <div>D = (z + 2) × mₜ</div>
          <div>d = z × mₜ</div>
          <div>f = (z − 2.5) × mₜ</div>
        </div>
      </FormulaModal>

      {/* Compact floating action bar (no title card, no diagram) */}
      <div className="flex items-center justify-end gap-1.5 px-0.5 shrink-0">
        <button
          type="button"
          onClick={handleReset}
          aria-label="Reset all values to 0"
          title="Reset to 0"
          className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full text-xs font-medium bg-white dark:bg-[#111113] text-[#6E6E73] dark:text-[#A1A1AA] border border-black/[0.08] dark:border-white/[0.08] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] shadow-[0_1px_2px_rgba(0,0,0,0.03)] active:scale-95 transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
        <button
          type="button"
          onClick={() => setShowFormula(true)}
          aria-label="View formulas"
          title="View formulas"
          className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#0071E3]/10 dark:bg-[#2997FF]/15 text-[#0071E3] dark:text-[#2997FF] border border-[#0071E3]/25 dark:border-[#2997FF]/30 hover:bg-[#0071E3]/15 dark:hover:bg-[#2997FF]/25 active:scale-95 transition-all"
        >
          <Sigma className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Module (m) */}
      <div className={cardClass(target === 'module')}>
        {activeBar(target === 'module')}
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-2 mb-1.5">
              <span className="text-xs font-mono font-bold text-[#0071E3] dark:text-[#2997FF]">m</span>
              <span className="text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">Module</span>
            </div>
            {target === 'module' ? (
              <div className="text-xl font-mono font-semibold text-[#0071E3] dark:text-[#2997FF] tabular-nums">
                {fmt3(computed.M)} <span className="text-xs font-normal opacity-75">mm</span>
              </div>
            ) : (
              <input
                type="number"
                step="any"
                min="0"
                aria-label="Normal module m"
                placeholder="0"
                value={moduleVal}
                onChange={(e) => setModuleVal(e.target.value)}
                className={pillInputClass}
              />
            )}
          </div>
          <RadioDot
            active={target === 'module'}
            label="Calculate Module (m)"
            onClick={() => setTarget('module')}
          />
        </div>
      </div>

      {/* Teeth (z) */}
      <div className={cardClass(target === 'teeth')}>
        {activeBar(target === 'teeth')}
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-2 mb-1.5">
              <span className="text-xs font-mono font-bold text-[#0071E3] dark:text-[#2997FF]">z</span>
              <span className="text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">Number of Teeth</span>
            </div>
            {target === 'teeth' ? (
              <div className="text-xl font-mono font-semibold text-[#0071E3] dark:text-[#2997FF] tabular-nums">
                {fmt3(computed.Z)}
              </div>
            ) : (
              <input
                type="number"
                step="any"
                min="0"
                aria-label="Number of teeth z"
                placeholder="0"
                value={teethVal}
                onChange={(e) => setTeethVal(e.target.value)}
                className={pillInputClass}
              />
            )}
          </div>
          <RadioDot
            active={target === 'teeth'}
            label="Calculate Number of Teeth (z)"
            onClick={() => setTarget('teeth')}
          />
        </div>
      </div>

      {/* Diameters (D, d, f) */}
      <div className={cardClass(target === 'diameters')}>
        {activeBar(target === 'diameters')}
        <div className="flex items-center justify-between gap-3 mb-2.5">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#6E6E73] dark:text-[#A1A1AA]">
            Diameters (mm)
          </span>
          <RadioDot
            active={target === 'diameters'}
            label="Calculate Diameters (D, d, f)"
            onClick={() => setTarget('diameters')}
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          {DIAMETER_META.map(({ key, label }) => {
            const isOutput = target === 'diameters';
            const isSelectedKnown = !isOutput && knownDiameter === key;
            const val = key === 'D' ? DVal : key === 'd' ? dVal : fVal;
            const setVal = key === 'D' ? setDVal : key === 'd' ? setdVal : setfVal;
            const outVal = key === 'D' ? computed.D : key === 'd' ? computed.d : computed.f;

            return isOutput ? (
              <div
                key={key}
                className="rounded-xl px-2 py-2.5 bg-white/70 dark:bg-[#111113]/60 border border-[#0071E3]/15 dark:border-[#2997FF]/20 text-center"
              >
                <div className="text-[10px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">
                  <span className="font-mono font-bold text-[#0071E3] dark:text-[#2997FF]">{key}</span>{' '}
                  {label}
                </div>
                <div className="mt-1 text-sm sm:text-base font-mono font-semibold text-[#0071E3] dark:text-[#2997FF] tabular-nums">
                  {fmt3(outVal)}
                </div>
              </div>
            ) : (
              <div key={key} className="flex flex-col gap-1">
                <label className="text-[10px] font-medium text-[#6E6E73] dark:text-[#A1A1AA] px-0.5 truncate">
                  <span
                    className={`font-mono font-bold ${
                      isSelectedKnown ? 'text-[#0071E3] dark:text-[#2997FF]' : ''
                    }`}
                  >
                    {key}
                  </span>{' '}
                  {label}
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  aria-label={`${label} diameter ${key}`}
                  placeholder="0"
                  value={val}
                  onFocus={() => setKnownDiameter(key)}
                  onChange={(e) => {
                    setKnownDiameter(key);
                    setVal(e.target.value);
                  }}
                  className={`${pillInputClass} text-center px-2 ${
                    isSelectedKnown
                      ? 'border-[#0071E3]/50 dark:border-[#2997FF]/50'
                      : 'opacity-75'
                  }`}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Helix Angle (β) — Horizontal DMS chips */}
      <div className={cardClass(target === 'helixAngle')}>
        {activeBar(target === 'helixAngle')}
        <div className="flex items-center justify-between gap-3 mb-2.5">
          <div className="flex items-baseline gap-2">
            <span className="text-xs font-mono font-bold text-[#0071E3] dark:text-[#2997FF]">β</span>
            <span className="text-[11px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">Helix Angle</span>
          </div>
          <RadioDot
            active={target === 'helixAngle'}
            label="Calculate Helix Angle (β)"
            onClick={() => setTarget('helixAngle')}
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Deg (°)', value: degVal, set: setDegVal, out: `${computed.deg}°`, max: '89' },
            { label: 'Min (′)', value: minVal, set: setMinVal, out: `${computed.min}′`, max: '59' },
            { label: 'Sec (″)', value: secVal, set: setSecVal, out: `${computed.sec.toFixed(3)}″`, max: '59.999' },
          ].map((item) =>
            target === 'helixAngle' ? (
              <div
                key={item.label}
                className="rounded-xl px-2.5 py-2 bg-white/70 dark:bg-[#111113]/60 border border-[#0071E3]/15 dark:border-[#2997FF]/20 text-center"
              >
                <div className="text-[10px] font-medium text-[#6E6E73] dark:text-[#A1A1AA]">{item.label}</div>
                <div className="mt-0.5 text-base font-mono font-semibold text-[#0071E3] dark:text-[#2997FF] tabular-nums">
                  {item.out}
                </div>
              </div>
            ) : (
              <div key={item.label} className="flex flex-col gap-1">
                <label className="text-[10px] font-medium text-[#6E6E73] dark:text-[#A1A1AA] px-0.5">
                  {item.label}
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  max={item.max}
                  placeholder="0"
                  value={item.value}
                  onChange={(e) => item.set(e.target.value)}
                  className={`${pillInputClass} text-center px-2`}
                />
              </div>
            )
          )}
        </div>
      </div>

      {/* Inline error / fractional warning */}
      {computed.error && (
        <div
          role="alert"
          className="rounded-xl bg-[#FF3B30]/10 border border-[#FF3B30]/20 px-3.5 py-2.5 text-xs font-medium text-[#D70015] dark:text-[#FF453A]"
        >
          {computed.error}
        </div>
      )}
      {computed.warning && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl bg-[#FF9500]/10 border border-[#FF9500]/30 px-3.5 py-2.5 text-xs text-[#9C5700] dark:text-[#FFB340]"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{computed.warning}</span>
        </div>
      )}
    </div>
  );
};
