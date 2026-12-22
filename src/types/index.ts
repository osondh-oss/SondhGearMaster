export type AppTab = 'index' | 'differential' | 'inventory';

export interface SimpleGearItem {
  teeth: number;
  quantity: number;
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
