import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { PlusCircle, Wallet, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import { formatRs } from '@/lib/currency';
import { getFinancialSummary } from '@/lib/finance-summary';
import { PageHeader } from '@/components/shared/page-header';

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
      ? Math.round((summary.outstandingRs / summary.creditLimitRs) * 100)
      : 0;

  const recentExpenses = recentExpensesRes.data ?? [];

  return (
    <div className="stack">
      {/* Settlement Readiness Banner */}
      {summary.canSettle && (
        <div role="status" className="banner-eligible">
          <div>
            <CheckCircle2 size={18} />
            <span>
              Money Bank (<strong>Rs. {summary.walletBalanceRs.toLocaleString()}</strong>) covers the full
              Foodpanda bill (<strong>Rs. {summary.outstandingRs.toLocaleString()}</strong>).
            </span>
          </div>
          <Link href="/dashboard/settlements" className="btn-primary">
            Settle Bill Now <ArrowRight size={16} />
          </Link>
        </div>
      )}

      {/* KPI Cards */}
      <div className="kpi-grid">
        <article className="card">
          <span>Outstanding Postpaid</span>
          <h2>Rs. {summary.outstandingRs.toLocaleString()}</h2>
          <small>
            {utilizationPct}% of Rs. {summary.creditLimitRs.toLocaleString()} limit
          </small>
        </article>

        <article className="card">
          <span>Available Credit</span>
          <h2>Rs. {summary.availableCreditRs.toLocaleString()}</h2>
          <small>Remaining before credit cap</small>
        </article>

        <article className="card">
          <span>Money Bank Balance</span>
          <h2>Rs. {summary.walletBalanceRs.toLocaleString()}</h2>
          <small>Reserved exclusively for Foodpanda</small>
        </article>

        <article className="card">
          <span>Settlement Status</span>
          <h2>
            {summary.outstandingRs === 0 ? (
              <>
                <CheckCircle2 size={18} /> Clear
              </>
            ) : summary.canSettle ? (
              <>
                <CheckCircle2 size={18} /> Ready to Settle
              </>
            ) : (
              <>
                <AlertCircle size={18} /> Shortfall: Rs.{' '}
                {(summary.outstandingRs - summary.walletBalanceRs).toLocaleString()}
              </>
            )}
          </h2>
          <small>Full-bill settlement only</small>
        </article>
      </div>

      {/* Recent Purchases */}
      <div className="card stack">
        <div className="section-header">
          <h3>Recent Foodpanda Purchases</h3>
          <Link href="/dashboard/expenses" className="btn-ghost">
            View All
          </Link>
        </div>

        {recentExpenses.length === 0 ? (
          <p>No expenses recorded yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Item</th>
                <th>Amount</th>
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
                    <td>{exp.purchase_date}</td>
                    <td>{category ?? '—'}</td>
                    <td>{item ?? '—'}</td>
                    <td>
                      <strong>{formatRs(Number(exp.amount_rs))}</strong>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default function DashboardOverviewPage() {
  return (
    <section>
      <PageHeader
        title="Overview"
        description="Know what's spent. Know what's funded. Stay in control."
        actions={
          <>
            <Link href="/dashboard/wallet/funding" className="btn-secondary">
              <Wallet size={16} />
              <span>Add HDM Funding</span>
            </Link>
            <Link href="/dashboard/expenses/new" className="btn-primary">
              <PlusCircle size={16} />
              <span>Record Expense</span>
            </Link>
          </>
        }
      />

      <Suspense fallback={<p>Loading dashboard metrics...</p>}>
        <OverviewContentBlock />
      </Suspense>
    </section>
  );
}