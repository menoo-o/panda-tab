'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PlusCircle } from 'lucide-react';
import { DASHBOARD_NAV_ITEMS } from '@/lib/constants';
import { PandaTabLogo } from '@/components/shared/pandatab-logo';

export function Sidebar() {
  const pathname = usePathname();

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

 return (
    <aside className="dashboard-sidebar">
      <div className="sidebar-brand">
        <Link href="/dashboard" aria-label="PandaTab Home">
          <PandaTabLogo />
        </Link>
      </div>

      <nav className="sidebar-nav" aria-label="Primary Navigation">
        <ul>
          {DASHBOARD_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.exact);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  data-active={active}
                >
                  <Icon size={18} strokeWidth={active ? 2.4 : 2} />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="sidebar-quick-action">
        <Link href="/dashboard/expenses/new" className="pt-btn pt-btn-primary sidebar-cta">
          <PlusCircle size={18} />
          <span>Record Expense</span>
        </Link>
      </div>
    </aside>
  );
}