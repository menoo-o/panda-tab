// //api/cron/financial-reminder/route.ts
// import { NextRequest, NextResponse } from "next/server";
// import { sendFinanceEmail, verifyEmailConnection } from "@/lib/mailer";

// export const runtime = "nodejs";

// export async function GET(request: NextRequest) {
//   if (
//     request.headers.get("authorization") !==
//     `Bearer ${process.env.CRON_SECRET}`
//   ) {
//     return NextResponse.json(
//       { error: "Unauthorized" },
//       { status: 401 }
//     );
//   }

//   try {
//     await verifyEmailConnection();

//     await sendFinanceEmail(
//       "Test Email - Foodpanda Finance Tracker",
//       `
//         <h2>Gmail SMTP is working!</h2>
//         <p>Your Next.js application can now send emails.</p>
//         <p>This is a test notification.</p>
//       `
//     );

//     return NextResponse.json({
//       success: true,
//       message: "Test email sent to both admins!",
//     });

//   } catch (error) {
//     console.error(error);

//     return NextResponse.json(
//       { error: "Email test failed" },
//       { status: 500 }
//     );
//   }
// }
