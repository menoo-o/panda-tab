'use client';

import type { ReactNode } from 'react';
import { Sidebar } from './sidebar';
import { Header } from './header';
import { MobileNav } from './mobile-nav';
import './shell.css';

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
  return (
    <div className="app-shell">
      <Sidebar />

      <div className="app-main-wrapper">
        <Header
          userName={userName}
          availableCreditPkr={availableCreditPkr}
          walletBalancePkr={walletBalancePkr}
          isSettlementEligible={isSettlementEligible}
          onSignOut={onSignOut}
        />

        <main className="app-content">
          <div className="pt-container">{children}</div>
        </main>
      </div>

      <MobileNav userName={userName} onSignOut={onSignOut} />
    </div>
  );
}