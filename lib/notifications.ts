import { createClient } from "@supabase/supabase-js";
import { sendFinanceEmail } from "@/lib/mailer";

const CREDIT_LIMIT = 20000;

// Server-side Supabase client (bypasses RLS for server logging if using secret key)
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

function getPakistanCycleMonth(): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}`;
}

export async function sendAndLogExpenseEmail(params: {
  expenseId: string;
  categoryName: string;
  itemName: string;
  amountRs: number;
  purchaseDate: string;
  notes?: string | null;
  outstandingBalanceRs: number;
  availableCreditRs: number;
  walletBalanceRs: number;
}) {
  const {
    expenseId,
    categoryName,
    itemName,
    amountRs,
    purchaseDate,
    notes,
    outstandingBalanceRs,
    availableCreditRs,
    walletBalanceRs,
  } = params;

  const cycleMonth = getPakistanCycleMonth();
  const runKey = `expense-${expenseId}`;
  const shortfallRs = Math.max(0, outstandingBalanceRs - walletBalanceRs);

  const subject = `Expense Recorded: Rs. ${amountRs.toLocaleString("en-PK")} — ${itemName} (${categoryName})`;
  const html = `
    <h2>Foodpanda Postpaid Expense Recorded</h2>
    <p>A new purchase has been added to the PandaTab ledger.</p>
    <p><b>Item:</b> ${itemName} (${categoryName})</p>
    <p><b>Amount:</b> Rs. ${amountRs.toLocaleString("en-PK")}</p>
    <p><b>Purchase date:</b> ${purchaseDate}</p>
    ${notes ? `<p><b>Notes:</b> ${notes}</p>` : ""}
    <hr />
    <p><b>New outstanding balance:</b> Rs. ${outstandingBalanceRs.toLocaleString("en-PK")}</p>
    <p><b>Remaining available credit:</b> Rs. ${availableCreditRs.toLocaleString("en-PK")}</p>
    <p><b>Money Bank balance:</b> Rs. ${walletBalanceRs.toLocaleString("en-PK")}</p>
    <p><b>Current shortfall:</b> Rs. ${shortfallRs.toLocaleString("en-PK")}</p>
    <p style="margin: 20px 0;">
          <a
            href="https://panda-tab.vercel.app/dashboard/expenses"
            target="_blank"
            rel="noopener noreferrer"
            style="display: inline-block; padding: 10px 20px; background-color: #7A1B2D; color: #FAF7F2; text-decoration: none; font-weight: 700; border-radius: 999px;"
          >
            View Expenses & Ledger →
          </a>
        </p>
        <p style="font-size: 12px; color: #5C4F52;">
          Direct link: <a href="https://panda-tab.vercel.app/dashboard/expenses">https://panda-tab.vercel.app/dashboard/expenses</a>
        </p>
    <p>Foodpanda Finance Tracker</p>

  `;

  // 1. Insert pending log row (idempotent via unique runKey)
  const { error: insertError } = await supabaseAdmin
    .from("notification_logs")
    .insert({
      notification_type: "expense",
      cycle_month: cycleMonth,
      run_key: runKey,
      outstanding_balance_rs: outstandingBalanceRs,
      wallet_balance_rs: walletBalanceRs,
      shortfall_rs: shortfallRs,
      email_status: "pending",
    });

  if (insertError) {
    console.error("Failed to create expense notification log:", insertError);
  }

  // 2. Send Gmail SMTP email and update log status
  try {
    await sendFinanceEmail(subject, html);

    await supabaseAdmin
      .from("notification_logs")
      .update({
        email_status: "sent",
        sent_at: new Date().toISOString(),
        error_message: null,
      })
      .eq("run_key", runKey);
  } catch (emailError) {
    console.error("Expense email failed:", emailError);

    await supabaseAdmin
      .from("notification_logs")
      .update({
        email_status: "failed",
        error_message: String(emailError),
      })
      .eq("run_key", runKey);
  }
}

export async function sendAndLogSettlementEmail(params: {
  settlementId: string;
  settledAmountRs: number;
  walletBalanceRs: number;
}) {
  const { settlementId, settledAmountRs, walletBalanceRs } = params;
  const cycleMonth = getPakistanCycleMonth();
  const runKey = `settled-${settlementId}`;

  const subject = `Settlement Confirmed: Rs. ${settledAmountRs.toLocaleString("en-PK")} Paid — Limit Restored`;
  const html = `
    <h2>Bill Settled Successfully</h2>
    <p>A Foodpanda Postpaid settlement has been recorded on PandaTab.</p>
    <p><b>Settled amount:</b> Rs. ${settledAmountRs.toLocaleString("en-PK")}</p>
    <p><b>Remaining Money Bank balance:</b> Rs. ${walletBalanceRs.toLocaleString("en-PK")}</p>
    <p><b>Outstanding balance:</b> Rs. 0</p>
    <p><b>Restored credit limit:</b> Rs. ${CREDIT_LIMIT.toLocaleString("en-PK")}</p>
    <p>PandaTab Finance Tracker</p>
  `;

  // 1. Insert pending log row (idempotent via unique runKey)
  const { error: insertError } = await supabaseAdmin
    .from("notification_logs")
    .insert({
      notification_type: "settled",
      cycle_month: cycleMonth,
      run_key: runKey,
      outstanding_balance_rs: 0,
      wallet_balance_rs: walletBalanceRs,
      shortfall_rs: 0,
      email_status: "pending",
    });

  if (insertError) {
    console.error("Failed to create settlement notification log:", insertError);
  }

  // 2. Send Gmail SMTP email and update log status
  try {
    await sendFinanceEmail(subject, html);

    await supabaseAdmin
      .from("notification_logs")
      .update({
        email_status: "sent",
        sent_at: new Date().toISOString(),
        error_message: null,
      })
      .eq("run_key", runKey);
  } catch (emailError) {
    console.error("Settlement email failed:", emailError);

    await supabaseAdmin
      .from("notification_logs")
      .update({
        email_status: "failed",
        error_message: String(emailError),
      })
      .eq("run_key", runKey);
  }
}