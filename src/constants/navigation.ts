import { Calculator, GitFork, Compass, Cog, Boxes, type LucideIcon } from 'lucide-react';
import { AppTab } from '../types';

export interface NavItem {
  id: AppTab;
  label: string;
  mobileLabel: string;
  icon: LucideIcon;
  badge: 'CORE' | 'DATA';
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'index',
    label: 'Index Calculator',
    mobileLabel: 'Index',
    icon: Calculator,
    badge: 'CORE',
  },
  {
    id: 'differential',
    label: 'Differential Calc',
    mobileLabel: 'Differential',
    icon: GitFork,
    badge: 'CORE',
  },
  {
    id: 'helix',
    label: 'Helix Angle Calculator',
    mobileLabel: 'Helix',
    icon: Compass,
    badge: 'CORE',
  },
  {
    id: 'advanced-gear',
    label: 'Advanced Gear Calculator',
    mobileLabel: 'Advanced',
    icon: Cog,
    badge: 'CORE',
  },
  {
    id: 'inventory',
    label: 'Gear Inventory',
    mobileLabel: 'Inventory',
    icon: Boxes,
    badge: 'DATA',
  },
];
