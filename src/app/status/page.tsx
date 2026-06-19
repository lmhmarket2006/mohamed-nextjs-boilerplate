import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import prisma from "@/lib/database/prisma";

export const dynamic = "force-dynamic";

export default async function StatusPage() {
  let dbOk = false;
  try {
    await prisma.$queryRaw`SELECT 1`;
    dbOk = true;
  } catch {
    dbOk = false;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-8">
      <h1 className="text-2xl font-semibold">حالة النظام</h1>
      <Card>
        <CardHeader><CardTitle>الخدمات</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>API: ✅ يعمل</p>
          <p>Database: {dbOk ? "✅ متصل" : "❌ غير متصل"}</p>
          <p>Auth: ✅ Better Auth</p>
          <p>Stripe: {process.env.STRIPE_SECRET_KEY ? "✅ مفعّل" : "⚠️ غير مضبوط"}</p>
          <p>Resend: {process.env.RESEND_API_KEY ? "✅ مفعّل" : "⚠️ وضع dev"}</p>
          <p>AI: {process.env.OPENAI_API_KEY ? "✅ مفعّل" : "⚠️ وضع dev"}</p>
        </CardContent>
      </Card>
    </div>
  );
}
