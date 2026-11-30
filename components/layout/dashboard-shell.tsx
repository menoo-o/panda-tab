'use client';

import { useState, type ReactNode } from 'react';
import { Sidebar } from './sidebar';
import { Header } from './header';
import { MobileNav } from './mobile-nav';

interface DashboardShellProps {
  userName: string;
  availableCreditPkr: number;
  walletBalancePkr: number;
  isSettlementEligible: boolean;
  onSignOut: () => Promise<void>;
  children: ReactNode;
}

export function DashboardShell({
  userName,
  availableCreditPkr,
  walletBalancePkr,
  isSettlementEligible,
  onSignOut,
  children,
}: DashboardShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar />

      <div className="app-main-wrapper">
        <Header
          userName={userName}
          availableCreditPkr={availableCreditPkr}
          walletBalancePkr={walletBalancePkr}
          isSettlementEligible={isSettlementEligible}
          isMobileNavOpen={mobileNavOpen}
          onToggleMobileNav={() => setMobileNavOpen((prev) => !prev)}
          onSignOut={onSignOut}
        />

        <MobileNav
          isOpen={mobileNavOpen}
          onClose={() => setMobileNavOpen(false)}
        />

        <main className="app-content">{children}</main>
      </div>
    </div>
  );
}