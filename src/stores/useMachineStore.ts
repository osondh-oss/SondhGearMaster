import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { MachineProfile } from '../types';
import { DEFAULT_MACHINES } from '../engine/defaultData';

interface MachineState {
  machines: MachineProfile[];
  selectedMachineId: string;
  selectMachine: (id: string) => void;
  addMachine: (machine: Omit<MachineProfile, 'id'>) => void;
  updateMachine: (id: string, machine: Partial<MachineProfile>) => void;
  deleteMachine: (id: string) => void;
  resetToDefaults: () => void;
  getSelectedMachine: () => MachineProfile;
}

export const useMachineStore = create<MachineState>()(
  persist(
    (set, get) => ({
      machines: DEFAULT_MACHINES,
      selectedMachineId: DEFAULT_MACHINES[0].id,
      selectMachine: (id) => set({ selectedMachineId: id }),
      addMachine: (machineData) => {
        const newMachine: MachineProfile = {
          ...machineData,
          id: `m-custom-${Date.now()}`,
        };
        set((state) => ({ machines: [...state.machines, newMachine] }));
      },
      updateMachine: (id, machineData) => {
        set((state) => ({
          machines: state.machines.map((m) => (m.id === id ? { ...m, ...machineData } : m)),
        }));
      },
      deleteMachine: (id) => {
        set((state) => {
          const filtered = state.machines.filter((m) => m.id !== id);
          const nextSelected = state.selectedMachineId === id ? filtered[0]?.id || '' : state.selectedMachineId;
          return { machines: filtered, selectedMachineId: nextSelected };
        });
      },
      resetToDefaults: () => set({ machines: DEFAULT_MACHINES, selectedMachineId: DEFAULT_MACHINES[0].id }),
      getSelectedMachine: () => {
        const { machines, selectedMachineId } = get();
        return machines.find((m) => m.id === selectedMachineId) || machines[0] || DEFAULT_MACHINES[0];
      },
    }),
    {
      name: 'sondh-gearmaster-machines',
    }
  )
);
