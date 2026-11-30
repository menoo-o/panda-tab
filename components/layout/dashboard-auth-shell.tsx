import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { getFinancialSummary } from '@/lib/finance-summary';
import { signOutAction } from '@/features/auth/actions';
import { DashboardShell } from './dashboard-shell';

export async function DashboardAuthShell({
  children,
}: {
  children: ReactNode;
}) {
  await connection(); // Marks everything after this line as request-time inside <Suspense>

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role')
    .eq('id', user.id)
    .single();

  if (!profile) {
    redirect('/login?error=unauthorized');
  }

  const summary = await getFinancialSummary();

  return (
    <DashboardShell
      userName={profile.full_name}
      availableCreditPkr={summary.availableCreditRs}
      walletBalancePkr={summary.walletBalanceRs}
      isSettlementEligible={summary.canSettle}
      onSignOut={signOutAction}
    >
      {children}
    </DashboardShell>
  );
}