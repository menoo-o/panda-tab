'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/utils/supabase/server';

const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name must be at least 2 characters').max(80),
});

const itemSchema = z.object({
  categoryId: z.uuid('Select a valid category'),
  name: z.string().trim().min(2, 'Item name must be at least 2 characters').max(80),
});
export async function createCategoryAction(raw: { name: string }) {
  const parsed = categorySchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid category name' };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('rpc_create_category', {
    p_name: parsed.data.name,
  });

  if (error || !data) {
    return { success: false, error: error?.message ?? 'Failed to add category' };
  }

  revalidatePath('/dashboard', 'layout');
  return { success: true };
}

export async function toggleCategoryActiveAction(id: string, isActive: boolean) {
  const supabase = await createClient();
  const { error } = await supabase.rpc('rpc_toggle_category', {
    p_id: id,
    p_is_active: isActive,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath('/dashboard', 'layout');
  return { success: true };
}

export async function createExpenseItemAction(raw: { categoryId: string; name: string }) {
  const parsed = itemSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid item details' };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('rpc_create_expense_item', {
    p_category_id: parsed.data.categoryId,
    p_name: parsed.data.name,
  });

  if (error || !data) {
    return { success: false, error: error?.message ?? 'Failed to add item' };
  }

  revalidatePath('/dashboard', 'layout');
  return { success: true };
}

export async function toggleItemActiveAction(id: string, isActive: boolean) {
  const supabase = await createClient();
  const { error } = await supabase.rpc('rpc_toggle_expense_item', {
    p_id: id,
    p_is_active: isActive,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath('/dashboard', 'layout');
  return { success: true };
}
export async function updateCreditLimitAction(newLimitRs: number) {
  if (!Number.isInteger(newLimitRs) || newLimitRs <= 0) {
    return { success: false, error: 'Credit limit must be a positive whole number in Rs.' };
  }

  const supabase = await createClient();

  const [expensesRes, settlementsRes] = await Promise.all([
    supabase.from('expenses').select('amount_rs'),
    supabase.from('settlements').select('amount_rs'),
  ]);

  const totalExp = (expensesRes.data ?? []).reduce((s, r) => s + Number(r.amount_rs), 0);
  const totalSet = (settlementsRes.data ?? []).reduce((s, r) => s + Number(r.amount_rs), 0);
  const outstandingRs = Math.max(0, totalExp - totalSet);

  if (newLimitRs < outstandingRs) {
    return {
      success: false,
      error: `New limit cannot be less than current outstanding balance (Rs. ${outstandingRs.toLocaleString()}).`,
    };
  }

  const { error } = await supabase
    .from('app_settings')
    .update({
      credit_limit_rs: newLimitRs,
      updated_at: new Date().toISOString(),
    })
    .eq('singleton', true);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath('/dashboard', 'layout');
  return { success: true };
}