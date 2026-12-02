//mukhtr/app/api/cron/financial-reminder/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendFinanceEmail } from "@/lib/mailer";
export { GET as POST };


export const maxDuration = 30;

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

const CREDIT_LIMIT = 20000;

function getPakistanTime() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());

  return Object.fromEntries(
    parts.map(p => [p.type, p.value])
  ) as Record<string, string>;
}

function isLastDay(year: number, month: number, day: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate() === day;
}

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;

  if (
    !secret ||
    request.headers.get("authorization") !== `Bearer ${secret}`
  ) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const time = getPakistanTime();

    const year = Number(time.year);
    const month = Number(time.month);
    const day = Number(time.day);
    const hour = Number(time.hour);

  if (day < 26) {
    return NextResponse.json({
      success: true,
      notification: "outside_schedule",
    });
  }

  const cycleMonth = `${time.year}-${time.month}`;
  const date = `${time.year}-${time.month}-${time.day}`;
  const slot = hour < 14 ? "morning" : "evening";
  const lastDay = isLastDay(year, month, day);

    const { data: summary, error } = await supabase
      .from("financial_summary")
      .select(`
        available_credit_rs,
        wallet_balance_rs,
        outstanding_balance_rs,
        is_settlement_eligible
      `)
      .single();

    if (error || !summary) {
      throw error ?? new Error("Financial summary not found");
    }

    const available = Number(summary.available_credit_rs);
    const wallet = Number(summary.wallet_balance_rs);
    const outstanding = Number(summary.outstanding_balance_rs);
    const eligible = summary.is_settlement_eligible;

    if (
      !Number.isFinite(available) ||
      !Number.isFinite(wallet) ||
      !Number.isFinite(outstanding) ||
      typeof eligible !== "boolean"
    ) {
      throw new Error("Invalid financial summary data");
    }

    const hasDebt =
      available < CREDIT_LIMIT && outstanding > 0;

    let type: string | null = null;
    let subject = "";
    let html = "";
    let shortfall: number | null = null;

    if (hasDebt && !eligible) {
      type = "shortfall";
      shortfall = Math.max(0, outstanding - wallet);

      subject = "Action Required: Foodpanda Account Top-up Needed";

      html = `
        <h2>Account Top-up Required</h2>
        <p>Your Foodpanda account has an outstanding balance,
        but currently does not meet the settlement eligibility requirement.</p>
        <p><b>Outstanding balance:</b> Rs. ${outstanding.toLocaleString("en-PK")}</p>
        <p><b>Wallet balance:</b> Rs. ${wallet.toLocaleString("en-PK")}</p>
        <p><b>Estimated shortfall:</b> Rs. ${shortfall.toLocaleString("en-PK")}</p>
        <p>Please top up your account to make settlement possible.</p>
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

    } else if (hasDebt && eligible) {
      type = "ready_to_settle";

      subject = "Settlement Pending: Foodpanda Bill Ready to Settle";

      html = `
        <h2>Your Settlement Is Ready</h2>
        <p>Your account is eligible for settlement, but the outstanding bill
        has not yet been cleared.</p>
        <p><b>Outstanding balance:</b> Rs. ${outstanding.toLocaleString("en-PK")}</p>
        <p><b>Wallet balance:</b> Rs. ${wallet.toLocaleString("en-PK")}</p>
        <p>Please log in to Panda Tab and click
        <b>Settle Bill</b> to restore your credit limit.</p>
        <p>Foodpanda Finance Tracker</p>
      `;

    } else if (!hasDebt && lastDay) {
      type = "all_clear";

      subject = "Monthly Finance Update: All Clear!";

      html = `
        <h2>All Clear!</h2>
        <p>Your Foodpanda account has no outstanding debt
        for this monthly cycle.</p>
        <p><b>Credit limit:</b> Rs. ${CREDIT_LIMIT.toLocaleString("en-PK")}</p>
        <p><b>Outstanding balance:</b> Rs. 0</p>
        <p>No pending settlement action is required.</p>
        <p>Foodpanda Finance Tracker</p>
      `;
    }

    if (!type) {
      return NextResponse.json({
        success: true,
        notification: "no_action",
      });
    }

    const runKey = type === "all_clear"
      ? `all_clear-${cycleMonth}`
      : `${type}-${date}-${slot}`;

    const { data: existing, error: logReadError } = await supabase
      .from("notification_logs")
      .select("id, email_status")
      .eq("run_key", runKey)
      .maybeSingle();

    if (logReadError) throw logReadError;

    if (
      existing &&
      ["sent", "pending"].includes(existing.email_status)
    ) {
      return NextResponse.json({
        success: true,
        notification: "already_sent_or_processing",
        runKey,
      });
    }

    if (existing) {
      const { error: updateError } = await supabase
        .from("notification_logs")
        .update({
          email_status: "pending",
          error_message: null,
        })
        .eq("id", existing.id);

      if (updateError) throw updateError;

    } else {
      const { error: insertError } = await supabase
        .from("notification_logs")
        .insert({
          notification_type: type,
          cycle_month: cycleMonth,
          run_key: runKey,
          outstanding_balance_rs: outstanding,
          wallet_balance_rs: wallet,
          shortfall_rs: shortfall,
          email_status: "pending",
        });

      if (insertError) throw insertError;
    }

    try {
      await sendFinanceEmail(subject, html);

      const { error: sentError } = await supabase
        .from("notification_logs")
        .update({
          email_status: "sent",
          sent_at: new Date().toISOString(),
          error_message: null,
        })
        .eq("run_key", runKey);

      if (sentError) throw sentError;

    } catch (emailError) {
      await supabase
        .from("notification_logs")
        .update({
          email_status: "failed",
          error_message: String(emailError),
        })
        .eq("run_key", runKey);

      throw emailError;
    }

    return NextResponse.json({
      success: true,
      notification: type,
      date,
      slot,
    });

  } catch (error) {
    console.error("Financial automation error:", error);

    return NextResponse.json(
      { error: "Financial automation failed" },
      { status: 500 }
    );
  }
}
