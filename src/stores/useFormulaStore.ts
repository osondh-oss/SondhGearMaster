import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Formula } from '../types';
import { DEFAULT_FORMULAS } from '../engine/defaultData';

interface FormulaState {
  formulas: Formula[];
  addFormula: (formula: Omit<Formula, 'id' | 'createdAt' | 'version'>) => void;
  updateFormula: (id: string, data: Partial<Formula>) => void;
  deleteFormula: (id: string) => void;
  toggleFavorite: (id: string) => void;
  resetToDefaults: () => void;
}

export const useFormulaStore = create<FormulaState>()(
  persist(
    (set) => ({
      formulas: DEFAULT_FORMULAS,

      addFormula: (formulaData) => {
        const newFormula: Formula = {
          ...formulaData,
          id: `f-custom-${Date.now()}`,
          version: 1,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ formulas: [newFormula, ...state.formulas] }));
      },

      updateFormula: (id, data) => {
        set((state) => ({
          formulas: state.formulas.map((f) =>
            f.id === id ? { ...f, ...data, version: (f.version || 1) + 1 } : f
          ),
        }));
      },

      deleteFormula: (id) => {
        set((state) => ({
          formulas: state.formulas.filter((f) => f.id !== id || f.isSystem),
        }));
      },

      toggleFavorite: (id) => {
        set((state) => ({
          formulas: state.formulas.map((f) => (f.id === id ? { ...f, isFavorite: !f.isFavorite } : f)),
        }));
      },

      resetToDefaults: () => set({ formulas: DEFAULT_FORMULAS }),
    }),
    {
      name: 'sondh-gearmaster-formulas',
    }
  )
);
