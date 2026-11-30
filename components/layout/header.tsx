'use client';

import Link from 'next/link';
import { LogOut, Menu, X } from 'lucide-react';

interface HeaderProps {
  userName: string;
  availableCreditPkr: number;
  walletBalancePkr: number;
  isSettlementEligible: boolean;
  isMobileNavOpen: boolean;
  onToggleMobileNav: () => void;
  onSignOut: () => Promise<void>;
}

export function Header({
  userName,
  availableCreditPkr,
  walletBalancePkr,
  isSettlementEligible,
  isMobileNavOpen,
  onToggleMobileNav,
  onSignOut,
}: HeaderProps) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onToggleMobileNav}
          aria-expanded={isMobileNavOpen}
          aria-label="Toggle navigation menu"
        >
          {isMobileNavOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <div className="topbar-metrics">
          <span>
            Available Credit: <strong>PKR {availableCreditPkr.toLocaleString()}</strong>
          </span>
          <span>
            Money Bank: <strong>PKR {walletBalancePkr.toLocaleString()}</strong>
          </span>
          {isSettlementEligible && (
            <Link href="/dashboard/settlements" className="badge-eligible">
              Ready to Settle
            </Link>
          )}
        </div>
      </div>

      <div className="topbar-right">
        <span className="user-name">{userName}</span>
        <form action={onSignOut}>
          <button type="submit" className="btn-ghost" title="Sign out">
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </form>
      </div>
    </header>
  );
}