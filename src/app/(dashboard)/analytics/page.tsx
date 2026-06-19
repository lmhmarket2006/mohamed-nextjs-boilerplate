import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getOrganizationAnalytics } from "@/lib/actions/analytics.actions";
import { requireUser } from "@/lib/auth/session";

export default async function AnalyticsPage() {
  await requireUser();
  const analytics = await getOrganizationAnalytics();

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader><CardTitle>الخطة</CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold">{analytics.plan}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>الأعضاء</CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold">{analytics.members}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>دعوات معلّقة</CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold">{analytics.pendingInvites}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Webhooks ناجحة</CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold">{analytics.successfulWebhooks}</CardContent>
        </Card>
      </div>
      {analytics.trialEndsAt ? (
        <Card>
          <CardHeader><CardTitle>فترة التجربة</CardTitle></CardHeader>
          <CardContent>
            تنتهي في {new Date(analytics.trialEndsAt).toLocaleDateString("ar-SA")}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
