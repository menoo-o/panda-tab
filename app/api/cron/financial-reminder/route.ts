
import { NextRequest, NextResponse } from "next/server";
import {
  sendFinanceEmail,
  verifyEmailConnection,
} from "@/lib/mailer";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  // Ensure the secret is configured
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    console.error("CRON_SECRET is not configured.");

    return NextResponse.json(
      { error: "Server configuration error" },
      { status: 500 }
    );
  }

  // Protect this endpoint
  const authorization = request.headers.get("authorization");

  if (authorization !== `Bearer ${cronSecret}`) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    // Verify Gmail SMTP connection
    await verifyEmailConnection();

    // Send test email to both admins
    await sendFinanceEmail(
      "Test Email - Foodpanda Finance Tracker",
      `
        <h2>Gmail SMTP is working!</h2>
        <p>Your Next.js application can now send emails.</p>
        <p>This is a test notification.</p>
      `
    );

    return NextResponse.json({
      success: true,
      message: "Test email sent to both admins!",
    });
  } catch (error) {
    console.error("Financial reminder email error:", error);

    return NextResponse.json(
      { error: "Email test failed" },
      { status: 500 }
    );
  }
}
