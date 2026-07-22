import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
  theme: 'dark' | 'light' | 'system';
  decimalPrecision: number;
  animationSpeed: 'normal' | 'fast' | 'off';
  defaultMachineId: string;
  defaultInventoryId: string;
  autoSaveCalculations: boolean;
  soundEffects: boolean;
  updateSettings: (data: Partial<Omit<SettingsState, 'updateSettings'>>) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'dark',
      decimalPrecision: 6,
      animationSpeed: 'normal',
      defaultMachineId: 'm-pfauter-p400',
      defaultInventoryId: 'inv-main',
      autoSaveCalculations: true,
      soundEffects: false,
      updateSettings: (data) => set((state) => ({ ...state, ...data })),
    }),
    {
      name: 'sondh-gearmaster-settings',
    }
  )
);
