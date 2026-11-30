import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { PlusCircle, Receipt } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import { formatRs } from '@/lib/currency';
import { getFinancialSummary } from '@/lib/finance-summary';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';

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
        created_at,
        categories ( name ),
        expense_items ( name ),
        profiles ( full_name )
      `)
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
          <Link href="/dashboard/expenses/new" className="btn-primary">
            Record First Expense
          </Link>
        }
      />
    );
  }

  return (
    <div className="stack">
      <div className="summary-strip">
        <span>
          Outstanding Balance: <strong>Rs. {summary.outstandingRs.toLocaleString()}</strong>
        </span>
        <span>
          Available Credit: <strong>Rs. {summary.availableCreditRs.toLocaleString()}</strong>
        </span>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Category</th>
              <th>Item</th>
              <th>Amount</th>
              <th>Recorded By</th>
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

              return (
                <tr key={exp.id}>
                  <td>{exp.purchase_date}</td>
                  <td>{category ?? '—'}</td>
                  <td>
                    <strong>{item ?? '—'}</strong>
                  </td>
                  <td>{formatRs(Number(exp.amount_rs))}</td>
                  <td>{author ?? '—'}</td>
                  <td>{exp.notes || '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function ExpensesPage() {
  return (
    <section>
      <PageHeader
        title="Foodpanda Expenses"
        description="Purchase ledger and postpaid credit utilization."
        actions={
          <Link href="/dashboard/expenses/new" className="btn-primary">
            <PlusCircle size={16} />
            <span>Record Expense</span>
          </Link>
        }
      />

      <Suspense fallback={<p>Loading expenses...</p>}>
        <ExpensesLedgerBlock />
      </Suspense>
    </section>
  );
}