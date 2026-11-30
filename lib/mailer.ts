
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

export async function sendFinanceEmail(
  subject: string,
  html: string
) {
  const recipients = [
    process.env.ADMIN_EMAIL_1,
    process.env.ADMIN_EMAIL_2,
  ].filter((email): email is string => Boolean(email));

  if (recipients.length !== 2) {
    throw new Error("Both admin email addresses must be configured");
  }

  const result = await transporter.sendMail({
    from: `"Foodpanda Finance Alerts" <${process.env.GMAIL_USER}>`,
    to: recipients,
    subject,
    html,
  });

  return result;
}

export async function verifyEmailConnection() {
  await transporter.verify();
  return true;
}
