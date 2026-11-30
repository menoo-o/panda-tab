// import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')!;
// const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
// const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
// const FROM_EMAIL = Deno.env.get('MUKHTR_FROM_EMAIL') ?? 'MUKHTR <onboarding@resend.dev>';

// const REMINDER_SCHEDULE: Record<number, { type: string; subject: string; label: string }> = {
//   25: { type: 'soft_reminder', subject: 'MUKHTR: Soft Reminder — Foodpanda Bill', label: 'Soft reminder' },
//   26: { type: 'important_reminder', subject: 'MUKHTR: Important Reminder — Settlement Approaching', label: 'Important reminder' },
//   27: { type: 'settlement_reminder', subject: 'MUKHTR: Settlement Reminder', label: 'Settlement reminder' },
//   28: { type: 'urgent_settlement_reminder', subject: 'MUKHTR: URGENT Settlement Reminder', label: 'Urgent settlement reminder' },
//   1:  { type: 'monthly_cycle', subject: 'MUKHTR: Monthly Settlement Cycle Summary', label: 'Monthly settlement cycle' },
// };

// Deno.serve(async () => {
//   const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

//   // 1. Resolve Asia/Karachi date
//   const pkDate = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Karachi' }));
//   const yyyy = pkDate.getFullYear();
//   const mm = String(pkDate.getMonth() + 1).padStart(2, '0');
//   const dd = pkDate.getDate();
//   const dateStr = `${yyyy}-${mm}-${String(dd).padStart(2, '0')}`;

//   // 2. Calculate live Rs. totals from your exact tables
//   const [expensesRes, settlementsRes, walletRes, usersRes] = await Promise.all([
//     supabase.from('expenses').select('amount_paisa'),
//     supabase.from('settlements').select('amount_paisa'),
//     supabase.from('wallet_transactions').select('transaction_type, amount_paisa'),
//     supabase.auth.admin.listUsers(),
//   ]);

//   const totalExp = (expensesRes.data ?? []).reduce((s, r) => s + Number(r.amount_paisa), 0);
//   const totalSet = (settlementsRes.data ?? []).reduce((s, r) => s + Number(r.amount_paisa), 0);
//   const outstandingRs = Math.round(Math.max(0, totalExp - totalSet) / 100);

//   const walletPaisa = (walletRes.data ?? []).reduce((s, r) => {
//     const amt = Number(r.amount_paisa);
//     return r.transaction_type === 'funding' ? s + amt : s - amt;
//   }, 0);
//   const walletRs = Math.round(walletPaisa / 100);

//   // Only notify registered household profiles
//   const { data: profiles } = await supabase.from('profiles').select('id');
//   const allowedIds = new Set((profiles ?? []).map((p) => p.id));
//   const recipients = (usersRes.data?.users ?? [])
//     .filter((u) => allowedIds.has(u.id) && Boolean(u.email))
//     .map((u) => u.email!);

//   if (recipients.length === 0) {
//     return new Response(JSON.stringify({ status: 'no_recipients' }), { status: 200 });
//   }

//   const events: Array<{ type: string; key: string; subject: string; body: string }> = [];

//   // Condition A: Settlement Eligibility (Wallet >= Outstanding)
//   if (outstandingRs > 0 && walletRs >= outstandingRs) {
//     events.push({
//       type: 'settlement_eligible',
//       key: `eligible:${dateStr}:${outstandingRs}`,
//       subject: `MUKHTR: Ready to Settle Foodpanda Bill (Rs. ${outstandingRs.toLocaleString()})`,
//       body: `<p>Money Bank has enough funds to settle the full Foodpanda Postpaid bill.</p>
//              <p><strong>Outstanding Bill:</strong> Rs. ${outstandingRs.toLocaleString()}<br/>
//              <strong>Money Bank Balance:</strong> Rs. ${walletRs.toLocaleString()}</p>`,
//     });
//   }

//   // Condition B: Monthly Schedule (25, 26, 27, 28, 1)
//   const scheduled = REMINDER_SCHEDULE[dd];
//   if (scheduled && (outstandingRs > 0 || dd === 1)) {
//     events.push({
//       type: scheduled.type,
//       key: `monthly:${dateStr}:${scheduled.type}`,
//       subject: scheduled.subject,
//       body: `<p><strong>${scheduled.label}</strong></p>
//              <p><strong>Outstanding Postpaid:</strong> Rs. ${outstandingRs.toLocaleString()}<br/>
//              <strong>Money Bank Balance:</strong> Rs. ${walletRs.toLocaleString()}</p>`,
//     });
//   }

//   for (const ev of events) {
//     for (const email of recipients) {
//       const eventKey = `${ev.key}:${email}`;

//       // Claim unique event_key first to prevent duplicates
//       const { error: claimErr } = await supabase.from('notification_logs').insert({
//         event_type: ev.type,
//         event_key: eventKey,
//         recipient: email,
//         status: 'pending',
//       });

//       if (claimErr) continue;

//       const res = await fetch('https://api.resend.com/emails', {
//         method: 'POST',
//         headers: {
//           Authorization: `Bearer ${RESEND_API_KEY}`,
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           from: FROM_EMAIL,
//           to: [email],
//           subject: ev.subject,
//           html: ev.body,
//         }),
//       });

//       await supabase
//         .from('notification_logs')
//         .update({
//           status: res.ok ? 'sent' : 'failed',
//           sent_at: res.ok ? new Date().toISOString() : null,
//         })
//         .eq('event_key', eventKey);
//     }
//   }

//   return new Response(JSON.stringify({ eventsProcessed: events.length }), { status: 200 });
// });