import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { ArrowLeft } from 'lucide-react';
import { getFinancialSummary } from '@/lib/finance-summary';
import { PageHeader } from '@/components/shared/page-header';
import { FundingForm } from '@/features/wallet/components/funding-form';

async function FundingFormBlock() {
  await connection();
  const summary = await getFinancialSummary();
  return <FundingForm currentWalletRs={summary.walletBalanceRs} />;
}

export default function RecordFundingPage() {
  return (
    <section>
      <PageHeader
        title="Record HDM Funding Batch"
        description="Add incoming funds released by HDM into the Money Bank."
        actions={
          <Link href="/dashboard/wallet" className="btn-ghost">
            <ArrowLeft size={16} />
            <span>Back to Money Bank</span>
          </Link>
        }
      />

      <div className="card">
        <Suspense fallback={<p>Loading funding form...</p>}>
          <FundingFormBlock />
        </Suspense>
      </div>
    </section>
  );
}