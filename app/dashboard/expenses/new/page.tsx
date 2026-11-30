import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { ArrowLeft } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import { getFinancialSummary } from '@/lib/finance-summary';
import { PageHeader } from '@/components/shared/page-header';
import { ExpenseForm } from '@/features/expenses/components/expense-form';

async function NewExpensePageBlock() {
  await connection(); // Defers Supabase & Date.now() to request time

  const supabase = await createClient();

  const [summary, categoriesRes, itemsRes] = await Promise.all([
    getFinancialSummary(),
    supabase.from('categories').select('id, name').eq('is_active', true).order('name'),
    supabase.from('expense_items').select('id, category_id, name').eq('is_active', true).order('name'),
  ]);

  return (
    <ExpenseForm
      categories={categoriesRes.data ?? []}
      items={itemsRes.data ?? []}
      availableCreditRs={summary.availableCreditRs}
    />
  );
}

export default function NewExpensePage() {
  return (
    <section>
      <PageHeader
        title="Record Foodpanda Expense"
        description="Deducts from your available Foodpanda Postpaid credit limit."
        actions={
          <Link href="/dashboard/expenses" className="btn-ghost">
            <ArrowLeft size={16} />
            <span>Back to Expenses</span>
          </Link>
        }
      />

      <div className="card">
        <Suspense fallback={<p>Loading expense form...</p>}>
          <NewExpensePageBlock />
        </Suspense>
      </div>
    </section>
  );
}