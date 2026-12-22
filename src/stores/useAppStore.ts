import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SimpleGearItem, FormulaConfig } from '../types';
import { DEFAULT_GEARS, DEFAULT_FORMULA_CONFIG } from '../constants/defaults';

interface AppState {
  theme: 'dark' | 'light';
  gears: SimpleGearItem[];
  formulaConfig: FormulaConfig;

  // Actions
  toggleTheme: () => void;
  addGear: (teeth: number, quantity: number) => void;
  deleteGear: (teeth: number) => void;
  updateGearQuantity: (teeth: number, quantity: number) => void;
  importGears: (gears: SimpleGearItem[]) => void;
  updateFormulaConfig: (data: Partial<FormulaConfig>) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'dark',
      gears: DEFAULT_GEARS,
      formulaConfig: DEFAULT_FORMULA_CONFIG,

      toggleTheme: () => {
        set((state) => ({
          theme: state.theme === 'dark' ? 'light' : 'dark',
        }));
      },

      addGear: (teeth, quantity) => {
        if (teeth <= 0 || quantity <= 0) return;
        set((state) => {
          const existingIdx = state.gears.findIndex((g) => g.teeth === teeth);
          let updated = [...state.gears];
          if (existingIdx >= 0) {
            updated[existingIdx] = { teeth, quantity };
          } else {
            updated.push({ teeth, quantity });
          }
          updated.sort((a, b) => a.teeth - b.teeth);
          return { gears: updated };
        });
      },

      deleteGear: (teeth) => {
        set((state) => ({
          gears: state.gears.filter((g) => g.teeth !== teeth),
        }));
      },

      updateGearQuantity: (teeth, quantity) => {
        set((state) => ({
          gears: state.gears.map((g) => (g.teeth === teeth ? { ...g, quantity } : g)),
        }));
      },

      importGears: (newGears) => {
        set({ gears: newGears.sort((a, b) => a.teeth - b.teeth) });
      },

      updateFormulaConfig: (data) => {
        set((state) => ({
          formulaConfig: { ...state.formulaConfig, ...data },
        }));
      },
    }),
    {
      name: 'sondh-gearmaster-v2-store',
    }
  )
);
