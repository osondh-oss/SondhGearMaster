export type AppTab = 'index' | 'differential' | 'helix' | 'advanced-gear' | 'inventory';

export interface SimpleGearItem {
  teeth: number;
  quantity: number;
}

export interface GearInventory {
  id: string;
  name: string;
  gears: SimpleGearItem[];
}

export interface CalculationResultRow {
  rank: number;
  gearA: number;
  gearB: number;
  gearC?: number;
  gearD?: number;
  calculatedValue: number;
  errorPercentage: number;
}

export interface FormulaConfig {
  indexFormula: string;
  diffFormula: string;
  useMachineConstant: boolean;
  defaultMachineConstant: number;
  defaultDiffConstant: number;
}
