'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/utils/supabase/server';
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

  revalidatePath('/dashboard', 'layout');
  return { success: true };
}