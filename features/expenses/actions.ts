'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/utils/supabase/server';
import { createExpenseSchema, type CreateExpenseInput } from './schemas/expense-schema';

export interface ActionResult {
  success: boolean;
  error?: string;
}

export async function recordExpenseAction(rawInput: CreateExpenseInput): Promise<ActionResult> {
  const parsed = createExpenseSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Invalid expense details',
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('rpc_record_expense', {
    p_category_id: parsed.data.categoryId,
    p_item_id: parsed.data.itemId,
    p_amount_rs: parsed.data.amountRs,
    p_purchase_date: parsed.data.purchaseDate,
    p_notes: parsed.data.notes ?? null,
  });

  if (error || !data) {
    return {
      success: false,
      error: error?.message ?? 'Failed to record expense',
    };
  }

  revalidatePath('/dashboard', 'layout');
  return { success: true };
}