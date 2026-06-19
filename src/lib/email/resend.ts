import { Resend } from "resend";
import { buildEmailTemplate } from "@/lib/email/templates";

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
    html: buildEmailTemplate({
      title: "تأكيد الحساب",
      greeting: `مرحبًا ${name}`,
      body: "<p>اضغط على الزر أدناه لتأكيد بريدك الإلكتروني والوصول الكامل للمنصة.</p>",
      ctaLabel: "تأكيد البريد",
      ctaUrl: url,
    }),
  });
}

export async function sendPasswordResetEmail(to: string, url: string, name: string) {
  return sendEmail({
    to,
    subject: "استعادة كلمة المرور",
    html: buildEmailTemplate({
      title: "استعادة كلمة المرور",
      greeting: `مرحبًا ${name}`,
      body: "<p>اضغط على الزر أدناه لإعادة تعيين كلمة المرور. ينتهي الرابط خلال فترة محدودة.</p>",
      ctaLabel: "إعادة التعيين",
      ctaUrl: url,
    }),
  });
}

export async function sendOrganizationInviteEmail(input: {
  to: string;
  organizationName: string;
  inviterName: string;
  inviteUrl: string;
}) {
  return sendEmail({
    to: input.to,
    subject: `دعوة للانضمام إلى ${input.organizationName}`,
    html: buildEmailTemplate({
      title: "دعوة مساحة عمل",
      greeting: "لديك دعوة جديدة",
      body: `<p>دعاك <strong>${input.inviterName}</strong> للانضمام إلى مساحة العمل <strong>${input.organizationName}</strong>.</p>`,
      ctaLabel: "قبول الدعوة",
      ctaUrl: input.inviteUrl,
      footer: "تنتهي الدعوة خلال 7 أيام.",
    }),
  });
}
