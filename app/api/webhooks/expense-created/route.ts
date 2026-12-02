import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { sendAndLogExpenseEmail } from '@/lib/notifications';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

export async function POST(req: Request) {
  const secret = req.headers.get('x-webhook-secret');
  if (secret !== process.env.INTERNAL_WEBHOOK_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const record = await req.json();

  const [summaryRes, categoryRes, itemRes] = await Promise.all([
    supabaseAdmin.from('financial_summary').select('*').single(),
    supabaseAdmin.from('categories').select('name').eq('id', record.category_id).single(),
    supabaseAdmin.from('expense_items').select('name').eq('id', record.item_id).single(),
  ]);

  const summary = summaryRes.data;
  const creditLimit = Number(summary?.credit_limit_rs ?? 20000);
  const outstandingRs = Number(summary?.outstanding_rs ?? 0);
  const walletBalanceRs = Number(summary?.wallet_balance_rs ?? 0);
  const availableCreditRs = Math.max(0, creditLimit - outstandingRs);

  await sendAndLogExpenseEmail({
    expenseId: record.id,
    categoryName: categoryRes.data?.name ?? 'Uncategorized',
    itemName: itemRes.data?.name ?? 'Expense Item',
    amountRs: Number(record.amount_rs),
    purchaseDate: record.purchase_date,
    notes: record.notes ?? null,
    outstandingBalanceRs: outstandingRs,
    availableCreditRs,
    walletBalanceRs,
  });

  return NextResponse.json({ ok: true });
}