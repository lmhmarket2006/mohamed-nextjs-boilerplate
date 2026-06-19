import { Resend } from "resend";

let resendClient: Resend | null = null;

export function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export function getResendClient() {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  if (!resendClient) {
    resendClient = new Resend(process.env.RESEND_API_KEY);
  }

  return resendClient;
}

type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
};

export async function sendEmail({ to, subject, html }: SendEmailInput) {
  if (!isEmailConfigured()) {
    console.info(`[email:dev] To: ${to} | Subject: ${subject}`);
    console.info(html);
    return { id: "dev-mode" };
  }

  const resend = getResendClient();

  return resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to,
    subject,
    html,
  });
}

export async function sendVerificationEmail(to: string, url: string, name: string) {
  return sendEmail({
    to,
    subject: "تأكيد البريد الإلكتروني",
    html: `
      <div dir="rtl" style="font-family:Arial,sans-serif;line-height:1.7">
        <h2>مرحبًا ${name}</h2>
        <p>اضغط على الرابط التالي لتأكيد بريدك الإلكتروني:</p>
        <p><a href="${url}">تأكيد البريد</a></p>
        <p>إذا لم تطلب هذا البريد، تجاهله.</p>
      </div>
    `,
  });
}

export async function sendPasswordResetEmail(to: string, url: string, name: string) {
  return sendEmail({
    to,
    subject: "استعادة كلمة المرور",
    html: `
      <div dir="rtl" style="font-family:Arial,sans-serif;line-height:1.7">
        <h2>مرحبًا ${name}</h2>
        <p>اضغط على الرابط التالي لإعادة تعيين كلمة المرور:</p>
        <p><a href="${url}">إعادة التعيين</a></p>
        <p>ينتهي الرابط خلال فترة محدودة.</p>
      </div>
    `,
  });
}
