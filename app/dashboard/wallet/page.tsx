import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { PlusCircle, Wallet, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import { formatRs } from '@/lib/currency';
import { getFinancialSummary } from '@/lib/finance-summary';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import './wallet.css';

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
  const shortfallRs = Math.max(0, summary.outstandingRs - summary.walletBalanceRs);

  if (transactions.length === 0) {
    return (
      <EmptyState
        icon={Wallet}
        title="No wallet transactions yet"
        description="Record an HDM funding batch to build up settlement funds."
        action={
          <Link href="/dashboard/wallet/funding" className="pt-btn pt-btn-primary">
            <PlusCircle size={16} />
            <span>Record Funding Batch</span>
          </Link>
        }
      />
    );
  }

  return (
    <div className="pt-stack">
      {/* Wallet Summary Strip */}
      <div className="wallet-summary-strip">
        <div className="wallet-strip-item">
          <span className="pt-label">Money Bank Balance</span>
          <strong className="wallet-strip-val pt-amount">
            Rs. {summary.walletBalanceRs.toLocaleString('en-PK')}
          </strong>
        </div>

        <div className="wallet-strip-divider" aria-hidden="true" />

        <div className="wallet-strip-item">
          <span className="pt-label">Outstanding Bill</span>
          <strong className="wallet-strip-val pt-amount">
            Rs. {summary.outstandingRs.toLocaleString('en-PK')}
          </strong>
        </div>

        <div className="wallet-strip-divider" aria-hidden="true" />

        <div className="wallet-strip-item">
          <span className="pt-label">Coverage Status</span>
          {shortfallRs === 0 ? (
            <span className="pt-badge pt-badge-clear">Fully Covered</span>
          ) : (
            <span className="pt-badge pt-badge-shortfall pt-amount">
              Shortfall: Rs. {shortfallRs.toLocaleString('en-PK')}
            </span>
          )}
        </div>
      </div>

      {/* Wallet Transactions Table Card */}
      <div className="pt-card wallet-table-card">
        <div className="pt-table-wrap">
          <table className="pt-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Source</th>
                <th className="wallet-col-amount">Amount</th>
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
                    <td className="wallet-cell-date pt-amount">
                      {new Date(tx.created_at).toLocaleDateString('en-PK')}
                    </td>
                    <td>
                      <span
                        className={`pt-badge ${
                          isFunding ? 'pt-badge-clear' : 'pt-badge-oxblood'
                        }`}
                      >
                        {isFunding ? (
                          <>
                            <ArrowDownLeft size={13} /> HDM Funding
                          </>
                        ) : (
                          <>
                            <ArrowUpRight size={13} /> Bill Settlement
                          </>
                        )}
                      </span>
                    </td>
                    <td className="wallet-cell-source">{tx.source}</td>
                    <td
                      className={`wallet-col-amount pt-amount ${
                        isFunding ? 'is-credit' : 'is-debit'
                      }`}
                    >
                      <strong>
                        {isFunding ? '+' : '-'} {formatRs(tx.amount_paisa)}
                      </strong>
                    </td>
                    <td className="wallet-cell-author">{author ?? '—'}</td>
                    <td className="wallet-cell-notes">{tx.notes || '—'}</td>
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

export default function WalletPage() {
  return (
    <section className="wallet-page">
      <PageHeader
        title="Money Bank"
        description="Dedicated internal wallet exclusively for Foodpanda bill settlements."
        actions={
          <Link href="/dashboard/wallet/funding" className="pt-btn pt-btn-primary">
            <PlusCircle size={16} />
            <span>Record HDM Funding</span>
          </Link>
        }
      />

      <Suspense
        fallback={
          <div className="pt-well">
            <p className="text-muted">Loading Money Bank transactions...</p>
          </div>
        }
      >
        <WalletLedgerBlock />
      </Suspense>
    </section>
  );
}