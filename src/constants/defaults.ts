import { SimpleGearItem, FormulaConfig } from '../types';

export const DEFAULT_GEAR_TEETH: number[] = [
  20, 24, 25, 28, 30, 32, 33, 34, 35, 36, 37, 38, 40, 41, 42, 43, 44, 45, 46,
  47, 48, 49, 50, 52, 54, 55, 56, 58, 60, 62, 64, 65, 68, 70, 72, 75, 78, 80,
  82, 85, 90, 92, 95, 98, 100, 105, 110, 120,
];

export const DEFAULT_GEARS: SimpleGearItem[] = DEFAULT_GEAR_TEETH.map((teeth) => ({
  teeth,
  quantity: teeth % 5 === 0 ? 2 : 1,
}));

export const DEFAULT_FORMULA_CONFIG: FormulaConfig = {
  indexFormula: 'Required Teeth = (A/B) × (C/D)',
  diffFormula: '(K * sin(Helix)) / (M * S) = (A/B) × (C/D)',
  useMachineConstant: false,
  defaultMachineConstant: 24,
  defaultDiffConstant: 9.549296,
};
