'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MoreHorizontal, LogOut, X } from 'lucide-react';
import { DASHBOARD_NAV_ITEMS } from '@/lib/constants';

interface MobileNavProps {
  userName: string;
  onSignOut: () => Promise<void>;
}

export function MobileNav({ userName, onSignOut }: MobileNavProps) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  const primaryItems = DASHBOARD_NAV_ITEMS.slice(0, 3);
  const overflowItems = DASHBOARD_NAV_ITEMS.slice(3);

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const isOverflowActive = overflowItems.some((item) => isActive(item.href, item.exact));

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  return (
    <>
      {moreOpen && (
        <div
          className="mobile-more-backdrop"
          onClick={() => setMoreOpen(false)}
          aria-hidden="true"
        />
      )}

      {moreOpen && (
        <div className="mobile-more-sheet" role="dialog" aria-label="More Navigation">
          <div className="mobile-more-header">
            <span className="mobile-more-user">{userName}</span>
            <button
              type="button"
              className="mobile-more-close"
              onClick={() => setMoreOpen(false)}
              aria-label="Close menu"
            >
              <X size={16} />
            </button>
          </div>

          <ul className="mobile-more-list">
            {overflowItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, item.exact);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    data-active={active}
                  >
                    <Icon size={18} strokeWidth={active ? 2.4 : 2} />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <form action={onSignOut} className="mobile-more-logout">
            <button type="submit">
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </form>
        </div>
      )}

      <nav className="mobile-nav" aria-label="Mobile Navigation">
        <ul>
          {primaryItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.exact);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  data-active={active}
                >
                  <Icon size={20} strokeWidth={active ? 2.4 : 2} />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}

          <li>
            <button
              type="button"
              className="mobile-more-trigger"
              onClick={() => setMoreOpen((prev) => !prev)}
              aria-expanded={moreOpen}
              aria-label="More navigation items"
              data-active={moreOpen || isOverflowActive}
            >
              <MoreHorizontal size={22} strokeWidth={2.4} />
              <span>More</span>
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}