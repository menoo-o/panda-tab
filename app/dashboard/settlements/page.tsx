import { Suspense } from 'react';
import { connection } from 'next/server';
import { CheckCircle2 } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import { formatRs } from '@/lib/currency';
import { getFinancialSummary } from '@/lib/finance-summary';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { SettleBillPanel } from '@/features/settlements/components/settle-bill-panel';
import './settlements.css';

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
    <div className="pt-stack">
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
        <div className="pt-card settlements-table-card">
          <div className="pt-row-between settlements-table-header">
            <div>
              <h3>Settlement History</h3>
              <p className="settlements-table-sub">
                Archived full-bill Foodpanda postpaid clearances
              </p>
            </div>
            <span className="pt-badge pt-badge-clear pt-amount">
              {settlements.length} {settlements.length === 1 ? 'Settlement' : 'Settlements'}
            </span>
          </div>

          <div className="pt-table-wrap">
            <table className="pt-table">
              <thead>
                <tr>
                  <th>Settled Date</th>
                  <th className="settlements-col-amount">Amount Settled</th>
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
                      <td className="settlements-cell-date pt-amount">
                        {new Date(s.settled_at).toLocaleDateString('en-PK')}
                      </td>
                      <td className="settlements-col-amount pt-amount">
                        <strong>{formatRs(s.amount_paisa)}</strong>
                      </td>
                      <td className="settlements-cell-author">{author ?? '—'}</td>
                      <td className="settlements-cell-notes">{s.notes || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SettlementsPage() {
  return (
    <section className="settlements-page">
      <PageHeader
        title="Bill Settlements"
        description="Full-bill Foodpanda settlements from the Money Bank."
      />

      <Suspense
        fallback={
          <div className="pt-well">
            <p className="text-muted">Loading settlements...</p>
          </div>
        }
      >
        <SettlementsBlock />
      </Suspense>
    </section>
  );
}