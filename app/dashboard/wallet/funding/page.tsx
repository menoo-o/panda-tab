import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { ArrowLeft } from 'lucide-react';
import { getFinancialSummary } from '@/lib/finance-summary';
import { PageHeader } from '@/components/shared/page-header';
import { FundingForm } from '@/features/wallet/components/funding-form';
import '../wallet.css';

async function FundingFormBlock() {
  await connection();
  const summary = await getFinancialSummary();
  return <FundingForm currentWalletRs={summary.walletBalanceRs} />;
}

export default function RecordFundingPage() {
  return (
    <section className="wallet-page">
      <PageHeader
        title="Record HDM Funding Batch"
        description="Add incoming funds released by HDM into the Money Bank."
        actions={
          <Link href="/dashboard/wallet" className="pt-btn pt-btn-secondary">
            <ArrowLeft size={16} />
            <span>Back to Money Bank</span>
          </Link>
        }
      />

      <div className="wallet-form-shell">
        <div className="pt-card">
          <Suspense
            fallback={
              <div className="pt-well">
                <p className="text-muted">Loading funding form...</p>
              </div>
            }
          >
            <FundingFormBlock />
          </Suspense>
        </div>
      </div>
    </section>
  );
}