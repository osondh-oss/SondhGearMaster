import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SimpleGearItem, FormulaConfig } from '../types';

const DEFAULT_GEARS: SimpleGearItem[] = [
  20, 24, 25, 28, 30, 32, 33, 34, 35, 36, 37, 38, 40, 41, 42, 43, 44, 45, 46,
  47, 48, 49, 50, 52, 54, 55, 56, 58, 60, 62, 64, 65, 68, 70, 72, 75, 78, 80,
  82, 85, 90, 92, 95, 98, 100, 105, 110, 120
].map((t) => ({ teeth: t, quantity: t % 5 === 0 ? 2 : 1 }));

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
      formulaConfig: {
        indexFormula: 'Required Teeth = (A/B) × (C/D)',
        diffFormula: '(K * sin(Helix)) / (M * S) = (A/B) × (C/D)',
        useMachineConstant: false,
        defaultMachineConstant: 24,
        defaultDiffConstant: 9.549296,
      },

      toggleTheme: () => {
        set((state) => {
          const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
          if (typeof document !== 'undefined') {
            if (nextTheme === 'dark') {
              document.documentElement.classList.add('dark');
              document.documentElement.classList.remove('light');
            } else {
              document.documentElement.classList.remove('dark');
              document.documentElement.classList.add('light');
            }
          }
          return { theme: nextTheme };
        });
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
