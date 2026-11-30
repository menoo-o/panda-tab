import { Suspense } from 'react';
import { connection } from 'next/server';
import { CheckCircle2 } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import { formatRs } from '@/lib/currency';
import { getFinancialSummary } from '@/lib/finance-summary';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { SettleBillPanel } from '@/features/settlements/components/settle-bill-panel';

async function SettlementsBlock() {
  await connection();
  const supabase = await createClient();

  const [summary, settlementsRes] = await Promise.all([
    getFinancialSummary(),
    supabase
      .from('settlements')
      .select(`
        id,
        amount_paisa,
        settled_at,
        notes,
        profiles ( full_name )
      `)
      .order('settled_at', { ascending: false }),
  ]);

  const settlements = settlementsRes.data ?? [];

  return (
    <div className="stack">
      <SettleBillPanel
        outstandingRs={summary.outstandingRs}
        walletBalanceRs={summary.walletBalanceRs}
        canSettle={summary.canSettle}
      />

      {settlements.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No settlements recorded yet"
          description="Completed full-bill settlements will appear here in chronological order."
        />
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Settled Date</th>
                <th>Amount Settled</th>
                <th>Confirmed By</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {settlements.map((s) => {
                const author = Array.isArray(s.profiles)
                  ? s.profiles[0]?.full_name
                  : (s.profiles as { full_name?: string } | null)?.full_name;

                return (
                  <tr key={s.id}>
                    <td>{new Date(s.settled_at).toLocaleDateString('en-PK')}</td>
                    <td>
                      <strong>{formatRs(s.amount_paisa)}</strong>
                    </td>
                    <td>{author ?? '—'}</td>
                    <td>{s.notes || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function SettlementsPage() {
  return (
    <section>
      <PageHeader
        title="Bill Settlements"
        description="Full-bill Foodpanda settlements from the Money Bank."
      />

      <Suspense fallback={<p>Loading settlements...</p>}>
        <SettlementsBlock />
      </Suspense>
    </section>
  );
}