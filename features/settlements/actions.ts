'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/utils/supabase/server';
import { sendAndLogSettlementEmail } from '@/lib/notifications';
import { settleBillSchema, type SettleBillInput } from './components/schemas/settlement-schema';

export async function settleBillAction(rawInput: SettleBillInput) {
  const parsed = settleBillSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Invalid settlement notes',
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('rpc_settle_bill', {
    p_notes: parsed.data.notes ?? null,
  });

  if (error || !data) {
    return {
      success: false,
      error: error?.message ?? 'Failed to settle bill',
    };
  }

  // Extract settled values from RPC payload (or read latest row if RPC returns only a UUID)
  let settlementId =
    typeof data === 'string'
      ? data
      : (data.settlement_id ?? data.id ?? crypto.randomUUID());
  let settledAmountRs = Number(data?.settled_amount_rs ?? 0);
  let walletBalanceRs = Number(data?.wallet_balance_rs ?? 0);

  if (!settledAmountRs) {
    const [{ data: latestSettlement }, { data: summary }] = await Promise.all([
      supabase
        .from('settlements')
        .select('id, amount_rs')
        .order('created_at', { ascending: false })
        .limit(1)
        .single(),
      supabase
        .from('financial_summary')
        .select('wallet_balance_rs')
        .single(),
    ]);

    if (latestSettlement) {
      settlementId = latestSettlement.id;
      settledAmountRs = Number(latestSettlement.amount_rs);
    }
    if (summary) {
      walletBalanceRs = Number(summary.wallet_balance_rs);
    }
  }

  // Non-blocking email notification: DB settlement stays successful even if Gmail fails
  try {
    await sendAndLogSettlementEmail({
      settlementId,
      settledAmountRs,
      walletBalanceRs,
    });
  } catch (emailErr) {
    console.error('Post-settlement notification error:', emailErr);
  }

  revalidatePath('/dashboard', 'layout');
  return { success: true };
}