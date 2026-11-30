"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Receipt,
  Wallet,
  CheckCircle2,
  BarChart3,
  Settings,
  MoreHorizontal,
  X,
} from "lucide-react";
import { PandaTabLogo } from "./PandaTabLogo";
import "./app-nav.css";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/expenses", label: "Expenses", icon: Receipt },
  { href: "/dashboard/wallet", label: "Money Bank", icon: Wallet },
  { href: "/dashboard/settlements", label: "Settlements", icon: CheckCircle2 },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function AppNav({ availableCreditRs = 20000 }: { availableCreditRs?: number }) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  const primaryMobileItems = NAV_ITEMS.slice(0, 3);
  const overflowMobileItems = NAV_ITEMS.slice(3);

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);

  const isOverflowActive = overflowMobileItems.some((item) => isActive(item.href));

  // Close mobile "More" sheet on route change
  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  return (
    <>
      {/* ================================================================
          MOBILE & TABLET (< 1024px): Top-Left Logo Header
          ================================================================ */}
      <header className="pt-mobile-header">
        <Link href="/dashboard" className="pt-brand-link" aria-label="PandaTab Home">
          <PandaTabLogo />
        </Link>

        <div className="pt-credit-chip pt-amount">
          <span className="pt-credit-dot" />
          Rs. {availableCreditRs.toLocaleString("en-PK")}
        </div>
      </header>

      {/* ================================================================
          LAPTOP & LARGE SCREENS (>= 1024px): Fixed Left Sidebar
          ================================================================ */}
      <aside className="pt-sidebar" aria-label="Primary Navigation">
        <div className="pt-sidebar-top">
          <Link href="/dashboard" className="pt-brand-link" aria-label="PandaTab Home">
            <PandaTabLogo />
          </Link>
        </div>

        <nav className="pt-sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`pt-nav-link ${active ? "is-active" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                <Icon size={18} strokeWidth={active ? 2.4 : 2} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="pt-sidebar-footer">
          <span className="pt-sidebar-credit-label">Available Postpaid</span>
          <strong className="pt-sidebar-credit-val pt-amount">
            Rs. {availableCreditRs.toLocaleString("en-PK")}
          </strong>
        </div>
      </aside>

      {/* ================================================================
          MOBILE & TABLET (< 1024px): Fixed Bottom Nav + Dotted "More" Drawer
          ================================================================ */}
      {moreOpen && (
        <div
          className="pt-more-backdrop"
          onClick={() => setMoreOpen(false)}
          aria-hidden="true"
        />
      )}

      {moreOpen && (
        <div className="pt-more-sheet" role="dialog" aria-label="More navigation links">
          <div className="pt-more-sheet-header">
            <span className="pt-label" style={{ marginBottom: 0 }}>More Sections</span>
            <button
              type="button"
              className="pt-more-close"
              onClick={() => setMoreOpen(false)}
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          </div>

          <div className="pt-more-grid">
            {overflowMobileItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`pt-more-item ${active ? "is-active" : ""}`}
                >
                  <Icon size={20} strokeWidth={active ? 2.4 : 2} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      <nav className="pt-bottom-nav" aria-label="Mobile Navigation">
        {primaryMobileItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`pt-bottom-item ${active ? "is-active" : ""}`}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={20} strokeWidth={active ? 2.4 : 2} />
              <span>{item.label}</span>
            </Link>
          );
        })}

        {/* Dotted Menu Trigger on Right */}
        <button
          type="button"
          className={`pt-bottom-item pt-bottom-more ${moreOpen || isOverflowActive ? "is-active" : ""}`}
          onClick={() => setMoreOpen((prev) => !prev)}
          aria-expanded={moreOpen}
          aria-label="More navigation options"
        >
          <MoreHorizontal size={22} strokeWidth={2.4} />
          <span>More</span>
        </button>
      </nav>
    </>
  );
}