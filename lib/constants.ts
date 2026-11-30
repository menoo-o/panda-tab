import {
  LayoutDashboard,
  Receipt,
  Wallet,
  CheckCircle2,
  BarChart3,
  Settings,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
}

export const DASHBOARD_NAV_ITEMS: NavItem[] = [
  {
    label: 'Overview',
    href: '/dashboard',
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: 'Expenses',
    href: '/dashboard/expenses',
    icon: Receipt,
  },
  {
    label: 'Money Bank',
    href: '/dashboard/wallet',
    icon: Wallet,
  },
  {
    label: 'Settlements',
    href: '/dashboard/settlements',
    icon: CheckCircle2,
  },
  {
    label: 'Analytics',
    href: '/dashboard/analytics',
    icon: BarChart3,
  },
  {
    label: 'Settings',
    href: '/dashboard/settings',
    icon: Settings,
  },
];