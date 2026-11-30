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