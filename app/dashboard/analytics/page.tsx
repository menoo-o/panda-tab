import { Suspense } from 'react';
import { connection } from 'next/server';
import { BarChart3 } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import {
  SpendingCharts,
  type CategoryTotal,
  type MonthlyTotal,
  type TopItemStat,
} from '@/features/analytics/components/spending-charts';

async function AnalyticsBlock() {
  await connection();
  const supabase = await createClient();

  const { data: expenses } = await supabase
    .from('expenses')
    .select(`
      amount_rs,
      purchase_date,
      categories ( name ),
      expense_items ( name )
    `)
    .order('purchase_date', { ascending: true });

  const rows = expenses ?? [];

  if (rows.length === 0) {
    return (
      <EmptyState
        icon={BarChart3}
        title="Not enough data for charts yet"
        description="Record Foodpanda purchases to view category and item-level spending analytics."
      />
    );
  }

  const categoryMap = new Map<string, number>();
  const monthMap = new Map<string, number>();
  const itemMap = new Map<string, TopItemStat>();

  for (const row of rows) {
    const rs = Number(row.amount_rs);
    const catName =
      (Array.isArray(row.categories)
        ? row.categories[0]?.name
        : (row.categories as { name?: string } | null)?.name) ?? 'Uncategorized';
    const itemName =
      (Array.isArray(row.expense_items)
        ? row.expense_items[0]?.name
        : (row.expense_items as { name?: string } | null)?.name) ?? 'Unknown Item';

    categoryMap.set(catName, (categoryMap.get(catName) ?? 0) + rs);

    const monthKey = row.purchase_date.slice(0, 7); // YYYY-MM
    monthMap.set(monthKey, (monthMap.get(monthKey) ?? 0) + rs);

    const itemKey = `${catName}::${itemName}`;
    const existing = itemMap.get(itemKey);
    if (existing) {
      existing.count += 1;
      existing.totalRs += rs;
    } else {
      itemMap.set(itemKey, { itemName, categoryName: catName, count: 1, totalRs: rs });
    }
  }

  const byCategory: CategoryTotal[] = Array.from(categoryMap.entries())
    .map(([name, totalRs]) => ({ name, totalRs }))
    .sort((a, b) => b.totalRs - a.totalRs);

  const byMonth: MonthlyTotal[] = Array.from(monthMap.entries()).map(([month, totalRs]) => ({
    month,
    totalRs,
  }));

  const topItems: TopItemStat[] = Array.from(itemMap.values()).sort(
    (a, b) => b.totalRs - a.totalRs
  );

  return <SpendingCharts byCategory={byCategory} byMonth={byMonth} topItems={topItems} />;
}

export default function AnalyticsPage() {
  return (
    <section className="analytics-page">
      <PageHeader
        title="Expense Analytics"
        description="Category breakdowns, top items, and monthly spending trends."
      />

      <Suspense
        fallback={
          <div className="pt-well">
            <p className="text-muted">Loading analytics...</p>
          </div>
        }
      >
        <AnalyticsBlock />
      </Suspense>
    </section>
  );
}