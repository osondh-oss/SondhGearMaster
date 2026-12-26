import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SimpleGearItem, GearInventory, FormulaConfig } from '../types';
import { DEFAULT_GEARS, DEFAULT_FORMULA_CONFIG } from '../constants/defaults';

interface IndexCalcState {
  requiredTeeth: string;
  useMachineConstant: boolean;
  machineConstant: string;
  selectedInventoryId: string;
}

interface DiffCalcState {
  diffConstant: string;
  helixAngle: string;
  moduleVal: string;
  hobStarts: string;
}

interface HelixCalcState {
  moduleVal: string;
  hobDiameter: string;
  start: string;
}

interface AdvancedGearCalcState {
  target: 'diameters' | 'module' | 'teeth' | 'helixAngle';
  knownDiameter: 'D' | 'd' | 'f';
  moduleVal: string;
  teethVal: string;
  DVal: string;
  dVal: string;
  fVal: string;
  degVal: string;
  minVal: string;
  secVal: string;
}

const DEFAULT_INVENTORY_ID = 'default';

const createDefaultInventory = (gears: SimpleGearItem[] = DEFAULT_GEARS): GearInventory => ({
  id: DEFAULT_INVENTORY_ID,
  name: 'Default Inventory',
  gears: [...gears],
});

interface AppState {
  theme: 'dark' | 'light';
  inventories: GearInventory[];
  activeInventoryId: string;
  diffSelectedInventoryId: string;
  formulaConfig: FormulaConfig;
  indexCalc: IndexCalcState;
  diffCalc: DiffCalcState;
  indexInputsByInventory: Record<string, { requiredTeeth: string; machineConstant: string }>;
  diffInputsByInventory: Record<string, DiffCalcState>;
  helixCalc: HelixCalcState;
  advancedGearCalc: AdvancedGearCalcState;

  // Actions
  toggleTheme: () => void;
  createInventory: (name: string) => void;
  renameInventory: (id: string, name: string) => void;
  deleteInventory: (id: string) => void;
  setActiveInventory: (id: string) => void;
  setDiffInventory: (id: string) => void;
  addGear: (teeth: number, quantity: number) => void;
  deleteGear: (teeth: number) => void;
  updateGearQuantity: (teeth: number, quantity: number) => void;
  importGears: (gears: SimpleGearItem[]) => void;
  updateFormulaConfig: (data: Partial<FormulaConfig>) => void;
  updateIndexCalc: (data: Partial<IndexCalcState>) => void;
  updateDiffCalc: (data: Partial<DiffCalcState>) => void;
  updateHelixCalc: (data: Partial<HelixCalcState>) => void;
  updateAdvancedGearCalc: (data: Partial<AdvancedGearCalcState>) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'dark',
      inventories: [createDefaultInventory()],
      activeInventoryId: DEFAULT_INVENTORY_ID,
      diffSelectedInventoryId: DEFAULT_INVENTORY_ID,
      formulaConfig: DEFAULT_FORMULA_CONFIG,
      indexCalc: {
        requiredTeeth: '14',
        useMachineConstant: false,
        machineConstant: DEFAULT_FORMULA_CONFIG.defaultMachineConstant.toString(),
        selectedInventoryId: DEFAULT_INVENTORY_ID,
      },
      diffCalc: {
        diffConstant: DEFAULT_FORMULA_CONFIG.defaultDiffConstant.toString(),
        helixAngle: '15.5',
        moduleVal: '3.0',
        hobStarts: '1',
      },
      indexInputsByInventory: {},
      diffInputsByInventory: {},
      helixCalc: {
        moduleVal: '',
        hobDiameter: '',
        start: '',
      },
      advancedGearCalc: {
        target: 'diameters',
        knownDiameter: 'd',
        moduleVal: '',
        teethVal: '',
        DVal: '',
        dVal: '',
        fVal: '',
        degVal: '',
        minVal: '',
        secVal: '',
      },

      toggleTheme: () => {
        set((state) => ({
          theme: state.theme === 'dark' ? 'light' : 'dark',
        }));
      },

      createInventory: (name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        set((state) => {
          const current =
            state.inventories.find((inv) => inv.id === state.activeInventoryId) ??
            state.inventories[0];
          const id = `inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          const newInv: GearInventory = {
            id,
            name: trimmed,
            gears: current ? current.gears.map((g) => ({ ...g })) : [],
          };
          return {
            inventories: [...state.inventories, newInv],
            activeInventoryId: id,
          };
        });
      },

      renameInventory: (id, name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        set((state) => ({
          inventories: state.inventories.map((inv) =>
            inv.id === id ? { ...inv, name: trimmed } : inv
          ),
        }));
      },

      deleteInventory: (id) => {
        set((state) => {
          if (state.inventories.length <= 1) return state;
          const remaining = state.inventories.filter((inv) => inv.id !== id);
          const fallbackId = remaining[0].id;
          const { [id]: _idxRemoved, ...restIndex } = state.indexInputsByInventory;
          const { [id]: _diffRemoved, ...restDiff } = state.diffInputsByInventory;
          return {
            inventories: remaining,
            indexInputsByInventory: restIndex,
            diffInputsByInventory: restDiff,
            activeInventoryId:
              state.activeInventoryId === id ? fallbackId : state.activeInventoryId,
            diffSelectedInventoryId:
              state.diffSelectedInventoryId === id
                ? fallbackId
                : state.diffSelectedInventoryId,
            indexCalc:
              state.indexCalc.selectedInventoryId === id
                ? {
                    ...state.indexCalc,
                    selectedInventoryId: fallbackId,
                    ...(restIndex[fallbackId] ?? {}),
                  }
                : state.indexCalc,
            diffCalc:
              state.diffSelectedInventoryId === id && restDiff[fallbackId]
                ? restDiff[fallbackId]
                : state.diffCalc,
          };
        });
      },

      setActiveInventory: (id) => {
        set((state) => {
          if (!state.inventories.some((inv) => inv.id === id)) return state;
          return { activeInventoryId: id };
        });
      },

      setDiffInventory: (id) => {
        set((state) => {
          if (!state.inventories.some((inv) => inv.id === id)) return state;
          const prevId = state.diffSelectedInventoryId;
          const savedMap = {
            ...state.diffInputsByInventory,
            [prevId]: { ...state.diffCalc },
          };
          const nextDiff = savedMap[id] ?? state.diffCalc;
          return {
            diffSelectedInventoryId: id,
            diffInputsByInventory: savedMap,
            diffCalc: nextDiff,
          };
        });
      },

      addGear: (teeth, quantity) => {
        if (teeth <= 0 || quantity <= 0) return;
        set((state) => ({
          inventories: state.inventories.map((inv) => {
            if (inv.id !== state.activeInventoryId) return inv;
            const existingIdx = inv.gears.findIndex((g) => g.teeth === teeth);
            const updated = [...inv.gears];
            if (existingIdx >= 0) {
              updated[existingIdx] = { teeth, quantity };
            } else {
              updated.push({ teeth, quantity });
            }
            updated.sort((a, b) => a.teeth - b.teeth);
            return { ...inv, gears: updated };
          }),
        }));
      },

      deleteGear: (teeth) => {
        set((state) => ({
          inventories: state.inventories.map((inv) =>
            inv.id === state.activeInventoryId
              ? { ...inv, gears: inv.gears.filter((g) => g.teeth !== teeth) }
              : inv
          ),
        }));
      },

      updateGearQuantity: (teeth, quantity) => {
        set((state) => ({
          inventories: state.inventories.map((inv) =>
            inv.id === state.activeInventoryId
              ? {
                  ...inv,
                  gears: inv.gears.map((g) =>
                    g.teeth === teeth ? { ...g, quantity } : g
                  ),
                }
              : inv
          ),
        }));
      },

      importGears: (newGears) => {
        set((state) => ({
          inventories: state.inventories.map((inv) =>
            inv.id === state.activeInventoryId
              ? { ...inv, gears: [...newGears].sort((a, b) => a.teeth - b.teeth) }
              : inv
          ),
        }));
      },

      updateFormulaConfig: (data) => {
        set((state) => ({
          formulaConfig: { ...state.formulaConfig, ...data },
        }));
      },

      updateIndexCalc: (data) => {
        set((state) => {
          const prevId = state.indexCalc.selectedInventoryId;
          if (data.selectedInventoryId && data.selectedInventoryId !== prevId) {
            const nextId = data.selectedInventoryId;
            const savedMap = {
              ...state.indexInputsByInventory,
              [prevId]: {
                requiredTeeth: state.indexCalc.requiredTeeth,
                machineConstant: state.indexCalc.machineConstant,
              },
            };
            const restored = savedMap[nextId] ?? {
              requiredTeeth: state.indexCalc.requiredTeeth,
              machineConstant: state.indexCalc.machineConstant,
            };
            return {
              indexInputsByInventory: savedMap,
              indexCalc: {
                ...state.indexCalc,
                ...restored,
                ...data,
                selectedInventoryId: nextId,
              },
            };
          }

          const updated = { ...state.indexCalc, ...data };
          return {
            indexCalc: updated,
            indexInputsByInventory: {
              ...state.indexInputsByInventory,
              [updated.selectedInventoryId]: {
                requiredTeeth: updated.requiredTeeth,
                machineConstant: updated.machineConstant,
              },
            },
          };
        });
      },

      updateDiffCalc: (data) => {
        set((state) => {
          const updated = { ...state.diffCalc, ...data };
          return {
            diffCalc: updated,
            diffInputsByInventory: {
              ...state.diffInputsByInventory,
              [state.diffSelectedInventoryId]: updated,
            },
          };
        });
      },

      updateHelixCalc: (data) => {
        set((state) => ({
          helixCalc: { ...state.helixCalc, ...data },
        }));
      },

      updateAdvancedGearCalc: (data) => {
        set((state) => ({
          advancedGearCalc: { ...state.advancedGearCalc, ...data },
        }));
      },
    }),
    {
      name: 'sondh-gearmaster-v2-store',
      merge: (persistedState, currentState) => {
        const persisted = (persistedState as Partial<AppState> & { gears?: SimpleGearItem[] }) ?? {};
        const inventories =
          Array.isArray(persisted.inventories) && persisted.inventories.length > 0
            ? persisted.inventories
            : Array.isArray(persisted.gears)
              ? [createDefaultInventory(persisted.gears)]
              : currentState.inventories;

        const validIds = new Set(inventories.map((inv) => inv.id));
        const fallbackId = inventories[0].id;

        const activeInventoryId =
          persisted.activeInventoryId && validIds.has(persisted.activeInventoryId)
            ? persisted.activeInventoryId
            : fallbackId;

        const diffSelectedInventoryId =
          persisted.diffSelectedInventoryId && validIds.has(persisted.diffSelectedInventoryId)
            ? persisted.diffSelectedInventoryId
            : fallbackId;

        const persistedIndexId = persisted.indexCalc?.selectedInventoryId;
        const selectedInventoryId =
          persistedIndexId && validIds.has(persistedIndexId)
            ? persistedIndexId
            : fallbackId;

        return {
          ...currentState,
          ...persisted,
          inventories,
          activeInventoryId,
          diffSelectedInventoryId,
          indexCalc: {
            ...currentState.indexCalc,
            ...(persisted.indexCalc ?? {}),
            selectedInventoryId,
          },
          diffCalc: {
            ...currentState.diffCalc,
            ...(persisted.diffCalc ?? {}),
          },
          helixCalc: {
            ...currentState.helixCalc,
            ...(persisted.helixCalc ?? {}),
          },
          advancedGearCalc: {
            ...currentState.advancedGearCalc,
            ...(persisted.advancedGearCalc ?? {}),
          },
          indexInputsByInventory: persisted.indexInputsByInventory ?? {},
          diffInputsByInventory: persisted.diffInputsByInventory ?? {},
        };
      },
    }
  )
);
