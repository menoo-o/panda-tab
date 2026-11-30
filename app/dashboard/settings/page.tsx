import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { FolderTree, ShoppingBag, ArrowUpRight } from 'lucide-react';
import { getFinancialSummary } from '@/lib/finance-summary';
import { PageHeader } from '@/components/shared/page-header';
import { CreditLimitForm } from '@/features/settings/components/credit-limit-form';
import './settings.css';

async function CreditLimitBlock() {
  await connection();
  const summary = await getFinancialSummary();
  return (
    <CreditLimitForm
      currentLimitRs={summary.creditLimitRs}
      outstandingRs={summary.outstandingRs}
    />
  );
}

export default function SettingsPage() {
  return (
    <section className="settings-page">
      <PageHeader
        title="Settings"
        description="Manage categories, items, and credit facility parameters."
      />

      <div className="pt-stack">
        <Suspense
          fallback={
            <div className="pt-well">
              <p className="text-muted">Loading credit limit settings...</p>
            </div>
          }
        >
          <CreditLimitBlock />
        </Suspense>

        <div className="settings-nav-grid">
          <Link href="/dashboard/settings/categories" className="pt-card settings-nav-card">
            <div className="settings-nav-card-top">
              <span className="settings-nav-icon">
                <FolderTree size={20} />
              </span>
              <ArrowUpRight size={18} className="settings-nav-arrow" />
            </div>
            <div className="settings-nav-copy">
              <h3>Expense Categories</h3>
              <p>Add or deactivate spending categories (e.g., Grocery, Meals).</p>
            </div>
          </Link>

          <Link href="/dashboard/settings/items" className="pt-card settings-nav-card">
            <div className="settings-nav-card-top">
              <span className="settings-nav-icon">
                <ShoppingBag size={20} />
              </span>
              <ArrowUpRight size={18} className="settings-nav-arrow" />
            </div>
            <div className="settings-nav-copy">
              <h3>Catalog Items</h3>
              <p>Manage predefined items under each category (e.g., Atta, Coffee, Milk).</p>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}