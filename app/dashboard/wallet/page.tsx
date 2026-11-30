import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { PlusCircle, Wallet } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import { formatRs } from '@/lib/currency';
import { getFinancialSummary } from '@/lib/finance-summary';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';

async function WalletLedgerBlock() {
  await connection();
  const supabase = await createClient();

  const [summary, txRes] = await Promise.all([
    getFinancialSummary(),
    supabase
      .from('wallet_transactions')
      .select(`
        id,
        transaction_type,
        amount_paisa,
        source,
        notes,
        created_at,
        profiles ( full_name )
      `)
      .order('created_at', { ascending: false }),
  ]);

  const transactions = txRes.data ?? [];

  if (transactions.length === 0) {
    return (
      <EmptyState
        icon={Wallet}
        title="No wallet transactions yet"
        description="Record an HDM funding batch to build up settlement funds."
        action={
          <Link href="/dashboard/wallet/funding" className="btn-primary">
            Record Funding Batch
          </Link>
        }
      />
    );
  }

  return (
    <div className="stack">
      <div className="summary-strip">
        <span>
          Current Money Bank Balance: <strong>Rs. {summary.walletBalanceRs.toLocaleString()}</strong>
        </span>
        <span>
          Outstanding Bill: <strong>Rs. {summary.outstandingRs.toLocaleString()}</strong>
        </span>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Source</th>
              <th>Amount</th>
              <th>Recorded By</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => {
              const author = Array.isArray(tx.profiles)
                ? tx.profiles[0]?.full_name
                : (tx.profiles as { full_name?: string } | null)?.full_name;
              const isFunding = tx.transaction_type === 'funding';

              return (
                <tr key={tx.id}>
                  <td>{new Date(tx.created_at).toLocaleDateString('en-PK')}</td>
                  <td>{isFunding ? 'HDM Funding' : 'Bill Settlement'}</td>
                  <td>{tx.source}</td>
                  <td>
                    <strong>
                      {isFunding ? '+' : '-'} {formatRs(tx.amount_paisa)}
                    </strong>
                  </td>
                  <td>{author ?? '—'}</td>
                  <td>{tx.notes || '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function WalletPage() {
  return (
    <section>
      <PageHeader
        title="Money Bank"
        description="Dedicated internal wallet exclusively for Foodpanda bill settlements."
        actions={
          <Link href="/dashboard/wallet/funding" className="btn-primary">
            <PlusCircle size={16} />
            <span>Record HDM Funding</span>
          </Link>
        }
      />

      <Suspense fallback={<p>Loading Money Bank transactions...</p>}>
        <WalletLedgerBlock />
      </Suspense>
    </section>
  );
}