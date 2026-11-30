'use client';

import Link from 'next/link';
import { LogOut, PlusCircle } from 'lucide-react';
import { PandaTabLogo } from '@/components/shared/pandatab-logo';

interface HeaderProps {
  userName: string;
  availableCreditPkr: number;
  walletBalancePkr: number;
  isSettlementEligible: boolean;
  onSignOut: () => Promise<void>;
}

export function Header({
  userName,
  availableCreditPkr,
  walletBalancePkr,
  isSettlementEligible,
  onSignOut,
}: HeaderProps) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        {/* Visible strictly on mobile & tablet (< 1024px) in top-left */}
        <Link href="/dashboard" className="topbar-mobile-logo" aria-label="PandaTab Home">
          <PandaTabLogo />
        </Link>

        {/* Live ledger pills (visible on tablet & desktop) */}
        <div className="topbar-metrics">
          <span className="metric-pill">
            <span className="metric-label">Available Credit</span>
            <strong className="pt-amount">PKR {availableCreditPkr.toLocaleString('en-PK')}</strong>
          </span>

          <span className="metric-pill">
            <span className="metric-label">Money Bank</span>
            <strong className="pt-amount">PKR {walletBalancePkr.toLocaleString('en-PK')}</strong>
          </span>

          {isSettlementEligible && (
            <Link href="/dashboard/settlements" className="pt-badge pt-badge-clear">
              Ready to Settle
            </Link>
          )}
        </div>
      </div>

      <div className="topbar-right">
        {/* Compact credit chip + quick add on mobile */}
        <span className="mobile-credit-chip pt-amount">
          PKR {availableCreditPkr.toLocaleString('en-PK')}
        </span>

        <Link
          href="/dashboard/expenses/new"
          className="mobile-add-btn"
          aria-label="Record Expense"
          title="Record Expense"
        >
          <PlusCircle size={20} />
        </Link>

        {/* Desktop user info + Logout */}
        <span className="user-name">{userName}</span>
        <form action={onSignOut} className="desktop-logout-form">
          <button type="submit" className="pt-btn pt-btn-secondary topbar-logout" title="Sign out">
            <LogOut size={15} />
            <span>Logout</span>
          </button>
        </form>
      </div>
    </header>
  );
}