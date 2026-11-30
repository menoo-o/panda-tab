//mukhtr/features/wallet/actions.ts
'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/utils/supabase/server';
import { createFundingSchema, type CreateFundingInput } from './schemas/funding-schema';

export async function recordFundingAction(rawInput: CreateFundingInput) {
  const parsed = createFundingSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Invalid funding details',
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('rpc_record_funding', {
    p_amount_rs: parsed.data.amountRs,
    p_source: parsed.data.source,
    p_notes: parsed.data.notes ?? null,
  });

  if (error || !data) {
    return {
      success: false,
      error: error?.message ?? 'Failed to record HDM funding',
    };
  }

  revalidatePath('/dashboard', 'layout');
  return { success: true };
}