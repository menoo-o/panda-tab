import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { PlusCircle, Receipt } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import { formatRs } from '@/lib/currency';
import { getFinancialSummary } from '@/lib/finance-summary';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { LoadingState } from '@/components/shared/loading-state';
import './expenses.css';

async function ExpensesLedgerBlock() {
  await connection();
  const supabase = await createClient();

  const [summary, expensesRes] = await Promise.all([
    getFinancialSummary(),
    supabase
      .from('expenses')
      .select(`
        id,
        amount_rs,
        purchase_date,
        notes,
        is_settled,
        created_at,
        categories ( name ),
        expense_items ( name ),
        profiles ( full_name )
      `)
      .order('is_settled', { ascending: true })
      .order('purchase_date', { ascending: false })
      .order('created_at', { ascending: false }),
  ]);

  if (expensesRes.error) {
    return (
      <pre role="alert" className="form-error-banner">
        Expenses Query Error: {expensesRes.error.message}
      </pre>
    );
  }

  const expenses = expensesRes.data ?? [];

  if (expenses.length === 0) {
    return (
      <EmptyState
        icon={Receipt}
        title="No expenses recorded yet"
        description="Record your first Foodpanda Postpaid purchase to track credit utilization."
        action={
          <Link href="/dashboard/expenses/new" className="pt-btn pt-btn-primary">
            <PlusCircle size={16} />
            <span>Record First Expense</span>
          </Link>
        }
      />
    );
  }

  return (
    <div className="pt-stack">
      {/* Ledger Summary Strip */}
      <div className="expenses-summary-strip">
        <div className="expenses-strip-item">
          <span className="pt-label">Outstanding Balance</span>
          <strong className="expenses-strip-val pt-amount">
            Rs. {summary.outstandingRs.toLocaleString('en-PK')}
          </strong>
        </div>

        <div className="expenses-strip-divider" aria-hidden="true" />

        <div className="expenses-strip-item">
          <span className="pt-label">Available Credit</span>
          <strong className="expenses-strip-val pt-amount">
            Rs. {summary.availableCreditRs.toLocaleString('en-PK')}
          </strong>
        </div>

        <div className="expenses-strip-divider" aria-hidden="true" />

        <div className="expenses-strip-item">
          <span className="pt-label">Total Entries</span>
          <strong className="expenses-strip-val pt-amount">{expenses.length}</strong>
        </div>
      </div>

      {/* Expenses Table Card */}
      <div className="pt-card expenses-table-card">
        <div className="pt-table-wrap">
          <table className="pt-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Item</th>
                <th className="expenses-col-amount">Amount</th>
                <th>Status</th>
                <th>User</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((exp) => {
                const category = Array.isArray(exp.categories)
                  ? exp.categories[0]?.name
                  : (exp.categories as { name?: string } | null)?.name;
                const item = Array.isArray(exp.expense_items)
                  ? exp.expense_items[0]?.name
                  : (exp.expense_items as { name?: string } | null)?.name;
                const author = Array.isArray(exp.profiles)
                  ? exp.profiles[0]?.full_name
                  : (exp.profiles as { full_name?: string } | null)?.full_name;
                const isSettled = Boolean(exp.is_settled);

                return (
                  <tr
                    key={exp.id}
                    className={isSettled ? 'expense-row is-settled' : 'expense-row is-active'}
                  >
                    <td className="expenses-cell-date pt-amount">{exp.purchase_date}</td>
                    <td>
                      <span className="expenses-category-pill">{category ?? '—'}</span>
                    </td>
                    <td className="expenses-cell-item">
                      <strong>{item ?? '—'}</strong>
                    </td>
                    <td className="expenses-col-amount pt-amount">
                      <strong>{formatRs(Number(exp.amount_rs))}</strong>
                    </td>
                    <td>
                      <span
                        className={
                          isSettled
                            ? 'expenses-status-pill is-settled'
                            : 'expenses-status-pill is-active'
                        }
                      >
                        {isSettled ? 'Settled' : 'Active'}
                      </span>
                    </td>
                    <td className="expenses-cell-author">{author ?? '—'}</td>
                    <td className="expenses-cell-notes">{exp.notes || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function ExpensesPage() {
  return (
    <section className="expenses-page">
      <PageHeader
        title="Foodpanda Expenses"
        description="Purchase ledger and postpaid credit utilization."
        actions={
          <Link href="/dashboard/expenses/new" className="pt-btn pt-btn-primary">
            <PlusCircle size={16} />
            <span>Record Expense</span>
          </Link>
        }
      />

      <Suspense fallback={<LoadingState message="Loading expenses..." />}>
        <ExpensesLedgerBlock />
      </Suspense>
    </section>
  );
}