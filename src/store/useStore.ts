import { create } from 'zustand';

interface AppState {
  scrollY: number;
  scrollVelocity: number;
  activeSection: string;
  setScroll: (y: number, velocity: number) => void;
  setActiveSection: (section: string) => void;
}

export const useStore = create<AppState>((set) => ({
  scrollY: 0,
  scrollVelocity: 0,
  activeSection: 'hero',
  setScroll: (y, velocity) => set({ scrollY: y, scrollVelocity: velocity }),
  setActiveSection: (section) => set({ activeSection: section }),
}));
