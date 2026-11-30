//mukhtr/app/dashboard/page.tsx

import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { PlusCircle, Wallet, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import { formatRs } from '@/lib/currency';
import { getFinancialSummary } from '@/lib/finance-summary';
import { PageHeader } from '@/components/shared/page-header';
import './overview.css';

async function OverviewContentBlock() {
  await connection();
  const supabase = await createClient();

  const [summary, recentExpensesRes] = await Promise.all([
    getFinancialSummary(),
    supabase
      .from('expenses')
      .select(`
        id,
        amount_rs,
        purchase_date,
        categories ( name ),
        expense_items ( name )
      `)
      .order('purchase_date', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(5),
  ]);

  const utilizationPct =
    summary.creditLimitRs > 0
      ? Math.min(100, Math.round((summary.outstandingRs / summary.creditLimitRs) * 100))
      : 0;

  const recentExpenses = recentExpensesRes.data ?? [];
  const shortfallRs = Math.max(0, summary.outstandingRs - summary.walletBalanceRs);

  return (
    <div className="pt-stack">
      {/* Settlement Readiness Banner */}
      {summary.canSettle && (
        <div role="status" className="overview-banner-eligible">
          <div className="overview-banner-copy">
            <CheckCircle2 size={20} className="overview-banner-icon" />
            <span>
              Money Bank (<strong className="pt-amount">Rs. {summary.walletBalanceRs.toLocaleString('en-PK')}</strong>) covers the full
              Foodpanda bill (<strong className="pt-amount">Rs. {summary.outstandingRs.toLocaleString('en-PK')}</strong>).
            </span>
          </div>
          <Link href="/dashboard/settlements" className="pt-btn pt-btn-primary">
            <span>Settle Bill Now</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      )}

      {/* KPI Cards Grid (1-col mobile -> 2-col tablet -> 3-col laptop -> 4-col 1440px+) */}
      <div className="pt-kpi-grid">
        <article className="pt-card overview-kpi-card">
          <span className="pt-label">Outstanding Postpaid</span>
          <h2 className="overview-kpi-value pt-amount">
            Rs. {summary.outstandingRs.toLocaleString('en-PK')}
          </h2>
          <div className="overview-meter" aria-hidden="true">
            <div
              className="overview-meter-fill"
              style={{ width: `${utilizationPct}%` }}
            />
          </div>
          <small className="overview-kpi-sub pt-amount">
            {utilizationPct}% of Rs. {summary.creditLimitRs.toLocaleString('en-PK')} limit
          </small>
        </article>

        <article className="pt-card overview-kpi-card">
          <span className="pt-label">Available Credit</span>
          <h2 className="overview-kpi-value pt-amount">
            Rs. {summary.availableCreditRs.toLocaleString('en-PK')}
          </h2>
          <small className="overview-kpi-sub">Remaining before credit cap</small>
        </article>

        <article className="pt-card overview-kpi-card">
          <span className="pt-label">Money Bank Balance</span>
          <h2 className="overview-kpi-value pt-amount">
            Rs. {summary.walletBalanceRs.toLocaleString('en-PK')}
          </h2>
          <small className="overview-kpi-sub">Reserved exclusively for Foodpanda</small>
        </article>

        <article
          className={`pt-card overview-kpi-card ${
            summary.outstandingRs === 0
              ? 'is-clear'
              : summary.canSettle
              ? 'is-ready'
              : 'is-shortfall'
          }`}
        >
          <span className="pt-label">Settlement Status</span>
          <h2 className="overview-kpi-status">
            {summary.outstandingRs === 0 ? (
              <span className="pt-badge pt-badge-clear">
                <CheckCircle2 size={15} /> Clear
              </span>
            ) : summary.canSettle ? (
              <span className="pt-badge pt-badge-clear">
                <CheckCircle2 size={15} /> Ready to Settle
              </span>
            ) : (
              <span className="pt-badge pt-badge-shortfall pt-amount">
                <AlertCircle size={15} /> Shortfall: Rs. {shortfallRs.toLocaleString('en-PK')}
              </span>
            )}
          </h2>
          <small className="overview-kpi-sub">Full-bill settlement only</small>
        </article>
      </div>

      {/* Recent Purchases Ledger Card */}
      <div className="pt-card overview-table-card">
        <div className="pt-row-between overview-section-header">
          <div>
            <h3>Recent Foodpanda Purchases</h3>
            <p className="overview-section-sub">Latest 5 postpaid ledger entries</p>
          </div>
          <Link href="/dashboard/expenses" className="pt-btn pt-btn-secondary overview-view-all">
            View All
          </Link>
        </div>

        {recentExpenses.length === 0 ? (
          <div className="pt-well overview-empty">
            <p className="text-muted">No expenses recorded yet.</p>
          </div>
        ) : (
          <div className="pt-table-wrap">
            <table className="pt-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Item</th>
                  <th className="overview-col-amount">Amount</th>
                </tr>
              </thead>
              <tbody>
                {recentExpenses.map((exp) => {
                  const category = Array.isArray(exp.categories)
                    ? exp.categories[0]?.name
                    : (exp.categories as { name?: string } | null)?.name;
                  const item = Array.isArray(exp.expense_items)
                    ? exp.expense_items[0]?.name
                    : (exp.expense_items as { name?: string } | null)?.name;

                  return (
                    <tr key={exp.id}>
                      <td className="overview-cell-date pt-amount">{exp.purchase_date}</td>
                      <td>
                        <span className="overview-category-tag">{category ?? '—'}</span>
                      </td>
                      <td className="overview-cell-item">{item ?? '—'}</td>
                      <td className="overview-col-amount pt-amount">
                        <strong>{formatRs(Number(exp.amount_rs))}</strong>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardOverviewPage() {
  return (
    <section className="overview-page">
      <PageHeader
        title="Overview"
        description="Know what's spent. Know what's funded. Stay in control."
        actions={
          <div className="overview-header-actions">
            <Link href="/dashboard/wallet/funding" className="pt-btn pt-btn-secondary">
              <Wallet size={16} />
              <span>Add HDM Funding</span>
            </Link>
            <Link href="/dashboard/expenses/new" className="pt-btn pt-btn-primary">
              <PlusCircle size={16} />
              <span>Record Expense</span>
            </Link>
          </div>
        }
      />

      <Suspense
        fallback={
          <div className="pt-well">
            <p className="text-muted">Loading dashboard metrics...</p>
          </div>
        }
      >
        <OverviewContentBlock />
      </Suspense>
    </section>
  );
}