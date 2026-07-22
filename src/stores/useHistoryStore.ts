import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CalculationHistoryItem } from '../types';

interface HistoryState {
  history: CalculationHistoryItem[];
  addHistoryItem: (item: Omit<CalculationHistoryItem, 'id' | 'createdAt'>) => string;
  toggleFavoriteHistory: (id: string) => void;
  deleteHistoryItem: (id: string) => void;
  clearHistory: () => void;
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set) => ({
      history: [],

      addHistoryItem: (itemData) => {
        const id = `hist-${Date.now()}`;
        const newItem: CalculationHistoryItem = {
          ...itemData,
          id,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ history: [newItem, ...state.history] }));
        return id;
      },

      toggleFavoriteHistory: (id) => {
        set((state) => ({
          history: state.history.map((h) => (h.id === id ? { ...h, isFavorite: !h.isFavorite } : h)),
        }));
      },

      deleteHistoryItem: (id) => {
        set((state) => ({
          history: state.history.filter((h) => h.id !== id),
        }));
      },

      clearHistory: () => set({ history: [] }),
    }),
    {
      name: 'sondh-gearmaster-history',
    }
  )
);
