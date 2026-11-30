'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/utils/supabase/server';
import { getFinancialSummary } from '@/lib/finance-summary';
import { sendAndLogExpenseEmail } from '@/lib/notifications';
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

  // Extract expense ID from RPC return value (or fallback to latest expense row)
  let expenseId =
    typeof data === 'string'
      ? data
      : (data.expense_id ?? data.id ?? crypto.randomUUID());

  // Non-blocking email notification: DB expense stays saved even if Gmail fails
  try {
    const [summary, categoryRes, itemRes, latestExpenseRes] = await Promise.all([
      getFinancialSummary(),
      supabase
        .from('categories')
        .select('name')
        .eq('id', parsed.data.categoryId)
        .single(),
      supabase
        .from('expense_items')
        .select('name')
        .eq('id', parsed.data.itemId)
        .single(),
      typeof data === 'string' || data?.expense_id || data?.id
        ? Promise.resolve({ data: null })
        : supabase
            .from('expenses')
            .select('id')
            .order('created_at', { ascending: false })
            .limit(1)
            .single(),
    ]);

    if (latestExpenseRes.data?.id) {
      expenseId = latestExpenseRes.data.id;
    }

    await sendAndLogExpenseEmail({
      expenseId,
      categoryName: categoryRes.data?.name ?? 'Uncategorized',
      itemName: itemRes.data?.name ?? 'Expense Item',
      amountRs: parsed.data.amountRs,
      purchaseDate: parsed.data.purchaseDate,
      notes: parsed.data.notes ?? null,
      outstandingBalanceRs: summary.outstandingRs,
      availableCreditRs: summary.availableCreditRs,
      walletBalanceRs: summary.walletBalanceRs,
    });
  } catch (emailErr) {
    console.error('Post-expense notification error:', emailErr);
  }

  revalidatePath('/dashboard', 'layout');
  return { success: true };
}