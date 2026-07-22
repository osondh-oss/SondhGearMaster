import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { GearInventory, SimpleGearItem } from '../types';

const DEFAULT_GEARS: SimpleGearItem[] = [
  20, 24, 25, 28, 30, 32, 33, 34, 35, 36, 37, 38, 40, 41, 42, 43, 44, 45, 46,
  47, 48, 49, 50, 52, 54, 55, 56, 58, 60, 62, 64, 65, 68, 70, 72, 75, 78, 80,
  82, 85, 90, 92, 95, 98, 100, 105, 110, 120
].map((t) => ({ teeth: t, quantity: t % 5 === 0 ? 2 : 1 }));

const DEFAULT_INVENTORIES: GearInventory[] = [
  {
    id: 'inv-main',
    name: 'Workshop Main Inventory',
    gears: DEFAULT_GEARS,
  },
  {
    id: 'inv-pfauter',
    name: 'Pfauter Cabinet Set',
    gears: [24, 30, 36, 40, 48, 50, 60, 72, 80, 90, 100, 120].map((t) => ({ teeth: t, quantity: 2 })),
  },
];

interface InventoryStoreState {
  inventories: GearInventory[];
  activeInventoryId: string;
  selectInventory: (id: string) => void;
  addGearToActive: (teeth: number, quantity: number) => void;
  deleteGearFromActive: (teeth: number) => void;
  updateGearQuantityInActive: (teeth: number, quantity: number) => void;
  getActiveGears: () => SimpleGearItem[];
  getActiveInventory: () => GearInventory;
  importGearsToActive: (gears: SimpleGearItem[]) => void;
}

export const useInventoryStore = create<InventoryStoreState>()(
  persist(
    (set, get) => ({
      inventories: DEFAULT_INVENTORIES,
      activeInventoryId: DEFAULT_INVENTORIES[0].id,

      selectInventory: (id) => set({ activeInventoryId: id }),

      addGearToActive: (teeth, quantity) => {
        if (teeth <= 0 || quantity <= 0) return;
        const activeId = get().activeInventoryId;
        set((state) => ({
          inventories: state.inventories.map((inv) => {
            if (inv.id !== activeId) return inv;
            const existingIdx = inv.gears.findIndex((g) => g.teeth === teeth);
            let updatedGears = [...inv.gears];
            if (existingIdx >= 0) {
              updatedGears[existingIdx] = { teeth, quantity };
            } else {
              updatedGears.push({ teeth, quantity });
            }
            updatedGears.sort((a, b) => a.teeth - b.teeth);
            return { ...inv, gears: updatedGears };
          }),
        }));
      },

      deleteGearFromActive: (teeth) => {
        const activeId = get().activeInventoryId;
        set((state) => ({
          inventories: state.inventories.map((inv) =>
            inv.id === activeId ? { ...inv, gears: inv.gears.filter((g) => g.teeth !== teeth) } : inv
          ),
        }));
      },

      updateGearQuantityInActive: (teeth, quantity) => {
        const activeId = get().activeInventoryId;
        set((state) => ({
          inventories: state.inventories.map((inv) =>
            inv.id === activeId
              ? {
                  ...inv,
                  gears: inv.gears.map((g) => (g.teeth === teeth ? { ...g, quantity } : g)),
                }
              : inv
          ),
        }));
      },

      getActiveGears: () => {
        const active = get().getActiveInventory();
        return active?.gears || [];
      },

      getActiveInventory: () => {
        const { inventories, activeInventoryId } = get();
        return inventories.find((i) => i.id === activeInventoryId) || inventories[0] || DEFAULT_INVENTORIES[0];
      },

      importGearsToActive: (newGears) => {
        const activeId = get().activeInventoryId;
        set((state) => ({
          inventories: state.inventories.map((inv) =>
            inv.id === activeId ? { ...inv, gears: newGears.sort((a, b) => a.teeth - b.teeth) } : inv
          ),
        }));
      },
    }),
    {
      name: 'sondh-gearmaster-minimal-inv',
    }
  )
);
