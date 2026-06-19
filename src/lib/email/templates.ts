type EmailTemplateInput = {
  title: string;
  greeting: string;
  body: string;
  ctaLabel?: string;
  ctaUrl?: string;
  footer?: string;
};

export function buildEmailTemplate(input: EmailTemplateInput) {
  const cta =
    input.ctaLabel && input.ctaUrl
      ? `<p style="margin:24px 0"><a href="${input.ctaUrl}" style="background:#18181b;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;display:inline-block">${input.ctaLabel}</a></p>`
      : "";

  return `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
  <body style="margin:0;background:#f4f4f5;font-family:Arial,sans-serif">
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px">
      <tr>
        <td align="center">
          <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;padding:32px">
            <tr><td>
              <p style="margin:0 0 8px;color:#71717a;font-size:12px">${input.title}</p>
              <h1 style="margin:0 0 16px;font-size:24px">${input.greeting}</h1>
              <div style="color:#3f3f46;line-height:1.8">${input.body}</div>
              ${cta}
              <p style="margin:24px 0 0;color:#a1a1aa;font-size:12px">${input.footer ?? "إذا لم تطلب هذا البريد، تجاهله."}</p>
            </td></tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
