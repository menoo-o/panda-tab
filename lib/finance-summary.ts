import { createClient } from '@/utils/supabase/server';

export interface FinancialSummary {
  creditLimitRs: number;
  outstandingRs: number;
  availableCreditRs: number;
  walletBalanceRs: number;
  canSettle: boolean;
}

export async function getFinancialSummary(): Promise<FinancialSummary> {
  const supabase = await createClient();

  const [settingsRes, expensesRes, settlementsRes, walletRes] = await Promise.all([
    supabase.from('app_settings').select('credit_limit_rs').eq('singleton', true).maybeSingle(),
    supabase.from('expenses').select('amount_rs'),
    supabase.from('settlements').select('amount_rs'),
    supabase.from('wallet_transactions').select('transaction_type, amount_rs'),
  ]);

  const creditLimitRs = Number(settingsRes.data?.credit_limit_rs ?? 20000);

  const totalExpensesRs = (expensesRes.data ?? []).reduce(
    (sum, row) => sum + Number(row.amount_rs ?? 0),
    0
  );

  const totalSettledRs = (settlementsRes.data ?? []).reduce(
    (sum, row) => sum + Number(row.amount_rs ?? 0),
    0
  );

  const outstandingRs = Math.max(0, totalExpensesRs - totalSettledRs);
  const availableCreditRs = Math.max(0, creditLimitRs - outstandingRs);

  const walletBalanceRs = (walletRes.data ?? []).reduce((sum, row) => {
    const amt = Number(row.amount_rs ?? 0);
    return row.transaction_type === 'funding' ? sum + amt : sum - amt;
  }, 0);

  const canSettle = outstandingRs > 0 && walletBalanceRs >= outstandingRs;

  return {
    creditLimitRs,
    outstandingRs,
    availableCreditRs,
    walletBalanceRs,
    canSettle,
  };
}